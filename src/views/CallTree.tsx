import { useMemo } from 'react';
import { ArrowRight, Phone, Route, Users } from 'lucide-react';
import type { Assessment, Neighbor } from '../lib/types';
import { callStartLine, fmtDayTime, metres, shortName } from '../lib/format';
import { Link } from '../lib/router';
import { PageHead, PageTabs, Panel, Stat } from '../components/ui';
import { buildPhoneTree, flattenTree, gaps, rankNeighbors, sweepRoute, treeDepth } from '../lib/network';
import { useSettings } from '../lib/settings';
import { streetTabs } from '../lib/tabs';

export function CallTree({
  neighbors,
  assessment,
  now,
}: {
  neighbors: Neighbor[];
  assessment: Assessment;
  now: number;
}) {
  const { tz } = useSettings();
  const ranked = useMemo(() => rankNeighbors(neighbors, assessment.ssi), [neighbors, assessment.ssi]);
  const tree = useMemo(() => buildPhoneTree(ranked), [ranked]);
  const rows = useMemo(() => flattenTree(tree), [tree]);
  const route = useMemo(() => sweepRoute(ranked), [ranked]);
  const coverage = useMemo(() => gaps(ranked), [ranked]);
  const depth = treeDepth(tree);
  const start = assessment.onsetT;

  return (
    <>
      <PageHead
        eyebrow="STREET · Call tree and sweep"
        title={neighbors.length ? `${neighbors.length} people, ${depth} rounds` : 'Build the call tree'}
        sub="A phone tree reaches the whole street faster than one person calling everyone. The sweep route covers the doors that do not answer."
        actions={
          <>
            <Link to="/network" className="btn btn--ghost">
              Edit roster
            </Link>
            <Link to="/brief" className="btn btn--primary">
              Put this in the brief
              <ArrowRight size={14} />
            </Link>
          </>
        }
      />

      <PageTabs items={streetTabs('/network/call-tree')} />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="Call tree depth" value={depth} unit="rounds" note={`${neighbors.length} people total`} />
        <Stat label="At risk" value={coverage.atRisk.length} note={`${coverage.unReached.length} not checked in`} />
        <Stat label="Sweep distance" value={metres(route.distanceM)} note="Suggested route from your door" />
        <Stat label="Walking time" value={route.minutes} unit="min" note="4 km/h in snow, plus stops" />
      </div>

      <div className="grid grid--situation">
        <div className="stack">
          <Panel title="Call tree" icon={<Phone size={14} />} hint={`${depth} ROUNDS`} reticle>
            <p className="tiny dim" style={{ marginBottom: 10 }}>
              The person at the top calls the next two. Everyone makes two calls and the whole street is reached in{' '}
              {depth} rounds instead of {neighbors.length}.
            </p>
            {ranked[0]?.phone && (
              <a
                className="btn btn--primary btn--sm"
                href={`tel:${ranked[0].phone.replace(/[^\d+]/g, '')}`}
                style={{ marginBottom: 10 }}
              >
                <Phone size={12} /> Call {shortName(ranked[0].name)} first
              </a>
            )}
            {rows.length > 0 ? (
              <div className="calltree">
                {rows.map(({ node, depth: d }) => (
                  <div className="tree-row" key={node.neighbor.id}>
                    <span className="tree-branch" style={{ paddingLeft: d * 18 }}>
                      {d === 0 ? '▸' : '└─'}
                    </span>
                    <span className="tree-name">{node.neighbor.name}</span>
                    {node.neighbor.phone && (
                      <a className="tree-phone" href={`tel:${node.neighbor.phone.replace(/[^\d+]/g, '')}`}>
                        {node.neighbor.phone}
                      </a>
                    )}
                    <span className="tree-note">
                      {node.children.length > 0 ? `calls ${node.children.length}` : 'last call'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small dim">Add neighbours to build a tree.</p>
            )}
          </Panel>

          <Panel title="Coverage gaps" icon={<Users size={14} />} hint={`${coverage.atRisk.length} AT RISK`}>
            <div className="stack" style={{ gap: 0 }}>
              <div className="kv">
                <span>At-risk neighbours</span>
                <span>{coverage.atRisk.length}</span>
              </div>
              <div className="kv">
                <span>Not checked in</span>
                <span>{coverage.unReached.length}</span>
              </div>
              <div className="kv">
                <span>More than 600 m away</span>
                <span>{coverage.far.length}</span>
              </div>
              <div className="kv">
                <span>Peak hazard</span>
                <span>{fmtDayTime(assessment.peakT, tz, now)}</span>
              </div>
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>
              {coverage.help.length
                ? `Reach ${coverage.help.map((n) => n.name).join(' and ')} first. They asked for help.`
                : coverage.unReached.length
                  ? `${coverage.unReached.length} at-risk ${coverage.unReached.length === 1 ? 'neighbour has' : 'neighbours have'} not checked in.`
                  : 'Every at-risk neighbour is checked in.'}
            </p>
            <p className="tiny dim" style={{ marginTop: 6 }}>{callStartLine(start, now, tz)}</p>
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Sweep route" icon={<Route size={14} />} hint={`${metres(route.distanceM)} · ${route.minutes} MIN`}>
            {route.order.length === 0 ? (
              <p className="small dim">No route yet. Add neighbours to build one.</p>
            ) : (
              <div className="route">
                {route.order.map((n, i) => {
                  const prev = i === 0 ? { x: 0, y: 0 } : route.order[i - 1];
                  const leg = Math.hypot(n.x - prev.x, n.y - prev.y);
                  return (
                    <div className="route-step" key={n.id}>
                      <span>{n.name}</span>
                      <span className="route-leg">+{metres(leg)}</span>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="tiny dim" style={{ marginTop: 10 }}>
              Suggested walking route from your door, at 4 km/h in snow, plus 2.5 min per stop. It is a quick route,
              not a proven shortest path. Check on the people who said "we're fine" too.
            </p>
          </Panel>

          <Panel title="How the order is built" hint="MODEL">
            <ul className="small muted" style={{ margin: 0, paddingLeft: 16, lineHeight: 1.65 }}>
              <li>Neighbours who asked for help go first.</li>
              <li>Medical power, age 65+, living alone and no vehicle add weight.</li>
              <li>Distance and storm severity break the tie.</li>
            </ul>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              The tree is rebuilt when the roster or the storm score changes.
            </p>
          </Panel>

          <Panel title="Run it as a drill" hint="BEFORE THE STORM">
            <ol className="small muted" style={{ margin: 0, paddingLeft: 16, lineHeight: 1.65 }}>
              <li>Send the first call now, before the weather turns.</li>
              <li>Give each person the two names below them in the tree.</li>
              <li>Walk the route once in daylight and time it.</li>
              <li>Mark every check-in. A name with no answer is the one to visit.</li>
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
