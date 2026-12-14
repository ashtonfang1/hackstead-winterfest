import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  FileText,
  Home,
  Search,
  Settings as SettingsIcon,
  Siren,
  Snowflake,
  Users,
  WifiOff,
} from 'lucide-react';
import type { Household, Neighbor, OutageState, Place, Profile, WeatherFeed } from './lib/types';
import { buildDrill, type ScenarioId } from './lib/drill';
import { fetchForecast } from './lib/weather';
import { assessStorm } from './lib/assess';
import { assessHousehold } from './lib/risk';
import { pipeFactorFor, simulateColdClock, tauFor } from './lib/thermal';
import { rankNeighbors } from './lib/network';
import { buildBriefText, type BriefInput } from './lib/brief';
import { defaultProfile, loadProfile, saveProfile } from './lib/storage';
import { fmtTime } from './lib/format';
import { SettingsContext, type Unit } from './lib/settings';
import { Link, TITLES, navigate, useRoute } from './lib/router';
import { findGuide } from './data/guides';
import { useInstallPrompt, useOnline } from './lib/useApp';
import { Intro } from './views/Intro';
import { Overview } from './views/Overview';
import { Situation } from './views/Situation';
import { Prepare } from './views/Prepare';
import { Plan } from './views/Plan';
import { Household as HouseholdPage } from './views/Household';
import { Kit } from './views/Kit';
import { HomeCheck } from './views/HomeCheck';
import { Countdown } from './views/Countdown';
import { ColdClockView } from './views/ColdClock';
import { During } from './views/During';
import { NightMode } from './views/NightMode';
import { NetworkView } from './views/Network';
import { CallTree } from './views/CallTree';
import { Guides } from './views/Guides';
import { Guide } from './views/Guide';
import { BriefView } from './views/Brief';
import { FridgeCard } from './views/FridgeCard';
import { Log } from './views/Log';
import { Settings } from './views/Settings';
import { NotFound } from './views/NotFound';
import { Panel } from './components/ui';
import { CommandPalette } from './components/CommandPalette';

const NAV: { to: string; label: string; num: string; icon: typeof Home; section: string }[] = [
  { to: '/', label: 'Today', num: '01', icon: Home, section: 'overview' },
  { to: '/situation', label: 'Storm', num: '02', icon: Snowflake, section: 'situation' },
  { to: '/prepare', label: 'Prepare', num: '03', icon: Backpack, section: 'prepare' },
  { to: '/during', label: 'During', num: '04', icon: Siren, section: 'during' },
  { to: '/network', label: 'Street', num: '05', icon: Users, section: 'network' },
  { to: '/guides', label: 'Guides', num: '06', icon: BookOpen, section: 'guides' },
  { to: '/brief', label: 'Brief', num: '07', icon: FileText, section: 'brief' },
];

const PREPARE_ROUTES = new Set(['prepare', 'plan', 'household', 'kit', 'homecheck', 'countdown', 'clock']);

export default function App() {
  const route = useRoute();
  const mainRef = useRef<HTMLElement>(null);
  const firstPaint = useRef(true);
  const pendingPath = useRef('/');
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [feed, setFeed] = useState<WeatherFeed | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [introMode, setIntroMode] = useState<'change' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const online = useOnline();
  const install = useInstallPrompt();

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(id);
  }, [toastMsg]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!profile.seenIntro && route.name !== 'welcome') {
      pendingPath.current = route.name === 'notfound' ? '/' : route.path;
      navigate('/welcome', { replace: true });
      return;
    }
    if (profile.seenIntro && route.name === 'welcome') {
      navigate(pendingPath.current || '/', { replace: true });
    }
  }, [profile.seenIntro, route.name, route.path]);

  useEffect(() => {
    const guideTitle = route.name === 'guide' && route.slug ? findGuide(route.slug)?.title : null;
    document.title = `${guideTitle ?? TITLES[route.name]} · Frostline`;
    window.scrollTo(0, 0);
    if (firstPaint.current) {
      firstPaint.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [route.name, route.path, route.slug]);

  const toast = useCallback((message: string) => setToastMsg(message), []);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (profile.drill) {
        setFeed(buildDrill(profile.drill as ScenarioId));
        setError(null);
        setLoading(false);
        return;
      }
      if (!profile.place) {
        setFeed(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const next = await fetchForecast(profile.place);
        if (!alive) return;
        setFeed(next);
        setError(null);
      } catch {
        if (!alive) return;
        setFeed(buildDrill('ice'));
        setError(
          'Live forecast could not load. Showing a simulated ice-storm drill so every part of the app still works.',
        );
      } finally {
        if (alive) setLoading(false);
      }
    };
    run();
    return () => {
      alive = false;
    };
  }, [profile.drill, profile.place, reloadKey]);

  const updateHousehold = (patch: Partial<Household>) =>
    setProfile((p) => ({ ...p, household: { ...p.household, ...patch } }));

  const setNeighbors = (next: Neighbor[]) => setProfile((p) => ({ ...p, neighbors: next }));

  const updateContacts = (patch: Partial<Profile['contacts']>) =>
    setProfile((p) => ({ ...p, contacts: { ...p.contacts, ...patch } }));

  const toggleDone = (id: string) =>
    setProfile((p) => ({
      ...p,
      done: p.done.includes(id) ? p.done.filter((x) => x !== id) : [...p.done, id],
    }));

  const addLog = useCallback((message: string, kind: 'note' | 'auto' = 'note') => {
    const text = message.trim();
    if (!text) return;
    setProfile((p) => ({
      ...p,
      log: [{ id: Math.random().toString(36).slice(2, 9), t: Date.now(), text: text.slice(0, 400), kind }, ...p.log].slice(
        0,
        200,
      ),
    }));
  }, []);

  const deleteLog = (id: string) => setProfile((p) => ({ ...p, log: p.log.filter((entry) => entry.id !== id) }));
  const clearLog = () => setProfile((p) => ({ ...p, log: [] }));

  const setOutage = (patch: Partial<OutageState>) =>
    setProfile((p) => ({ ...p, outage: { ...p.outage, ...patch } }));

  const setDrill = (drill: ScenarioId | null) => setProfile((p) => ({ ...p, drill }));

  const start = (place: Place | null, drill: ScenarioId | null) => {
    setProfile((p) => ({ ...p, place: place ?? p.place, drill, seenIntro: true }));
    setIntroMode(null);
  };

  const resetAll = () => {
    setProfile(defaultProfile());
    setIntroMode(null);
    navigate('/');
  };

  const importProfile = (next: Profile) => {
    setProfile(next);
    setIntroMode(null);
    navigate('/');
    toast('Saved data restored');
  };

  const assessment = useMemo(() => (feed ? assessStorm(feed.hours, now) : null), [feed, now]);

  const risk = useMemo(
    () => (assessment ? assessHousehold(profile.household, assessment.ssi) : null),
    [assessment, profile.household],
  );

  const clock = useMemo(() => {
    if (!feed || !assessment) return null;
    return simulateColdClock({
      hours: feed.hours,
      tauHours: tauFor(profile.household.insulation, profile.household.building),
      pipeFactor: pipeFactorFor(profile.household.insulation, profile.household.exposedPlumbing),
      startTemp: profile.clock.startTemp,
      holdTemp: 18,
      holdHours: profile.clock.holdHours,
      now,
    });
  }, [
    feed,
    assessment,
    profile.household.insulation,
    profile.household.building,
    profile.household.exposedPlumbing,
    profile.clock,
    now,
  ]);

  const ranked = useMemo(
    () => (assessment ? rankNeighbors(profile.neighbors, assessment.ssi) : []),
    [profile.neighbors, assessment],
  );

  const tz = feed?.tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';

  const brief = useMemo<BriefInput | null>(() => {
    if (!assessment || !risk || !clock) return null;
    return {
      place: profile.place,
      feedLabel: feed?.label ?? 'Forecast',
      live: feed?.live ?? false,
      assessment,
      household: profile.household,
      risk,
      clock,
      neighbors: profile.neighbors,
      ranked,
      contacts: profile.contacts,
      unit: profile.unit,
      tz,
      now,
      accessNote: profile.accessNote,
      meetingPoint: profile.meetingPoint,
      log: profile.log.slice(0, 8),
    };
  }, [assessment, risk, clock, profile, ranked, feed, tz, now]);

  const briefText = useMemo(() => (brief ? buildBriefText(brief) : ''), [brief]);

  const settings = useMemo(
    () => ({
      unit: profile.unit,
      tz,
      setUnit: (unit: Unit) => setProfile((p) => ({ ...p, unit })),
    }),
    [profile.unit, tz],
  );

  const ready =
    feed && assessment && risk && clock && brief ? { feed, assessment, risk, clock, brief } : null;

  const activeSection =
    route.name === 'overview'
      ? 'overview'
      : route.name === 'situation'
        ? 'situation'
        : PREPARE_ROUTES.has(route.name)
          ? 'prepare'
          : route.name === 'during' || route.name === 'log'
            ? 'during'
            : route.name === 'network' || route.name === 'tree'
              ? 'network'
              : route.name === 'guides' || route.name === 'guide'
                ? 'guides'
                : route.name === 'brief' || route.name === 'fridge'
                  ? 'brief'
                  : null;

  const renderPage = () => {
    if (route.name === 'notfound') return <NotFound path={route.path} />;

    if (route.name === 'settings') {
      return (
        <Settings
          profile={profile}
          onOpenLocations={() => setIntroMode('change')}
          setDrill={setDrill}
          onReset={resetAll}
          onImport={importProfile}
          online={online}
          canInstall={install.canInstall}
          installed={install.installed}
          onInstall={install.install}
          toast={toast}
        />
      );
    }

    if (route.name === 'guides') return <Guides />;
    if (route.name === 'guide') return <Guide slug={route.slug ?? ''} />;
    if (route.name === 'log') {
      return (
        <Log
          log={profile.log}
          householdName={profile.household.name}
          addLog={addLog}
          deleteLog={deleteLog}
          clearLog={clearLog}
          now={now}
          toast={toast}
        />
      );
    }

    if (!ready) {
      return (
        <Waiting
          loading={loading}
          hasPlace={Boolean(profile.place)}
          onOpenLocations={() => setIntroMode('change')}
        />
      );
    }

    switch (route.name) {
      case 'overview':
        return (
          <Overview
            feed={ready.feed}
            assessment={ready.assessment}
            risk={ready.risk}
            clock={ready.clock}
            ranked={ranked}
            household={profile.household}
            done={profile.done}
            toggleDone={toggleDone}
            now={now}
            notice={error}
            refreshing={loading}
            onRefresh={() => setReloadKey((k) => k + 1)}
          />
        );
      case 'situation':
        return (
          <Situation
            feed={ready.feed}
            assessment={ready.assessment}
            onRefresh={() => setReloadKey((k) => k + 1)}
            refreshing={loading}
            now={now}
            notice={error}
          />
        );
      case 'prepare':
        return (
          <Prepare
            profile={profile}
            risk={ready.risk}
            assessment={ready.assessment}
            clock={ready.clock}
            feed={ready.feed}
            done={profile.done}
            toggleDone={toggleDone}
            now={now}
          />
        );
      case 'plan':
        return (
          <Plan
            household={profile.household}
            risk={ready.risk}
            assessment={ready.assessment}
            done={profile.done}
            toggleDone={toggleDone}
            now={now}
          />
        );
      case 'household':
        return (
          <HouseholdPage
            household={profile.household}
            update={updateHousehold}
            contacts={profile.contacts}
            updateContacts={updateContacts}
            accessNote={profile.accessNote}
            meetingPoint={profile.meetingPoint}
            setProfileField={(field, value) => setProfile((p) => ({ ...p, [field]: value }))}
            risk={ready.risk}
          />
        );
      case 'kit':
        return <Kit household={profile.household} done={profile.done} toggleDone={toggleDone} />;
      case 'homecheck':
        return <HomeCheck household={profile.household} done={profile.done} toggleDone={toggleDone} />;
      case 'countdown':
        return (
          <Countdown
            household={profile.household}
            assessment={ready.assessment}
            done={profile.done}
            toggleDone={toggleDone}
            now={now}
          />
        );
      case 'clock':
        return (
          <ColdClockView
            clock={ready.clock}
            assessment={ready.assessment}
            feed={ready.feed}
            household={profile.household}
            clockOpts={profile.clock}
            setClockOpts={(next) => setProfile((p) => ({ ...p, clock: next }))}
            updateHousehold={updateHousehold}
            now={now}
          />
        );
      case 'during':
        return (
          <During
            feed={ready.feed}
            assessment={ready.assessment}
            outage={profile.outage}
            setOutage={setOutage}
            done={profile.done}
            toggleDone={toggleDone}
            addLog={addLog}
            contacts={profile.contacts}
            household={profile.household}
            ranked={ranked}
            now={now}
            toast={toast}
          />
        );
      case 'network':
        return (
          <NetworkView
            neighbors={profile.neighbors}
            setNeighbors={setNeighbors}
            assessment={ready.assessment}
            now={now}
            toast={toast}
          />
        );
      case 'tree':
        return <CallTree neighbors={profile.neighbors} assessment={ready.assessment} now={now} />;
      case 'brief':
        return <BriefView brief={ready.brief} text={briefText} toast={toast} />;
      case 'fridge':
        return <FridgeCard brief={ready.brief} toast={toast} />;
      default:
        return null;
    }
  };

  if (route.name === 'welcome' || !profile.seenIntro) {
    return (
      <SettingsContext.Provider value={settings}>
        <Intro mode="first" profile={profile} onStart={start} />
      </SettingsContext.Provider>
    );
  }

  if (route.name === 'night') {
    return (
      <SettingsContext.Provider value={settings}>
        <NightMode
          household={profile.household}
          place={profile.place}
          contacts={profile.contacts}
          outage={profile.outage}
          setOutage={setOutage}
          addLog={addLog}
          ranked={ranked}
          neighbors={profile.neighbors}
          now={now}
          onClose={() => navigate('/during')}
        />
      </SettingsContext.Provider>
    );
  }

  return (
    <SettingsContext.Provider value={settings}>
      <div className="app">
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <header className="topbar">
          <Link to="/" className="brand" aria-label="Frostline home">
            <span className="brand-mark">
              <Snowflake size={20} />
            </span>
            <div>
              <div className="brand-name">Frostline</div>
              <div className="brand-sub">Winter, handled</div>
            </div>
          </Link>

          <button
            type="button"
            className="loc-btn"
            onClick={() => setIntroMode('change')}
            title="Change location"
            aria-label={`Change location. Current location: ${profile.place ? profile.place.name : 'none'}`}
          >
            <span className="dot" style={{ color: feed?.live ? 'var(--green)' : 'var(--amber)' }} />
            <span className="loc-name">{profile.place ? profile.place.name : 'No location'}</span>
          </button>

          <div className="topbar-spacer" />

          <button type="button" className="search-btn" onClick={() => setPaletteOpen(true)} aria-label="Search">
            <Search size={15} />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="topbar-meta">
            {!online && (
              <span className="chip chip--offline" title="Saved pages and guides still work">
                <WifiOff size={11} />
                Offline
              </span>
            )}
            {feed && (
              <span className={`chip chip--src ${feed.live && online ? 'chip--live' : 'chip--drill'}`}>
                <span className="dot" />
                {feed.live ? (online ? 'Live weather' : 'Saved weather') : 'Drill'}
              </span>
            )}
            <div className="unit-toggle" role="group" aria-label="Temperature unit">
              <button type="button" aria-pressed={profile.unit === 'c'} onClick={() => settings.setUnit('c')}>
                °C
              </button>
              <button type="button" aria-pressed={profile.unit === 'f'} onClick={() => settings.setUnit('f')}>
                °F
              </button>
            </div>
            <span className="clock-time">{fmtTime(now, tz)}</span>
            <Link
              to="/settings"
              className="btn btn--icon"
              aria-label="Settings"
              title="Settings"
              aria-current={route.name === 'settings' ? 'page' : undefined}
            >
              <SettingsIcon size={17} />
            </Link>
          </div>
        </header>

        <div className="shell">
          <nav className="rail" aria-label="Primary">
            {NAV.map(({ to, label, num, icon: Icon, section }) => (
              <Link
                key={to}
                to={to}
                className="rail-link"
                aria-current={activeSection === section ? 'page' : undefined}
              >
                <span className="rail-num">{num}</span>
                <Icon size={17} />
                <span className="rail-label">{label}</span>
              </Link>
            ))}
            <div className="rail-foot">
              <span>v2.0</span>
              <span>OFFLINE READY</span>
            </div>
          </nav>

          <main className="main" id="main" ref={mainRef} tabIndex={-1}>
            {!online && (
              <div className="offline-banner" role="status">
                <WifiOff size={14} />
                <span>
                  <strong>You are offline.</strong> Your plan, guides, contacts and timers still work. Live weather will
                  update when the connection returns.
                </span>
              </div>
            )}
            {feed && !feed.live && (
              <div className="drill-strip" role="status">
                <Snowflake size={13} />
                <span>
                  <strong>Training drill</strong> · simulated storm, not a live forecast.
                </span>
                <button type="button" onClick={() => setIntroMode('change')}>
                  Use live weather
                </button>
              </div>
            )}
            <div className="route" key={route.path}>
              {renderPage()}
            </div>

            <footer className="footer-note">
              <span>Frostline · built for Hackstead: Winterfest · planning aid, not an official warning</span>
              <span>
                <Link to="/guides">Guides</Link> · <Link to="/settings">Settings</Link> · data stays in this browser
              </span>
            </footer>
          </main>
        </div>
      </div>

      {introMode === 'change' && (
        <Intro
          mode="change"
          profile={profile}
          onStart={start}
          onClose={() => setIntroMode(null)}
        />
      )}

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {toastMsg && (
        <div className="toast" role="status">
          <Snowflake size={14} className="ice" />
          {toastMsg}
        </div>
      )}
    </SettingsContext.Provider>
  );
}

function Waiting({
  loading,
  hasPlace,
  onOpenLocations,
}: {
  loading: boolean;
  hasPlace: boolean;
  onOpenLocations: () => void;
}) {
  return (
    <Panel title={hasPlace ? 'Reading the forecast' : 'Set a location'} hint="OPEN-METEO">
      {loading && <div className="loading-bar" />}
      <p className="small dim" style={{ marginTop: 12 }}>
        {loading
          ? 'Fetching the next 48 hours and building your models…'
          : 'Frostline needs a place to read the forecast. Set one to start.'}
      </p>
      {!hasPlace && (
        <button type="button" className="btn btn--primary" style={{ marginTop: 12 }} onClick={onOpenLocations}>
          Choose a location
        </button>
      )}
    </Panel>
  );
}
