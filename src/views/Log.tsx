import { useState } from 'react';
import { Check, ClipboardList, Download, Plus, Printer, Trash2 } from 'lucide-react';
import type { LogEntry } from '../lib/types';
import { fmtDayTime, relative } from '../lib/format';
import { Link } from '../lib/router';
import { PageHead, PageTabs, Panel, Stat } from '../components/ui';
import { useSettings } from '../lib/settings';

const QUICK = [
  'Power went out',
  'Power came back',
  'Food thrown out',
  'Called a neighbour',
  'Neighbour is safe',
  'Left for a warmer place',
  'Damage found',
];

export function Log({
  log,
  householdName,
  addLog,
  deleteLog,
  clearLog,
  now,
  toast,
}: {
  log: LogEntry[];
  householdName: string;
  addLog: (text: string, kind?: 'note' | 'auto') => void;
  deleteLog: (id: string) => void;
  clearLog: () => void;
  now: number;
  toast: (message: string) => void;
}) {
  const { tz } = useSettings();
  const [note, setNote] = useState('');

  const add = () => {
    const text = note.trim();
    if (!text) return;
    addLog(text, 'note');
    setNote('');
    toast('Entry added');
  };

  const download = () => {
    if (log.length === 0) return;
    const body = log
      .slice()
      .reverse()
      .map((entry) => `[${fmtDayTime(entry.t, tz, now)}] ${entry.text}`)
      .join('\n');
    const text = `FROSTLINE — INCIDENT LOG\nHousehold: ${householdName || 'Unnamed household'}\n\n${body}\n`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `frostline-log-${new Date(now).toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Log downloaded');
  };

  const clear = () => {
    const ok = window.confirm('Delete every log entry? This cannot be undone.');
    if (!ok) return;
    clearLog();
    toast('Log cleared');
  };

  return (
    <>
      <PageHead
        eyebrow="DURING · Incident log"
        title="Write down what happened"
        sub="The outage time, the room temperature, the calls and the food you lost. A simple log helps with insurance, the next shift and a hand-off to a crew."
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={download} disabled={log.length === 0}>
              <Download size={14} />
              Download
            </button>
            <button type="button" className="btn" onClick={() => window.print()} disabled={log.length === 0}>
              <Printer size={14} />
              Print
            </button>
            <Link to="/during" className="btn btn--primary">
              Back to right now
            </Link>
          </>
        }
      />
      <PageTabs
        items={[
          { to: '/during', label: 'Right now', active: false },
          { to: '/log', label: 'Incident log', active: true },
          { to: '/guides', label: 'Guides', active: false },
        ]}
      />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="Entries" value={log.length} note="Saved in this browser" />
        <Stat label="Last entry" value={log.length ? relative(log[0].t, now) : 'None'} note={log.length ? 'Newest first' : 'Add the first one below'} />
        <Stat label="Notes" value={log.filter((e) => e.kind === 'note').length} note="Your own words" />
        <Stat label="Automatic" value={log.filter((e) => e.kind === 'auto').length} note="Outage start and stop" />
      </div>

      <div className="grid grid--log">
        <Panel title="Add an entry" icon={<Plus size={14} />} hint="TIME-STAMPED" reticle>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 180 }}
              value={note}
              placeholder="e.g. Indoor temperature 15 °C. Called the Novaks, no answer."
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') add();
              }}
            />
            <button type="button" className="btn btn--primary" onClick={add} disabled={!note.trim()}>
              <Check size={14} />
              Add
            </button>
          </div>

          <span className="label" style={{ display: 'block', marginTop: 16, marginBottom: 8 }}>
            Quick notes
          </span>
          <div className="chip-row">
            {QUICK.map((label) => (
              <button
                key={label}
                type="button"
                className="filter-chip"
                onClick={() => {
                  addLog(label, label.startsWith('Power') ? 'auto' : 'note');
                  toast('Entry added');
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="log-tip">
            <ClipboardList size={15} />
            <p className="tiny dim">
              Write times, not just events. “Power out 18:40, room 16 °C at 21:00, fridge opened once” tells a better
              story than “long outage”.
            </p>
          </div>
        </Panel>

        <Panel
          title="Timeline"
          icon={<ClipboardList size={14} />}
          hint={log.length ? `${log.length} ENTRIES` : 'EMPTY'}
          flush
        >
          {log.length === 0 ? (
            <div className="log-empty">
              <ClipboardList size={30} />
              <p className="small muted">No entries yet. Add the first note, or start the outage clock in During.</p>
              <Link to="/during" className="btn btn--sm">
                Open the outage clock
              </Link>
            </div>
          ) : (
            <div className="log-list">
              {log.map((entry) => (
                <div className="log-item" key={entry.id}>
                  <span className={`log-dot log-dot--${entry.kind}`} />
                  <div className="log-body">
                    <span className="log-time">{fmtDayTime(entry.t, tz, now)}</span>
                    <p className="log-text">{entry.text}</p>
                    <span className="log-kind">{entry.kind === 'auto' ? 'Automatic' : 'Note'}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--icon btn--tiny"
                    aria-label={`Delete entry: ${entry.text}`}
                    onClick={() => deleteLog(entry.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="row row--between" style={{ marginTop: 16, flexWrap: 'wrap', gap: 10 }}>
        <p className="tiny dim" style={{ maxWidth: '60ch' }}>
          The log stays in this browser. Download it before you clear site data. Nothing is sent to a server.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={clear} disabled={log.length === 0} style={{ color: 'var(--red)' }}>
          <Trash2 size={13} />
          Clear the log
        </button>
      </div>
    </>
  );
}
