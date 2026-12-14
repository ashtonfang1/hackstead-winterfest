import { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Car,
  Check,
  Droplets,
  FileText,
  Flame,
  HeartPulse,
  Home,
  PawPrint,
  Printer,
} from 'lucide-react';
import type { Household } from '../lib/types';
import { Link } from '../lib/router';
import { Notice, PageHead, PageTabs, Panel, Stat } from '../components/ui';
import { KIT_GROUPS, kitContext, kitItemsFor, type KitGroup } from '../data/kit';
import { useSettings } from '../lib/settings';
import { tabsWithActive } from '../lib/tabs';

const GROUP_ICON: Record<KitGroup, typeof Droplets> = {
  water: Droplets,
  power: BatteryCharging,
  health: HeartPulse,
  warmth: Flame,
  home: Home,
  papers: FileText,
  car: Car,
  pets: PawPrint,
};

export function Kit({
  household,
  done,
  toggleDone,
}: {
  household: Household;
  done: string[];
  toggleDone: (id: string) => void;
}) {
  const { unit } = useSettings();
  const context = kitContext(household);
  const items = kitItemsFor(household);
  const [group, setGroup] = useState<KitGroup | 'all'>('all');
  const [missingOnly, setMissingOnly] = useState(false);

  const packed = items.filter((item) => done.includes(`kit-${item.id}`)).length;
  const percent = items.length ? Math.round((packed / items.length) * 100) : 0;
  const essentials = items.filter((item) => item.essential);
  const essentialOpen = essentials.filter((item) => !done.includes(`kit-${item.id}`));
  const filtered = useMemo(
    () =>
      items.filter(
        (item) => (group === 'all' || item.group === group) && (!missingOnly || !done.includes(`kit-${item.id}`)),
      ),
    [items, group, missingOnly, done],
  );
  const groups = KIT_GROUPS.filter((g) => g.id !== 'pets' || context.pets > 0).filter(
    (g) => g.id !== 'car' || context.vehicle,
  );

  return (
    <>
      <PageHead
        eyebrow="PREPARE · Emergency kit"
        title="A kit with the right quantities"
        sub="Built from your household profile, not a generic list. Four litres of water per person per day, medicine, light, warmth and the papers you cannot replace."
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              <Printer size={14} />
              Print list
            </button>
            <Link to="/prepare/countdown" className="btn btn--primary">
              When to pack it
            </Link>
          </>
        }
      />
      <PageTabs items={tabsWithActive('/prepare/kit')} />

      <div className="grid grid--4" style={{ marginBottom: 16 }}>
        <Stat label="Kit packed" value={percent} unit="%" tone={percent >= 80 ? 'ice' : 'warm'} note={`${packed} of ${items.length} items`} />
        <Stat label="Essentials open" value={essentialOpen.length} tone={essentialOpen.length ? 'bad' : 'plain'} note={`${essentials.length} essentials on the list`} />
        <Stat label="Water to store" value={context.people * 12} unit="L" note={`${context.people} people × 3 days × 4 L`} />
        <Stat label="Food to store" value={context.people * 9} unit="meals" note="No-cook meals for three days" />
      </div>

      {essentialOpen.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warn">
            <strong>{essentialOpen.length} essentials are still open.</strong> Start with water, medicine, light and a
            battery radio. The other items can wait for payday.
          </Notice>
        </div>
      )}

      <div className="kit-toolbar">
        <div className="chip-row">
          <button type="button" className="filter-chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>
            All {items.length}
          </button>
          {groups.map((g) => {
            const groupItems = items.filter((item) => item.group === g.id);
            const doneCount = groupItems.filter((item) => done.includes(`kit-${item.id}`)).length;
            return (
              <button
                key={g.id}
                type="button"
                className="filter-chip"
                aria-pressed={group === g.id}
                onClick={() => setGroup(g.id)}
              >
                {g.label} {doneCount}/{groupItems.length}
              </button>
            );
          })}
        </div>
        <label className="check check--inline">
          <input type="checkbox" checked={missingOnly} onChange={(e) => setMissingOnly(e.target.checked)} />
          <span className="check-text">Only missing</span>
        </label>
      </div>

      <div className="kit-summary">
        <div className="meter" style={{ height: 8 }}>
          <div className="meter-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="mono small ice">{percent}%</span>
      </div>

      <div className="kit-groups">
        {groups
          .filter((g) => group === 'all' || group === g.id)
          .map((g) => {
            const groupItems = items.filter((item) => item.group === g.id);
            const GroupIcon = GROUP_ICON[g.id];
            const doneCount = groupItems.filter((item) => done.includes(`kit-${item.id}`)).length;
            const visible = filtered.filter((item) => item.group === g.id);
            if (visible.length === 0) return null;
            return (
              <Panel
                key={g.id}
                title={
                  <span className="kit-group-title">
                    <GroupIcon size={14} />
                    {g.label}
                  </span>
                }
                hint={`${doneCount}/${groupItems.length} PACKED`}
                className="kit-group"
              >
                <p className="tiny dim kit-blurb">{g.blurb}</p>
                <div className="kit-list">
                  {visible.map((item) => {
                    const id = `kit-${item.id}`;
                    const isDone = done.includes(id);
                    return (
                      <div className="kit-item" key={item.id} data-done={isDone}>
                        <button
                          type="button"
                          className="action-check"
                          aria-label={isDone ? `Mark ${item.label} missing` : `Mark ${item.label} packed`}
                          aria-pressed={isDone}
                          onClick={() => toggleDone(id)}
                        >
                          <Check size={12} strokeWidth={3} />
                        </button>
                        <div className="kit-body">
                          <div className="kit-line">
                            <span className="kit-label">{item.label}</span>
                            {item.essential && <span className="mini-tag mini-tag--amber">Essential</span>}
                          </div>
                          <div className="kit-qty">{item.qty(context)}</div>
                          <p className="kit-why">{item.why}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            );
          })}
      </div>

      {missingOnly && filtered.length === 0 && (
        <Panel title="Everything in this view is packed">
          <p className="small muted">Turn off “Only missing” to see the full list.</p>
        </Panel>
      )}

      <div className="guide-callout" style={{ marginTop: 16 }}>
        <div>
          <span className="label">Water rule of thumb</span>
          <p className="small muted">
            Four litres per person per day covers drinking, cooking and basic hygiene. Three days is the go-bag; two
            weeks at home is stronger. Pets need their own water. Temperature display is in {unit === 'f' ? '°F' : '°C'}.
          </p>
        </div>
        <Link to="/guides/food-safety-outage" className="btn btn--ghost">
          Food safety guide
        </Link>
      </div>

      <p className="tiny dim" style={{ marginTop: 12 }}>
        Quantities follow Red Cross and Ready.gov guidance where it exists. Battery counts and cash amounts are
        planning figures, not official standards.
      </p>
    </>
  );
}
