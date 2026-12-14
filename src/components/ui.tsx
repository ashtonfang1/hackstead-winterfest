import type { ReactNode } from 'react';
import { AlertTriangle, Info, Snowflake } from 'lucide-react';
import type { Band } from '../lib/types';
import { Link } from '../lib/router';
import { BAND_LABEL } from '../lib/format';

export function Panel({
  title,
  icon,
  hint,
  children,
  className = '',
  bodyClass = '',
  flush = false,
  reticle = false,
}: {
  title?: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
  flush?: boolean;
  reticle?: boolean;
}) {
  return (
    <section className={`panel ${reticle ? 'panel--reticle' : ''} ${className}`}>
      {title && (
        <header className="panel-head">
          <h2 className="panel-title">
            {icon}
            {title}
          </h2>
          {hint && <span className="panel-hint">{hint}</span>}
        </header>
      )}
      <div className={flush ? bodyClass : `panel-body ${bodyClass}`}>{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  unit,
  note,
  tone,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  note?: ReactNode;
  tone?: 'ice' | 'warm' | 'bad' | 'plain';
}) {
  const color = tone === 'warm' ? 'var(--amber)' : tone === 'bad' ? 'var(--red)' : tone === 'ice' ? 'var(--ice)' : undefined;
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value" style={{ color }}>
        {value}
        {unit && <small>{unit}</small>}
      </span>
      {note && <span className="stat-note">{note}</span>}
    </div>
  );
}

export function BandPill({ band, children }: { band: Band; children?: ReactNode }) {
  return <span className={`pill pill--${band}`}>{children ?? BAND_LABEL[band]}</span>;
}

export function Meter({
  value,
  tone,
  label,
  right,
}: {
  value: number;
  tone?: 'ice' | 'warm' | 'hot' | 'bad';
  label?: ReactNode;
  right?: ReactNode;
}) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="meter-row">
      <span className="label" style={{ letterSpacing: '0.08em' }}>
        {label}
      </span>
      <div className="meter" role="presentation">
        <div className={`meter-fill ${tone ? `meter-fill--${tone}` : ''}`} style={{ width: `${width}%` }} />
      </div>
      <span className="meter-val">{right ?? Math.round(value)}</span>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <span className="tiny dim">{hint}</span>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="seg" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="seg-btn"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="check" data-on={checked}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="check-text">{label}</span>
        {hint && <span className="tiny dim" style={{ display: 'block', marginTop: 2 }}>{hint}</span>}
      </span>
    </label>
  );
}

export function Notice({
  tone = 'warn',
  children,
  icon,
}: {
  tone?: 'warn' | 'danger' | 'info';
  children: ReactNode;
  icon?: ReactNode;
}) {
  const fallback =
    tone === 'info' ? <Info size={15} /> : tone === 'danger' ? <AlertTriangle size={15} /> : <Snowflake size={15} />;
  return (
    <div className={`notice ${tone === 'danger' ? 'notice--danger' : tone === 'info' ? 'notice--info' : ''}`}>
      {icon ?? fallback}
      <div>{children}</div>
    </div>
  );
}

export function PageTabs({ items }: { items: { to: string; label: string; active: boolean }[] }) {
  return (
    <nav className="tabs" aria-label="Section pages">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="tab"
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function PageHead({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="head-actions">{actions}</div>}
    </header>
  );
}
