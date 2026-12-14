import { useEffect } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clock, ExternalLink, Phone, Printer } from 'lucide-react';
import { GUIDES, findGuide } from '../data/guides';
import { Link } from '../lib/router';
import { PageHead, Panel } from '../components/ui';

export function Guide({ slug }: { slug: string }) {
  const guide = findGuide(slug);

  useEffect(() => {
    if (guide) document.title = `${guide.title} · Frostline`;
  }, [guide]);

  if (!guide) {
    return (
      <>
        <PageHead
          eyebrow="LIBRARY · Not found"
          title="This guide moved"
          sub="The link may be old, or the guide was renamed. Every current guide is in the library."
        />
        <Panel title="Find your guide">
          <div className="chip-row">
            {GUIDES.slice(0, 6).map((item) => (
              <Link key={item.slug} to={`/guides/${item.slug}`} className="filter-chip">
                {item.title}
              </Link>
            ))}
          </div>
          <Link to="/guides" className="btn btn--primary" style={{ marginTop: 12 }}>
            <ArrowLeft size={13} />
            All guides
          </Link>
        </Panel>
      </>
    );
  }

  const related = GUIDES.filter((item) => item.slug !== guide.slug && item.category === guide.category).slice(0, 2);
  const fallback = GUIDES.filter((item) => item.slug !== guide.slug).slice(0, 3);
  const next = related.length ? related : fallback;

  return (
    <>
      <PageHead
        eyebrow={
          <>
            LIBRARY · {guide.category} · <Clock size={11} style={{ verticalAlign: '-1px' }} /> {guide.minutes} min read
          </>
        }
        title={guide.title}
        sub={guide.summary}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              <Printer size={14} />
              Print
            </button>
            <Link to="/guides" className="btn">
              <ArrowLeft size={14} />
              All guides
            </Link>
          </>
        }
      />

      <div className="grid grid--guide">
        <div className="stack">
          <section className="guide-key">
            <span className="label">The short version</span>
            <ul>
              {guide.key.map((point) => (
                <li key={point}>
                  <Check size={14} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {guide.sections.map((section) => (
            <section className="guide-section" key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
              {section.list && (
                <ul>
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section className="guide-avoid">
            <h2>
              <AlertTriangle size={17} />
              Do not do this
            </h2>
            <ul>
              {guide.avoid.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {guide.emergency && (
            <section className="guide-emergency">
              <span className="label">When to call for help</span>
              <p>{guide.emergency}</p>
              <a href="tel:911" className="btn btn--sm btn--onlight">
                <Phone size={13} />
                Call 911
              </a>
            </section>
          )}

          <div className="guide-sources">
            <span className="label">Sources</span>
            <ul>
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                    <ExternalLink size={11} />
                  </a>
                </li>
              ))}
            </ul>
            <p className="tiny dim">Reviewed {guide.updated}. Frostline is a planning aid, not medical advice.</p>
          </div>
        </div>

        <aside className="stack">
          <Panel title="Use it now" hint="TOOLS">
            <p className="small muted">
              A guide is useful before the emergency. These tools are built for the moment it starts.
            </p>
            <div className="stack" style={{ marginTop: 10, gap: 8 }}>
              <Link to="/during" className="btn btn--sm">
                Emergency playbooks
                <ArrowRight size={12} />
              </Link>
              <Link to="/prepare/kit" className="btn btn--ghost btn--sm">
                Build the kit
              </Link>
              <Link to="/brief/card" className="btn btn--ghost btn--sm">
                Print the fridge card
              </Link>
            </div>
          </Panel>

          <Panel title="Read next" hint={`${next.length} GUIDES`}>
            <div className="related-list">
              {next.map((item) => (
                <Link key={item.slug} to={`/guides/${item.slug}`} className="related-guide">
                  <span>{item.title}</span>
                  <ArrowRight size={12} />
                </Link>
              ))}
            </div>
          </Panel>

          <div className="guide-scope">
            <strong>Scope</strong>
            <p>
              This guide covers a household in the US and Canada. Local rules, utility numbers and shelter plans come
              from your town. Follow official instructions first.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
