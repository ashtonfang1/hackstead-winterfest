import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, MapPin, Phone, Plus, Trash2, Users, X } from 'lucide-react';
import type { Assessment, CheckIn, Neighbor } from '../lib/types';
import { callStartLine, fmtDayTime, metres, shortName, uid } from '../lib/format';
import { Link } from '../lib/router';
import { Notice, PageHead, PageTabs, Panel, Stat, Toggle } from '../components/ui';
import { gaps, rankNeighbors } from '../lib/network';
import { RadialMap } from '../components/RadialMap';
import { useSettings } from '../lib/settings';
import { streetTabs } from '../lib/tabs';

const blank = (): Neighbor => ({
  id: uid(),
  name: '',
  phone: '',
  distanceM: 120,
  bearing: 0,
  livesAlone: false,
  senior: false,
  medicalPower: false,
  noVehicle: false,
  status: 'unknown',
  note: '',
});

export function NetworkView({
  neighbors,
  setNeighbors,
  assessment,
  now,
  toast,
}: {
  neighbors: Neighbor[];
  setNeighbors: (next: Neighbor[]) => void;
  assessment: Assessment;
  now: number;
  toast: (message: string) => void;
}) {
  const { tz } = useSettings();
  const ranked = useMemo(() => rankNeighbors(neighbors, assessment.ssi), [neighbors, assessment.ssi]);
  const coverage = useMemo(() => gaps(ranked), [ranked]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<Neighbor | null>(null);

  const save = () => {
    if (!draft) return;
    const name = draft.name.trim() || 'Unnamed neighbour';
    const next = { ...draft, name };
    const exists = neighbors.some((n) => n.id === next.id);
    setNeighbors(exists ? neighbors.map((n) => (n.id === next.id ? next : n)) : [...neighbors, next]);
    setDraft(null);
    setSelected(next.id);
    toast(`${name} saved`);
  };

  const setStatus = (id: string, status: CheckIn) => {
    setNeighbors(neighbors.map((n) => (n.id === id ? { ...n, status } : n)));
  };

  const scriptTarget = coverage.help[0] ?? ranked.find((n) => n.distanceM <= 200) ?? ranked[0];
  const callScript = scriptTarget
    ? `Hi ${shortName(scriptTarget.name)}, this is a neighbour on your street. A winter storm is expected to peak around ${fmtDayTime(assessment.peakT, tz, now)}. Do you have heat, power, food and your medicine? If you need help, say so now — I can bring water, a blanket or a ride. If you do not answer, I will come to the door.`
    : '';

  const copyScript = async () => {
    if (!callScript) return;
    try {
      await navigator.clipboard.writeText(callScript);
      toast('Call script copied');
    } catch {
      toast('Copy failed. Select the text and copy it by hand.');
    }
  };

  return (
    <>
      <PageHead
        eyebrow="STREET · Check-in network"
        title="The street is the first responder"
        sub="Neighbours first. Rank who to call, then mark who is safe."
        actions={
          <>
            <Link to="/network/call-tree" className="btn">
              Call tree & route
              <ArrowRight size={14} />
            </Link>
            <button type="button" className="btn btn--primary" onClick={() => setDraft(blank())}>
              <Plus size={14} />
              Add neighbour
            </button>
          </>
        }
      />

      <PageTabs items={streetTabs('/network')} />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="On your list" value={neighbors.length} note={`${coverage.atRisk.length} with a risk flag`} />
        <Stat
          label="Need help"
          value={coverage.help.length}
          tone={coverage.help.length > 0 ? 'bad' : 'plain'}
          note={coverage.help.length ? 'Call before anything else' : 'Nobody has asked yet'}
        />
        <Stat
          label="Not checked in"
          value={coverage.unReached.length}
          tone={coverage.unReached.length > 0 ? 'warm' : 'plain'}
          note="At-risk and silent"
        />
        <Stat label="At risk" value={coverage.atRisk.length} note="65+, alone or medical power" />
      </div>

      {coverage.help.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="danger">
            <strong>Help requested: {coverage.help.map((n) => n.name).join(', ')}.</strong> Go now if it is safe to
            travel. Call 911 for a medical emergency.
          </Notice>
        </div>
      )}

      <div className="grid grid--network">
        <div className="stack">
          <Panel title="Your street" icon={<MapPin size={14} />} hint="DISTANCE · BEARING" reticle>
            <RadialMap ranked={ranked} selected={selected} onSelect={setSelected} />
          </Panel>

          <Panel title="Roster" icon={<Users size={14} />} hint="SAMPLE NAMES · EDIT YOURS" flush>
            <div style={{ padding: 14 }}>
              {neighbors.length === 0 ? (
                <p className="small dim">
                  No names yet. Add the two people closest to you and the person most likely to need help.
                </p>
              ) : (
                <div className="neighbor-list">
                  {ranked.map((n, i) => (
                    <div
                      key={n.id}
                      className="neighbor"
                      data-selected={selected === n.id}
                      data-status={n.status}
                      onClick={() => setSelected(n.id)}
                    >
                      <span className="neighbor-rank">{String(i + 1).padStart(2, '0')}</span>
                      <span style={{ minWidth: 0 }}>
                        <span className="neighbor-name" style={{ display: 'block' }}>{n.name}</span>
                        {n.phone && (
                          <a
                            className="neighbor-phone"
                            href={`tel:${n.phone.replace(/[^\d+]/g, '')}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Phone size={10} /> {n.phone}
                          </a>
                        )}
                        <span className="neighbor-meta" style={{ display: 'block' }}>
                          {metres(n.distanceM)} · {n.bearing}° {n.medicalPower ? '· medical' : ''}
                          {n.senior ? ' · 65+' : ''}
                          {n.livesAlone ? ' · alone' : ''}
                        </span>
                        {n.note && (
                          <span className="neighbor-note" style={{ display: 'block' }}>
                            {n.note}
                          </span>
                        )}
                      </span>
                      <div className="status-select" onClick={(e) => e.stopPropagation()}>
                        {(['unknown', 'safe', 'help'] as CheckIn[]).map((s) => (
                          <button
                            key={s}
                            type="button"
                            data-s={s}
                            aria-pressed={n.status === s}
                            onClick={() => setStatus(n.id, s)}
                            title={`Mark ${s}`}
                          >
                            {s === 'unknown' ? '?' : s === 'safe' ? 'OK' : 'HELP'}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="row" style={{ marginTop: 12, gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => setDraft(neighbors.find((n) => n.id === selected) ?? blank())}
                >
                  Edit selected
                </button>
              </div>
            </div>
          </Panel>
        </div>

        <div className="stack">
          {draft && (
            <Panel
              title={neighbors.some((n) => n.id === draft.id) ? 'Edit neighbour' : 'Add neighbour'}
              icon={<Users size={14} />}
              hint="LOCAL ONLY"
            >
              <div className="stack">
                <div className="grid grid--2" style={{ gap: 10 }}>
                  <div className="field">
                    <label className="field-label" htmlFor="n-name">Name</label>
                    <input
                      id="n-name"
                      className="input"
                      value={draft.name}
                      placeholder="M. Alvarez"
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      autoFocus
                    />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="n-phone">Phone</label>
                    <input
                      id="n-phone"
                      className="input"
                      type="tel"
                      value={draft.phone}
                      placeholder="612-555-0118"
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="n-note">Note</label>
                  <input
                    id="n-note"
                    className="input"
                    value={draft.note}
                    placeholder="Oxygen, no car, night shift…"
                    onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                  />
                </div>
                <div className="grid grid--2" style={{ gap: 10 }}>
                  <div className="field">
                    <label className="field-label" htmlFor="n-dist">Distance (m)</label>
                    <input
                      id="n-dist"
                      className="input input--num"
                      type="number"
                      min={5}
                      max={5000}
                      value={draft.distanceM}
                      onChange={(e) => setDraft({ ...draft, distanceM: Math.max(5, Number(e.target.value) || 0) })}
                    />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="n-bear">Direction from you (°)</label>
                    <input
                      id="n-bear"
                      className="input input--num"
                      type="number"
                      min={0}
                      max={359}
                      value={draft.bearing}
                      onChange={(e) => setDraft({ ...draft, bearing: Math.min(359, Math.max(0, Number(e.target.value) || 0)) })}
                    />
                    <p className="tiny dim" style={{ marginTop: 4 }}>0° is north, 90° east. Rough is fine.</p>
                  </div>
                </div>
                <div className="grid grid--2" style={{ gap: 8 }}>
                  <Toggle checked={draft.senior} onChange={(senior) => setDraft({ ...draft, senior })} label="Aged 65+" />
                  <Toggle checked={draft.medicalPower} onChange={(medicalPower) => setDraft({ ...draft, medicalPower })} label="Medical power need" />
                  <Toggle checked={draft.livesAlone} onChange={(livesAlone) => setDraft({ ...draft, livesAlone })} label="Lives alone" />
                  <Toggle checked={draft.noVehicle} onChange={(noVehicle) => setDraft({ ...draft, noVehicle })} label="No vehicle" />
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <button type="button" className="btn btn--primary btn--sm" onClick={save}>
                    <Check size={13} />
                    Save
                  </button>
                  <button type="button" className="btn btn--sm" onClick={() => setDraft(null)}>
                    <X size={13} />
                    Cancel
                  </button>
                  {neighbors.some((n) => n.id === draft.id) && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ marginLeft: 'auto', color: 'var(--red)' }}
                      onClick={() => {
                        setNeighbors(neighbors.filter((n) => n.id !== draft.id));
                        setDraft(null);
                        toast('Neighbour removed');
                      }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </Panel>
          )}

          <Panel title="First call" icon={<Phone size={14} />} hint={scriptTarget ? 'RANK 01' : 'NO ONE YET'}>
            {scriptTarget ? (
              <>
                <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <strong>{scriptTarget.name}</strong>
                  <span className="status-tag" data-s={scriptTarget.status}>
                    {scriptTarget.status === 'help' ? 'Needs help' : scriptTarget.status === 'safe' ? 'Safe' : 'Not checked'}
                  </span>
                </div>
                <p className="tiny dim" style={{ marginTop: 4 }}>
                  {metres(scriptTarget.distanceM)} away · {scriptTarget.reasons.join(' · ')}
                </p>
                <div className="script-box">
                  <span className="label">Call script</span>
                  <p>{callScript}</p>
                </div>
                <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
                  {scriptTarget.phone && (
                    <a className="btn btn--primary btn--sm" href={`tel:${scriptTarget.phone.replace(/[^\d+]/g, '')}`}>
                      <Phone size={12} />
                      Call {shortName(scriptTarget.name)}
                    </a>
                  )}
                  <button type="button" className="btn btn--sm" onClick={copyScript}>
                    <Copy size={12} />
                    Copy script
                  </button>
                  <Link to="/network/call-tree" className="btn btn--ghost btn--sm">
                    Who calls whom
                    <ArrowRight size={12} />
                  </Link>
                </div>
                <p className="tiny dim" style={{ marginTop: 10 }}>
                  {coverage.unReached.length > 0
                    ? `${coverage.unReached.length} at-risk ${coverage.unReached.length === 1 ? 'neighbour has' : 'neighbours have'} not checked in.`
                    : 'Every at-risk neighbour is checked in.'}
                </p>
                <p className="tiny dim" style={{ marginTop: 6 }}>
                  {callStartLine(assessment.onsetT, now, tz)}
                </p>
              </>
            ) : (
              <p className="small dim">Add neighbours to get a ranked call order and a script.</p>
            )}
          </Panel>

        </div>
      </div>
    </>
  );
}
