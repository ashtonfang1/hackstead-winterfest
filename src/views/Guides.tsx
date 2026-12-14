import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, Phone, Search, ShieldAlert } from 'lucide-react';
import { GUIDES, GUIDE_CATEGORIES } from '../data/guides';
import { Link } from '../lib/router';
import { PageHead, Panel } from '../components/ui';
import { StepArt, type StepScene } from '../components/illustrations';

const GUIDE_SCENE: Record<string, StepScene> = {
  'stay-warm-without-heat': 'layers',
  'frozen-pipes': 'water',
  'generator-carbon-monoxide': 'power',
  'space-heaters-and-fire': 'light',
  'food-safety-outage': 'fridge',
  'hypothermia-frostbite': 'thermometer',
  'shovelling-safely': 'outside',
  'winter-driving': 'warm',
  'phone-and-power': 'phone',
  'pets-in-cold': 'pets',
  'medicines-and-devices': 'bag',
  'after-the-storm': 'house',
  'family-communication-plan': 'neighbor',
  'warming-centres': 'warm',
};

export function Guides() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDES.filter((guide) => {
      const inCategory = category === 'All' || guide.category === category;
      if (!inCategory) return false;
      if (!q) return true;
      const haystack = [guide.title, guide.summary, guide.category, ...guide.key, ...guide.sections.map((s) => s.heading)]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  return (
    <>
      <PageHead
        eyebrow="LIBRARY · Plain-language safety"
        title="Know what to do"
        sub="Short guides. Clear steps. Sources."
        actions={
          <Link to="/during" className="btn btn--primary">
            Emergency playbooks
            <ArrowRight size={14} />
          </Link>
        }
      />

      <div className="library-hero">
        <div className="library-search">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            value={query}
            placeholder="Search: pipes, generator, frostbite, freezer…"
            aria-label="Search the guides"
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="library-clear" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
        </div>
        <div className="library-emergency">
          <ShieldAlert size={18} />
          <div>
            <strong>In an emergency, call 911 first.</strong>
            <span>Playbooks for the first minutes.</span>
          </div>
          <a href="tel:911" className="btn btn--sm">
            <Phone size={12} />
            911
          </a>
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 16 }}>
        <button type="button" className="filter-chip" aria-pressed={category === 'All'} onClick={() => setCategory('All')}>
          All {GUIDES.length}
        </button>
        {GUIDE_CATEGORIES.map((cat) => {
          const count = GUIDES.filter((guide) => guide.category === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              className="filter-chip"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat} {count}
            </button>
          );
        })}
      </div>

      <div className="guide-grid">
        {filtered.map((guide) => (
          <Link to={`/guides/${guide.slug}`} className="guide-card" key={guide.slug}>
            <span className="guide-art">
              <StepArt scene={GUIDE_SCENE[guide.slug] ?? 'house'} />
            </span>
            <div className="guide-card-top">
              <span className="guide-cat">{guide.category}</span>
              <span className="guide-time">
                <Clock size={11} />
                {guide.minutes} min
              </span>
            </div>
            <h2 className="guide-card-title">{guide.title}</h2>
            <div className="guide-card-foot">
              <span>Sources · reviewed Dec 2026</span>
              <span className="guide-arrow">
                Read
                <ArrowRight size={12} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <Panel title="No guide matches">
          <p className="small muted">
            Try a simpler word, or clear the filters. If you need help now, open the{' '}
            <Link to="/during">emergency playbooks</Link>.
          </p>
          <button
            type="button"
            className="btn btn--sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            <BookOpen size={13} />
            Show every guide
          </button>
        </Panel>
      )}

      <div className="sources-strip">
        <strong>Where the numbers come from</strong>
        <span>
          CDC, Ready.gov, Red Cross, CPSC, FDA and FoodSafety.gov, WHO and the American Heart Association. Each guide
          links to its sources. Reviewed December 2026.
        </span>
      </div>
    </>
  );
}
