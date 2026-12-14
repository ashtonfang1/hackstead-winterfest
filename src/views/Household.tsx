import { ArrowLeft, FileText, Home, Phone, ShieldAlert, Users } from 'lucide-react';
import type { Contacts, Household as HouseholdModel, HouseholdRisk } from '../lib/types';
import { Link } from '../lib/router';
import { BandPill, Field, Notice, PageHead, PageTabs, Panel, Segmented, Toggle } from '../components/ui';
import { tabsWithActive } from '../lib/tabs';

export function Household({
  household,
  update,
  contacts,
  updateContacts,
  accessNote,
  meetingPoint,
  setProfileField,
  risk,
}: {
  household: HouseholdModel;
  update: (patch: Partial<HouseholdModel>) => void;
  contacts: Contacts;
  updateContacts: (patch: Partial<Contacts>) => void;
  accessNote: string;
  meetingPoint: string;
  setProfileField: (field: 'accessNote' | 'meetingPoint', value: string) => void;
  risk: HouseholdRisk;
}) {
  const people = household.adults + household.seniors + household.children;

  return (
    <>
      <PageHead
        eyebrow="PREPARE · Household profile"
        title="The people in the plan"
        sub="Answer once. Frostline uses these answers for the risk score, the action list, the cold clock, the kit quantities and the brief. Everything stays in this browser."
        actions={
          <Link to="/prepare" className="btn">
            <ArrowLeft size={14} />
            Back to prepare
          </Link>
        }
      />

      <PageTabs items={tabsWithActive('/plan/household')} />

      <div className="grid grid--household">
        <div className="stack">
          <Panel title="People" icon={<Users size={14} />} hint="WHO LIVES HERE">
            <div className="stack">
              <Field label="Household name" htmlFor="h-name">
                <input
                  id="h-name"
                  className="input"
                  value={household.name}
                  placeholder="e.g. The Parkers"
                  onChange={(e) => update({ name: e.target.value })}
                />
              </Field>

              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Street address" htmlFor="h-address" hint="Printed in the brief so a crew can find the door.">
                  <input
                    id="h-address"
                    className="input"
                    value={household.addressLine}
                    placeholder="14 Aspen Way, Apt 2"
                    onChange={(e) => update({ addressLine: e.target.value })}
                  />
                </Field>
                <Field label="Household phone" htmlFor="h-phone" hint="A number a neighbour or dispatcher can call.">
                  <input
                    id="h-phone"
                    className="input"
                    type="tel"
                    value={household.phone}
                    placeholder="612-555-0142"
                    onChange={(e) => update({ phone: e.target.value })}
                  />
                </Field>
              </div>

              <div className="grid grid--3" style={{ gap: 10 }}>
                <Field label="Adults 18–64" htmlFor="h-adults">
                  <input
                    id="h-adults"
                    className="input input--num"
                    type="number"
                    min={0}
                    max={12}
                    value={household.adults}
                    onChange={(e) => update({ adults: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
                <Field label="Aged 65+" htmlFor="h-seniors">
                  <input
                    id="h-seniors"
                    className="input input--num"
                    type="number"
                    min={0}
                    max={12}
                    value={household.seniors}
                    onChange={(e) => update({ seniors: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
                <Field label="Under 5" htmlFor="h-children">
                  <input
                    id="h-children"
                    className="input input--num"
                    type="number"
                    min={0}
                    max={12}
                    value={household.children}
                    onChange={(e) => update({ children: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
              </div>

              <div className="grid grid--2" style={{ gap: 8 }}>
                <Toggle
                  checked={household.medicalPower}
                  onChange={(medicalPower) => update({ medicalPower })}
                  label="Medical equipment needs power"
                  hint="Oxygen, pump, dialysis, electric bed"
                />
                <Toggle
                  checked={household.dailyMeds}
                  onChange={(dailyMeds) => update({ dailyMeds })}
                  label="Daily prescription medicine"
                  hint="A missed dose changes the plan"
                />
                <Toggle
                  checked={household.refrigeratedMeds}
                  onChange={(refrigeratedMeds) => update({ refrigeratedMeds })}
                  label="Refrigerated medicine"
                  hint="Insulin or another cold-chain medicine"
                />
                <Toggle
                  checked={household.mobility}
                  onChange={(mobility) => update({ mobility })}
                  label="Mobility limitation"
                  hint="Stairs or ice slow the exit"
                />
                <Toggle
                  checked={household.noVehicle}
                  onChange={(noVehicle) => update({ noVehicle })}
                  label="No vehicle"
                  hint="You cannot drive out"
                />
                <Toggle
                  checked={household.hasCheckIn}
                  onChange={(hasCheckIn) => update({ hasCheckIn })}
                  label="Someone checks on us"
                  hint="Add their number as the out-of-area contact"
                />
              </div>

              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Pets" htmlFor="h-pets">
                  <input
                    id="h-pets"
                    className="input input--num"
                    type="number"
                    min={0}
                    max={20}
                    value={household.pets}
                    onChange={(e) => update({ pets: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
                <Field label="EMS response (min)" htmlFor="h-ems">
                  <input
                    id="h-ems"
                    className="input input--num"
                    type="number"
                    min={1}
                    max={90}
                    value={household.emsMinutes}
                    onChange={(e) => update({ emsMinutes: Math.max(1, Number(e.target.value) || 0) })}
                  />
                </Field>
              </div>

              {household.medicalPower && (
                <Notice tone="danger">
                  A power-dependent household should be on the utility's medical priority list before the storm, not
                  during it. Add the outage line to your contacts and ask about the registry today.
                </Notice>
              )}
            </div>
          </Panel>

          <Panel title="Home and heat" icon={<Home size={14} />} hint="WHAT FAILS FIRST">
            <div className="stack">
              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Primary heat" htmlFor="h-heat">
                  <select
                    id="h-heat"
                    className="select"
                    value={household.heat}
                    onChange={(e) => update({ heat: e.target.value as HouseholdModel['heat'] })}
                  >
                    <option value="gas">Gas furnace</option>
                    <option value="oil">Oil furnace</option>
                    <option value="wood">Wood stove / fireplace</option>
                    <option value="heatpump">Heat pump</option>
                    <option value="electric">Electric baseboard</option>
                  </select>
                </Field>
                <Field label="Building" htmlFor="h-building">
                  <select
                    id="h-building"
                    className="select"
                    value={household.building}
                    onChange={(e) => update({ building: e.target.value as HouseholdModel['building'] })}
                  >
                    <option value="house">Detached house</option>
                    <option value="townhouse">Townhouse / duplex</option>
                    <option value="apartment">Apartment</option>
                    <option value="mobile">Mobile home</option>
                  </select>
                </Field>
              </div>

              <Field label="Insulation">
                <Segmented
                  ariaLabel="Insulation quality"
                  value={household.insulation}
                  onChange={(insulation) => update({ insulation })}
                  options={[
                    { value: 'poor', label: 'Poor' },
                    { value: 'average', label: 'Average' },
                    { value: 'good', label: 'Good' },
                  ]}
                />
              </Field>

              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Days of supplies" htmlFor="h-supply">
                  <input
                    id="h-supply"
                    className="input input--num"
                    type="number"
                    min={0}
                    max={30}
                    value={household.supplyDays}
                    onChange={(e) => update({ supplyDays: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </Field>
                <div className="toggle-cell">
                  <Toggle
                    checked={household.hasGenerator}
                    onChange={(hasGenerator) => update({ hasGenerator })}
                    label="We have a generator"
                    hint="It must run outside, 6 m away"
                  />
                </div>
              </div>

              <Toggle
                checked={household.exposedPlumbing}
                onChange={(exposedPlumbing) => update({ exposedPlumbing })}
                label="Pipes on outside walls"
                hint="Kitchen, bathroom or garage wall"
              />
            </div>
          </Panel>

          <Panel title="Communication plan" icon={<FileText size={14} />} hint="WRITTEN IN THE BRIEF">
            <div className="stack">
              <Field
                label="Medical notes for responders"
                htmlFor="p-med"
                hint="Conditions, allergies, doctor, preferred hospital. Leave blank if you do not want this printed."
              >
                <textarea
                  id="p-med"
                  className="input input--area"
                  rows={3}
                  value={household.medicalNotes}
                  placeholder="e.g. Type 2 diabetes. Penicillin allergy. Dr Chen, 612-555-0180."
                  onChange={(e) => update({ medicalNotes: e.target.value })}
                />
              </Field>
              <Field label="Meeting place" htmlFor="p-meet" hint="Near home, and one outside the neighbourhood.">
                <input
                  id="p-meet"
                  className="input"
                  value={meetingPoint}
                  placeholder="e.g. Front porch, then the library on 5th"
                  onChange={(e) => setProfileField('meetingPoint', e.target.value)}
                />
              </Field>
              <Field
                label="Access notes for a responder"
                htmlFor="p-access"
                hint="Door colour, stairs, pets, lockbox, language, hearing or mobility needs."
              >
                <textarea
                  id="p-access"
                  className="input input--area"
                  rows={3}
                  value={accessNote}
                  placeholder="e.g. Blue door on the alley side. Two steps. Dog in the back room. Spanish and English."
                  onChange={(e) => setProfileField('accessNote', e.target.value)}
                />
              </Field>
              <div className="grid grid--2" style={{ gap: 10 }}>
                <Field label="Out-of-area contact" htmlFor="c-out">
                  <input
                    id="c-out"
                    className="input"
                    value={contacts.outOfArea}
                    placeholder="Name and number"
                    onChange={(e) => updateContacts({ outOfArea: e.target.value })}
                  />
                </Field>
                <Field label="Pharmacy" htmlFor="c-pharmacy">
                  <input
                    id="c-pharmacy"
                    className="input"
                    value={contacts.pharmacy}
                    placeholder="Name and number"
                    onChange={(e) => updateContacts({ pharmacy: e.target.value })}
                  />
                </Field>
                <Field label="Vet" htmlFor="c-vet">
                  <input
                    id="c-vet"
                    className="input"
                    value={contacts.vet}
                    placeholder="Name and number"
                    onChange={(e) => updateContacts({ vet: e.target.value })}
                  />
                </Field>
                <Field label="Insurance" htmlFor="c-insurance">
                  <input
                    id="c-insurance"
                    className="input"
                    value={contacts.insurance}
                    placeholder="Policy or claim line"
                    onChange={(e) => updateContacts({ insurance: e.target.value })}
                  />
                </Field>
              </div>
            </div>
          </Panel>
        </div>

        <div className="stack">
          <Panel title="Current risk" icon={<ShieldAlert size={14} />} hint="UPDATES AS YOU EDIT">
            <div className="row row--between" style={{ alignItems: 'flex-end' }}>
              <div className="num" style={{ fontSize: 56 }}>
                {risk.score}
                <span style={{ fontSize: 15, color: 'var(--ink-3)', fontFamily: 'var(--font-text)' }}> /100</span>
              </div>
              <BandPill band={risk.band} />
            </div>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              {risk.factors.length} drivers · exposure {risk.exposure} · vulnerability {risk.vulnerability}
            </p>
            <div className="kv" style={{ marginTop: 8 }}>
              <span>People</span>
              <span>{people}</span>
            </div>
            <div className="kv">
              <span>Pets</span>
              <span>{household.pets}</span>
            </div>
            <div className="kv">
              <span>Generator</span>
              <span>{household.hasGenerator ? 'Yes · outside only' : 'No'}</span>
            </div>
            <Link to="/plan" className="btn btn--sm" style={{ marginTop: 10 }}>
              See what changes
              <ArrowLeft size={13} style={{ transform: 'rotate(180deg)' }} />
            </Link>
          </Panel>

          <Panel title="Emergency contacts" icon={<Phone size={14} />} hint="PRINTED IN THE BRIEF">
            <div className="stack" style={{ gap: 10 }}>
              <Field label="Utility outage line" htmlFor="c-utility">
                <input
                  id="c-utility"
                  className="input"
                  value={contacts.utility}
                  placeholder="e.g. 1-800-895-4999"
                  onChange={(e) => updateContacts({ utility: e.target.value })}
                />
              </Field>
              <Field label="Warming centre" htmlFor="c-warming">
                <input
                  id="c-warming"
                  className="input"
                  value={contacts.warmingCenter}
                  placeholder="Name and address"
                  onChange={(e) => updateContacts({ warmingCenter: e.target.value })}
                />
              </Field>
              <Field label="Nearest hospital" htmlFor="c-hospital">
                <input
                  id="c-hospital"
                  className="input"
                  value={contacts.hospital}
                  placeholder="Name and distance"
                  onChange={(e) => updateContacts({ hospital: e.target.value })}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Why it matters" hint="MODEL NOTES">
            <p className="small muted">
              Two houses on the same street can have very different nights. Age, medical power, mobility, the heat
              source and the building all move the risk score and the action list.
            </p>
            <p className="tiny dim" style={{ marginTop: 8 }}>
              The score is a planning aid. It does not replace a doctor, an official warning or a call to 911.
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
