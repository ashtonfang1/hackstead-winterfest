import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  DoorOpen,
  FileText,
  HelpCircle,
  MapPin,
  Moon,
  Phone,
  Power,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Contacts, Household, Neighbor, OutageState, Place, RankedNeighbor } from '../lib/types';
import { duration, fmtTime, shortName, temp as t } from '../lib/format';
import { useSettings } from '../lib/settings';
import { foodWindows } from '../lib/readiness';
import { NIGHT_ORDER, NIGHT_PATHS, type NightAction, type NightLive, type NightPathId } from '../data/night';
import { PathArt, StepArt, type StepScene } from '../components/illustrations';

type NightNeighbor = RankedNeighbor | Neighbor;

const dial = (number: string) => number.replace(/[^0-9+]/g, '');

const SHORT_PATH: Record<(typeof NIGHT_ORDER)[number], string> = {
  fire: 'Fire or CO',
  medical: 'Sick or hurt',
  outage: 'Power out',
  cold: 'House is cold',
  leave: 'Leave',
  unknown: 'Not sure',
};

const END_SCENE: Record<NightPathId, StepScene> = {
  fire: 'outside',
  medical: 'phone',
  outage: 'light',
  cold: 'thermometer',
  unknown: 'house',
  leave: 'warm',
};

export function NightMode({
  household,
  place,
  contacts,
  outage,
  setOutage,
  addLog,
  ranked,
  neighbors,
  now,
  onClose,
}: {
  household: Household;
  place: Place | null;
  contacts: Contacts;
  outage: OutageState;
  setOutage: (patch: Partial<OutageState>) => void;
  addLog: (text: string, kind?: 'note' | 'auto') => void;
  ranked: RankedNeighbor[];
  neighbors: Neighbor[];
  now: number;
  onClose: () => void;
}) {
  const { unit, tz } = useSettings();
  const [pathId, setPathId] = useState<NightPathId | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [speak, setSpeak] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logged, setLogged] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const path = pathId ? NIGHT_PATHS[pathId] : null;
  const steps = useMemo(
    () =>
      (path?.steps ?? []).filter((item) => {
        if (item.onlyIf === 'pets') return household.pets > 0;
        if (item.onlyIf === 'medicalPower') return household.medicalPower;
        if (item.onlyIf === 'refrigeratedMeds') return household.refrigeratedMeds;
        if (item.onlyIf === 'mobility') return household.mobility;
        return true;
      }),
    [path, household.pets, household.medicalPower, household.refrigeratedMeds, household.mobility],
  );
  const step = steps[stepIndex];
  const running = outage.startedAt !== null && outage.endedAt === null;
  const elapsed = outage.startedAt !== null ? Math.max(0, (now - outage.startedAt) / 3_600_000) : 0;
  const windows = foodWindows(outage.freezer);
  const fridgeLeft = Math.max(0, windows.fridge - elapsed);
  const freezerLeft = Math.max(0, windows.freezer - elapsed);

  const people = ranked.length ? ranked : neighbors;
  const neighbor: NightNeighbor | null =
    people.find((n) => n.phone && (n.senior || n.medicalPower || n.livesAlone)) ??
    people.find((n) => n.phone) ??
    people[0] ??
    null;

  const address =
    household.addressLine ||
    (place ? `${place.name}${place.admin ? `, ${place.admin}` : ''}` : 'No street address saved');

  /* Keep the numbers consistent with the rest of the app. */
  const localize = (text: string) =>
    unit === 'c' ? text : text.replaceAll('18 °C', '64 °F').replaceAll('12 °C', '54 °F');

  const spoken = useMemo(() => {
    if (finished && path) return `${localize(path.endTitle)} ${localize(path.endNote)}`;
    if (!path) {
      return 'What is happening? Pick one. If someone is in danger, call 911.';
    }
    if (!step) return '';
    return `${localize(step.title)} ${localize(step.detail)}`;
  }, [finished, path, step, unit]);

  useEffect(() => {
    setCanSpeak(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  useEffect(() => {
    if (!speak || !canSpeak || !spoken) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.lang = navigator.language || 'en-US';
    synth.speak(utterance);
    return () => synth.cancel();
  }, [speak, canSpeak, spoken]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    let sentinel: { release: () => Promise<void> } | null = null;
    let active = true;

    const request = () => {
      if (!active || document.visibilityState !== 'visible' || sentinel) return;
      nav.wakeLock
        ?.request('screen')
        .then((lock) => {
          if (!active) {
            void lock.release();
            return;
          }
          sentinel = lock;
        })
        .catch(() => {
          /* A wake lock is a bonus, not a requirement. */
        });
    };

    request();
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        sentinel = null;
        request();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      sentinel?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    titleRef.current?.focus();
  }, [pathId, stepIndex, finished]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
        (node) => node.offsetParent !== null,
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    root.addEventListener('keydown', onKey);
    return () => root.removeEventListener('keydown', onKey);
  }, []);

  const begin = (id: NightPathId) => {
    setPathId(id);
    setStepIndex(0);
    setFinished(false);
    setCopied(false);
    setLogged(false);
  };

  const back = () => {
    if (finished) {
      setFinished(false);
      return;
    }
    if (stepIndex === 0) {
      setPathId(null);
      return;
    }
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const advance = () => {
    if (!path) return;
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
      return;
    }
    setFinished(true);
  };

  const saveRun = () => {
    if (!path || logged) return;
    addLog(`2 A.M. mode: ${path.label} — steps completed`, 'note');
    setLogged(true);
  };

  const startOutage = () => {
    if (running) return;
    setOutage({ startedAt: Date.now(), endedAt: null });
    addLog('Power outage started', 'auto');
  };

  const copyValue = async (value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const copyAddress = () => copyValue(address);

  const liveCard = (kind: NightLive) => {
    if (kind === 'freezer') {
      const freezerName = outage.freezer === 'full' ? 'full' : outage.freezer === 'half' ? 'half full' : 'none';
      return (
        <div className="night-live">
          <span className="night-label">Your food windows</span>
          {running ? (
            <>
              <strong>
                Fridge {fridgeLeft > 0 ? `${duration(fridgeLeft)} left` : 'window closed'} · Freezer{' '}
                {outage.freezer === 'none' ? 'none' : freezerLeft > 0 ? `${duration(freezerLeft)} left` : 'window closed'}
              </strong>
              <span>Freezer setting: {freezerName}. Change it on the During page if it is wrong.</span>
            </>
          ) : (
            <>
              <strong>The outage clock is not running.</strong>
              <span>Start it to count the fridge and freezer windows.</span>
            </>
          )}
        </div>
      );
    }

    const reading = outage.indoorC;
    return (
      <div className="night-live">
        <span className="night-label">Your last room reading</span>
        {reading === null ? (
          <>
            <strong>No reading saved.</strong>
            <span>Use a thermometer and check the room again.</span>
          </>
        ) : (
          <>
            <strong>{t(reading, unit, true)}</strong>
            <span>
              {reading <= 12
                ? `At or below the ${localize('12 °C')} planning line. Leave if you can.`
                : reading <= 18
                  ? 'Below comfortable. Add layers and plan to leave.'
                  : `Above ${localize('18 °C')}. Keep watching it.`}
            </span>
          </>
        )}
      </div>
    );
  };

  const action = (name: NightAction) => {
    switch (name) {
      case 'call-911':
        return (
          <a className="night-action night-action--danger" href="tel:911">
            <Phone size={17} /> Call 911 now
          </a>
        );

      case 'call-utility':
        return contacts.utility ? (
          <div className="night-contact">
            <span className="night-label">Utility outage line</span>
            <strong>{contacts.utility}</strong>
            <a className="night-action" href={`tel:${dial(contacts.utility)}`}>
              <Phone size={16} /> Call the utility
            </a>
          </div>
        ) : (
          <p className="night-missing">No utility number saved. Add it in the household profile after you are safe.</p>
        );

      case 'call-checkin':
        return contacts.outOfArea ? (
          <div className="night-contact">
            <span className="night-label">Check-in contact</span>
            <strong>{contacts.outOfArea}</strong>
            {dial(contacts.outOfArea) ? (
              <a className="night-action" href={`tel:${dial(contacts.outOfArea)}`}>
                <Phone size={16} /> Call now
              </a>
            ) : null}
          </div>
        ) : (
          <p className="night-missing">No check-in number saved. Add one in the household profile.</p>
        );

      case 'call-neighbor':
      case 'show-neighbor':
        return neighbor ? (
          <div className="night-contact">
            <span className="night-label">First call on your street</span>
            <strong>{neighbor.name}</strong>
            <span>{neighbor.phone || 'No phone number saved'}</span>
            {neighbor.phone ? (
              <a className="night-action" href={`tel:${dial(neighbor.phone)}`}>
                <Phone size={16} /> Call {shortName(neighbor.name)}
              </a>
            ) : null}
          </div>
        ) : (
          <p className="night-missing">No neighbours on the list yet. Check the closest door on foot if it is safe.</p>
        );

      case 'call-warming':
        return contacts.warmingCenter ? (
          <div className="night-contact">
            <span className="night-label">Warm place</span>
            <strong>{contacts.warmingCenter}</strong>
            <div className="night-action-row">
              <a
                className="night-action"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacts.warmingCenter)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin size={16} /> Open map
              </a>
              <button
                type="button"
                className="night-action night-action--ghost"
                onClick={() => copyValue(contacts.warmingCenter)}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied' : 'Copy place'}
              </button>
            </div>
          </div>
        ) : (
          <div className="night-contact">
            <span className="night-label">No warm place saved</span>
            <p className="night-missing">Search for a warming centre near you, or call a neighbour with heat.</p>
            <a
              className="night-action"
              href="https://www.google.com/maps/search/?api=1&query=warming+centre+near+me"
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={16} /> Find a warm place
            </a>
          </div>
        );

      case 'start-outage':
        return running ? (
          <div className="night-contact night-contact--ok">
            <span className="night-label">Outage clock</span>
            <strong>{elapsed < 1 / 60 ? 'Just started' : `Running for ${duration(elapsed)}`}</strong>
          </div>
        ) : (
          <button type="button" className="night-action" onClick={startOutage}>
            <Power size={16} /> Start the outage clock
          </button>
        );

      case 'show-address':
        return (
          <div className="night-contact">
            <span className="night-label">Address to read out</span>
            <strong>{address}</strong>
            {household.phone ? <span>{household.phone}</span> : null}
            {household.medicalNotes ? <span>Medical notes: {household.medicalNotes}</span> : null}
            <div className="night-action-row">
              <button type="button" className="night-action night-action--ghost" onClick={copyAddress}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied' : 'Copy address'}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const header = (
    <header className="night-top">
      <div className="night-brand">
        <Moon size={17} />
        <span className="night-brand__name">2 A.M.</span>
        <span className="night-brand__sub">FROSTLINE · EMERGENCY MODE</span>
      </div>
      <div className="night-top__tools">
        <span className="night-clock" aria-label="Current time">
          {fmtTime(now, tz)}
        </span>
        <a className="night-911" href="tel:911" aria-label="Call 911">
          <Phone size={15} />
          <span>911</span>
        </a>
        <button type="button" className="night-exit" onClick={onClose} aria-label="Exit 2 A.M. mode">
          <X size={16} />
          <span>Exit</span>
        </button>
      </div>
    </header>
  );

  return (
    <div className={`night-mode night-mode--${path?.tone ?? 'neutral'}`} ref={rootRef} role="dialog" aria-modal="true" aria-labelledby="night-title">
      <div className="night-inner">
        {header}

        {!path ? (
          <>
            <div className="night-step night-step--triage">
              <span className="night-kicker">ONE STEP AT A TIME</span>
              <h1 className="night-title night-title--triage" id="night-title" ref={titleRef} tabIndex={-1}>
                What is happening?
              </h1>
              <p className="night-detail night-detail--triage">Pick one. Danger? Call 911.</p>
              <div className="night-triage">
                {NIGHT_ORDER.map((id) => {
                  const item = NIGHT_PATHS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`night-choice night-choice--${item.tone}`}
                      onClick={() => begin(id)}
                      aria-label={item.label}
                    >
                      <span className="night-choice__art">
                        <PathArt id={id} />
                      </span>
                      <span className="night-choice__foot">
                        <strong>{SHORT_PATH[id]}</strong>
                        <ArrowRight size={17} className="night-choice__arrow" />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="night-secondary">
                <button type="button" className="night-leave" onClick={() => begin('unknown')}>
                  <HelpCircle size={17} />
                  I am not sure
                  <ArrowRight size={16} />
                </button>
                <button type="button" className="night-leave" onClick={() => begin('leave')}>
                  <DoorOpen size={17} />
                  I need to leave
                  <ArrowRight size={16} />
                </button>
              </div>
              <p className="night-practice">Works offline. Your answers stay on this device.</p>
            </div>
            <div className="night-foot">
              <div className="night-foot__left">
                <button
                  type="button"
                  className="night-speak"
                  aria-pressed={speak}
                  disabled={!canSpeak}
                  onClick={() => setSpeak((v) => !v)}
                  title={canSpeak ? 'Read each step aloud' : 'Speech is not available in this browser'}
                >
                  {speak ? <Volume2 size={17} /> : <VolumeX size={17} />}
                  {speak ? 'Reading aloud' : 'Read aloud'}
                </button>
              </div>
              <span className="night-foot__hint">No typing. No long lists.</span>
            </div>
          </>
        ) : finished ? (
          <>
            <div className="night-step night-step--end">
              <div className="night-scene night-scene--end">
                <StepArt scene={END_SCENE[path.id]} />
              </div>
              <span className="night-kicker">PATH COMPLETE</span>
              <h1 className="night-title" id="night-title" ref={titleRef} tabIndex={-1}>
                {localize(path.endTitle)}
              </h1>
              <p className="night-detail">{localize(path.endNote)}</p>
              <div className="night-end-actions">
                {path.id === 'unknown' ? (
                  <>
                    <button type="button" className="night-action night-action--primary" onClick={() => begin('outage')}>
                      Start the power-out path <ArrowRight size={17} />
                    </button>
                    <button type="button" className="night-action night-action--ghost" onClick={() => begin('cold')}>
                      Start the cold path <ArrowRight size={17} />
                    </button>
                    <button type="button" className="night-action night-action--ghost" onClick={onClose}>
                      Back to the app
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="night-action night-action--primary" onClick={onClose}>
                      {path.id === 'outage'
                        ? 'Open the outage clock'
                        : path.id === 'fire' || path.id === 'medical'
                          ? 'Back to the emergency page'
                          : 'Back to the outage page'}
                      <ArrowRight size={17} />
                    </button>
                    <button type="button" className="night-action night-action--ghost" onClick={() => begin(path.id)}>
                      Start this path again
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="night-action night-action--ghost"
                  onClick={saveRun}
                  disabled={logged}
                >
                  {logged ? <Check size={16} /> : <FileText size={16} />}
                  {logged ? 'Added to the incident log' : 'Add this run to the log'}
                </button>
              </div>
              <p className="night-fineprint">The run is not logged unless you add it.</p>
            </div>
            <div className="night-foot">
              <div className="night-foot__left">
                <button type="button" className="night-back" onClick={back}>
                  <ArrowLeft size={16} /> Back
                </button>
              </div>
              <button
                type="button"
                className="night-speak"
                aria-pressed={speak}
                disabled={!canSpeak}
                onClick={() => setSpeak((v) => !v)}
              >
                {speak ? <Volume2 size={17} /> : <VolumeX size={17} />}
                {speak ? 'Reading aloud' : 'Read aloud'}
              </button>
            </div>
          </>
        ) : step ? (
          <>
            <div className="night-step">
              <div className="night-path-head">
                <span className="night-kicker">{path.label.toUpperCase()}</span>
                <span className="night-count">
                  STEP {stepIndex + 1} / {steps.length}
                </span>
              </div>
              <div className="night-progress" aria-hidden="true">
                {steps.map((_, i) => (
                  <span key={i} className={i <= stepIndex ? 'is-on' : ''} />
                ))}
              </div>
              <div className="night-scene">
                <StepArt scene={step.scene ?? 'house'} />
                <span className="night-scene__number" aria-hidden="true">
                  {String(stepIndex + 1).padStart(2, '0')}
                </span>
              </div>
              <h1 className="night-title" id="night-title" ref={titleRef} tabIndex={-1}>
                {localize(step.title)}
              </h1>
              <p className="night-detail">{localize(step.detail)}</p>
              {step.live ? liveCard(step.live) : null}
              {step.action ? action(step.action) : null}
              <button type="button" className="night-next" onClick={advance}>
                {stepIndex === steps.length - 1 ? 'Finish this path' : 'I have done this'}
                <ArrowRight size={19} />
              </button>
            </div>
            <div className="night-foot">
              <div className="night-foot__left">
                <button type="button" className="night-back" onClick={back}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="night-speak"
                  aria-pressed={speak}
                  disabled={!canSpeak}
                  onClick={() => setSpeak((v) => !v)}
                >
                  {speak ? <Volume2 size={17} /> : <VolumeX size={17} />}
                  {speak ? 'Reading aloud' : 'Read aloud'}
                </button>
              </div>
              <span className="night-foot__hint">{stepIndex === 0 ? 'Step one. Breathe.' : 'One step at a time.'}</span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
