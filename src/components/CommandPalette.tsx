import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, BookOpen, CornerDownLeft, FileText, Search, Wrench } from 'lucide-react';
import { GUIDES } from '../data/guides';
import { navigate } from '../lib/router';

type Kind = 'Page' | 'Guide' | 'Tool';

interface Entry {
  title: string;
  sub: string;
  to: string;
  kind: Kind;
}

const PAGES: Entry[] = [
  { title: 'Today', sub: 'Storm status, next actions and the numbers that matter', to: '/', kind: 'Page' },
  { title: 'Storm forecast', sub: '48-hour outlook, hazards and the storm timeline', to: '/situation', kind: 'Page' },
  { title: 'Prepare', sub: 'Readiness score and the four preparation paths', to: '/prepare', kind: 'Page' },
  { title: 'Plan and risk', sub: 'Ranked action list for this household', to: '/plan', kind: 'Page' },
  { title: 'Household profile', sub: 'People, home, medicine, contacts and access notes', to: '/plan/household', kind: 'Page' },
  { title: 'Emergency kit', sub: 'Water, food, light, medicine and warmth with quantities', to: '/prepare/kit', kind: 'Tool' },
  { title: 'Home winter check', sub: 'Room-by-room furnace, pipe, power and vent tasks', to: '/prepare/home', kind: 'Tool' },
  { title: '72-hour countdown', sub: 'What to do at three days, two days, one day and onset', to: '/prepare/countdown', kind: 'Tool' },
  { title: 'Cold clock', sub: 'How long the house stays safe without heat', to: '/clock', kind: 'Tool' },
  { title: 'During an outage', sub: 'Outage timer, food clocks, indoor temperature and playbooks', to: '/during', kind: 'Tool' },
  { title: '2 A.M. mode', sub: 'One action per screen, big text and spoken steps for the first ten minutes', to: '/night', kind: 'Tool' },
  { title: 'Incident log', sub: 'Time-stamped notes, outage events and export', to: '/log', kind: 'Tool' },
  { title: 'Street and check-ins', sub: 'Neighbour roster, map and status', to: '/network', kind: 'Page' },
  { title: 'Call tree and sweep', sub: 'Who calls whom and the walking route', to: '/network/call-tree', kind: 'Tool' },
  { title: 'Hand-off brief', sub: 'One page for a crew, dispatcher or neighbour', to: '/brief', kind: 'Tool' },
  { title: 'Fridge card', sub: 'Large-print contacts and outage steps to print', to: '/brief/card', kind: 'Tool' },
  { title: 'Settings', sub: 'Location, units, drills, offline, data', to: '/settings', kind: 'Page' },
];

const GUIDE_ENTRIES: Entry[] = GUIDES.map((guide) => ({
  title: guide.title,
  sub: `${guide.category} · ${guide.minutes} min · ${guide.summary}`,
  to: `/guides/${guide.slug}`,
  kind: 'Guide',
}));

const ALL = [...PAGES, ...GUIDE_ENTRIES];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCursor(0);
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previous;
      previousFocus.current?.focus();
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL.slice(0, 9);
    return ALL.filter((entry) => `${entry.title} ${entry.sub} ${entry.kind}`.toLowerCase().includes(q)).slice(0, 12);
  }, [query]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  const choose = (entry: Entry | undefined) => {
    if (!entry) return;
    onClose();
    navigate(entry.to);
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusable = [...dialogRef.current.querySelectorAll<HTMLElement>('input, button, a[href], [tabindex]:not([tabindex="-1"])')].filter(
      (node) => !node.hasAttribute('disabled'),
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="palette-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search Frostline"
        ref={dialogRef}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onDialogKeyDown}
      >
        <div className="palette-input">
          <Search size={17} />
          <input
            ref={inputRef}
            value={query}
            placeholder="Search pages, guides and tools…"
            aria-label="Search pages, guides and tools"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => (results.length ? (c + 1) % results.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => (results.length ? (c - 1 + results.length) % results.length : 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                choose(results[cursor]);
              }
            }}
          />
          <button type="button" className="palette-esc" onClick={onClose}>
            Esc
          </button>
        </div>

        <div className="palette-results">
          {results.length === 0 && (
            <div className="palette-empty">
              <p>No match for “{query}”.</p>
              <span>Try “pipes”, “generator”, “kit” or “brief”.</span>
            </div>
          )}
          {results.map((entry, index) => {
            const Icon = entry.kind === 'Guide' ? BookOpen : entry.kind === 'Tool' ? Wrench : FileText;
            return (
              <button
                key={`${entry.kind}-${entry.to}`}
                type="button"
                className="palette-item"
                data-active={index === cursor}
                onMouseMove={() => setCursor(index)}
                onClick={() => choose(entry)}
              >
                <span className="palette-icon">
                  <Icon size={14} />
                </span>
                <span className="palette-text">
                  <span className="palette-title">{entry.title}</span>
                  <span className="palette-sub">{entry.sub}</span>
                </span>
                <span className="palette-kind">{entry.kind}</span>
                <ArrowRight size={13} className="palette-go" />
              </button>
            );
          })}
        </div>

        <div className="palette-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
          <span className="palette-count">
            <CornerDownLeft size={11} /> {ALL.length} places
          </span>
        </div>
      </div>
    </div>
  );
}
