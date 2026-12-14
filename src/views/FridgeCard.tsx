import { ArrowLeft, Phone, Printer } from 'lucide-react';
import type { BriefInput } from '../lib/brief';
import { fmtDayTime, temp as t } from '../lib/format';
import { Link } from '../lib/router';
import { PageHead, PageTabs } from '../components/ui';
import { briefTabs } from '../lib/tabs';

export function FridgeCard({ brief, toast }: { brief: BriefInput; toast: (message: string) => void }) {
  const { household, place, contacts, clock, assessment, ranked, unit, tz, now } = brief;
  const people = ranked
    .filter((n) => n.status !== 'safe' && (n.senior || n.livesAlone || n.medicalPower))
    .slice(0, 4);
  const address =
    household.addressLine ||
    (place ? `${place.name}${place.admin ? `, ${place.admin}` : ''}` : 'Add a street address to this card');

  const print = () => {
    window.print();
    toast('Print the fridge card and put it on the fridge');
  };

  return (
    <>
      <PageHead
        eyebrow="BRIEF · Fridge card"
        title="The one page everyone can find"
        sub="Emergency numbers, the first six steps in an outage and the people to check, in large print. Print it and put it on the fridge."
        actions={
          <>
            <Link to="/brief" className="btn btn--ghost">
              <ArrowLeft size={14} />
              Hand-off brief
            </Link>
            <button type="button" className="btn btn--primary" onClick={print}>
              <Printer size={14} />
              Print the card
            </button>
          </>
        }
      />
      <PageTabs items={briefTabs('/brief/card')} />

      <article className="fridge-card" id="fridge-paper">
        <header className="fc-head">
          <div>
            <span className="fc-kicker">Frostline · Winter emergency card</span>
            <h2>{household.name || 'Our household'}</h2>
            <p>{address}</p>
            {household.phone && <p className="fc-phone">{household.phone}</p>}
          </div>
          <div className="fc-issued">
            <span>Issued</span>
            <strong>{fmtDayTime(now, tz, now)}</strong>
            <span>{brief.live ? 'Live forecast' : 'Training drill'}</span>
          </div>
        </header>

        <section className="fc-numbers">
          <div className="fc-number fc-number--danger">
            <span>Emergency</span>
            <strong>911</strong>
          </div>
          <div className="fc-number">
            <span>Utility outage</span>
            <strong>{contacts.utility || 'add number'}</strong>
          </div>
          <div className="fc-number">
            <span>Warming centre</span>
            <strong>{contacts.warmingCenter || 'add address'}</strong>
          </div>
          <div className="fc-number">
            <span>Check-in contact</span>
            <strong>{contacts.outOfArea || 'add name'}</strong>
          </div>
        </section>

        <div className="fc-cols">
          <section>
            <h3>If the power goes out</h3>
            <ol>
              <li>Report it to the utility. Note the time.</li>
              <li>Keep the fridge and freezer closed.</li>
              <li>Use flashlights, not candles.</li>
              <li>Generator outside, 6 m from every opening. Never inside.</li>
              <li>Close one warm room. Wear a hat and dry socks.</li>
              <li>Check on the neighbours below.</li>
            </ol>
          </section>

          <section>
            <h3>Safe at home</h3>
            <div className="fc-safe">
              <div>
                <span>Room stays above</span>
                <strong>{t(18, unit, true)}</strong>
              </div>
              <div>
                <span>Leave below</span>
                <strong>{t(12, unit, true)}</strong>
              </div>
              <div>
                <span>Fridge safe</span>
                <strong>4 h</strong>
              </div>
              <div>
                <span>Freezer full / half</span>
                <strong>48 / 24 h</strong>
              </div>
            </div>
            <p className="fc-note">
              If the room drops below 12 °C (our planning line), go to a warming centre or a neighbour with heat. Take
              medicine, charger and a blanket.
            </p>
          </section>
        </div>

        <section className="fc-people">
          <h3>People to check</h3>
          {people.length === 0 ? (
            <p className="fc-note">
              {ranked.length ? 'Everyone at risk is checked in. Keep this card for the next outage.' : 'Add the neighbours who need a check.'}
            </p>
          ) : (
            <div className="fc-people-grid">
              {people.map((n) => (
                <div key={n.id} className="fc-person">
                  <strong>{n.name}</strong>
                  <span>
                    {n.distanceM} m · {n.status === 'help' ? 'NEEDS HELP' : n.status === 'safe' ? 'safe' : 'not checked'}
                  </span>
                  {n.phone && <span>{n.phone}</span>}
                  <span>{n.reasons.join(' · ') || 'neighbour'}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="fc-cols">
          <section>
            <h3>Storm</h3>
            <p>
              Peak {fmtDayTime(assessment.peakT, tz, now)} · severity {assessment.ssi}/100 · wind chill low{' '}
              {t(assessment.maxWindChill, unit, true)} · snow {assessment.totalSnow} cm.
            </p>
            <p>
              Safe to stay without heat: {clock.stayHours === null ? 'beyond 72 h' : `${Math.round(clock.stayHours)} h`}.
              Pipes freeze in {clock.pipeHours === null ? 'over 72 h' : `${Math.round(clock.pipeHours)} h`}.
            </p>
          </section>
          <section>
            <h3>Access notes</h3>
            <p>{brief.accessNote || 'Door, stairs, pets, lockbox, language:'}</p>
            {household.medicalNotes && <p><strong>Medical:</strong> {household.medicalNotes}</p>}
            <div className="fc-lines">
              <span />
              <span />
            </div>
          </section>
        </div>

        <footer className="fc-foot">
          <span>
            <Phone size={12} /> In an emergency, call 911 (US/Canada). This card is a planning aid, not an official
            warning.
          </span>
          <span>Frostline · Hackstead: Winterfest</span>
        </footer>
      </article>

      <p className="tiny dim no-print" style={{ marginTop: 12 }}>
        Print settings: A4 or Letter, portrait, default margins. The card is designed for one page.
      </p>
    </>
  );
}
