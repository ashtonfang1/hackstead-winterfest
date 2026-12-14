import { ArrowRight, Copy, Download, FileText, Printer } from 'lucide-react';
import type { BriefInput } from '../lib/brief';
import { BAND_LABEL, fmtDayTime, fmtTime, temp as t } from '../lib/format';
import { Link } from '../lib/router';
import { PageHead, PageTabs } from '../components/ui';
import { briefTabs } from '../lib/tabs';

export function BriefView({
  brief,
  text,
  toast,
}: {
  brief: BriefInput;
  text: string;
  toast: (message: string) => void;
}) {
  const { assessment, household, risk, clock, ranked, contacts, place, unit, tz, now, accessNote, meetingPoint, log } =
    brief;
  const topActions = risk.actions.slice(0, 6);
  const topFactors = risk.factors.filter((f) => f.points > 0).slice(0, 5);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast('Brief copied as plain text');
    } catch {
      toast('Copy failed — select the page and copy by hand');
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `frostline-brief-${new Date(now).toISOString().slice(0, 16).replace(/[:T]/g, '')}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Brief downloaded');
  };

  return (
    <>
      <PageHead
        eyebrow="BRIEF · Hand-off"
        title="One page for a stranger"
        sub="A dispatcher, a crew or the neighbour who checks on you gets the same page: where you are, what the storm is doing, who is vulnerable, how long the house is safe, and who to call. Print it and put it on the fridge."
        actions={
          <>
            <Link to="/brief/card" className="btn btn--ghost">
              Fridge card
              <ArrowRight size={13} />
            </Link>
            <button type="button" className="btn btn--ghost" onClick={copy}>
              <Copy size={14} />
              Copy text
            </button>
            <button type="button" className="btn" onClick={download}>
              <Download size={14} />
              Download
            </button>
            <button type="button" className="btn btn--primary" onClick={() => window.print()}>
              <Printer size={14} />
              Print / PDF
            </button>
          </>
        }
      />

      <PageTabs items={briefTabs('/brief')} />

      <article className="brief" id="brief-paper">
        <header className="brief-head">
          <div>
            <div className="brief-mark">Frostline · Winter emergency brief</div>
            <h2 className="brief-title">{household.name || 'Household brief'}</h2>
            <p className="brief-address">
              {household.addressLine || 'No street address set. Add one in the household profile.'}
            </p>
            <p className="brief-place">
              {[place ? `${place.name}${place.admin ? `, ${place.admin}` : ''}` : 'No location set', household.phone]
                .filter(Boolean)
                .join(' · ')}
              {place ? ` · ${place.latitude.toFixed(3)}, ${place.longitude.toFixed(3)}` : ''}
            </p>
          </div>
          <div className="brief-meta">
            ISSUED {fmtDayTime(now, tz, now)}
            <br />
            {brief.feedLabel.toUpperCase()}
            <br />
            PEAK {fmtTime(assessment.peakT, tz)}
            <br />
            {brief.live ? 'OPEN-METEO DATA' : 'TRAINING DATA'}
          </div>
        </header>

        <div className="brief-cols">
          <section className="brief-section">
            <h4>Situation</h4>
            <div className="brief-score">
              <span className="big">{assessment.ssi}</span>
              <span>
                <span className="brief-badge">Severity {BAND_LABEL[assessment.band]}</span>
                <br />
                <span style={{ fontSize: 10.5, color: '#5b6470' }}>
                  {assessment.hazardousHours} hazardous hours in 48
                </span>
              </span>
            </div>
            <ul>
              <li>
                Wind chill low {t(assessment.maxWindChill, unit, true)} · air low {t(assessment.minTemp, unit, true)} ·
                gusts {assessment.maxGust} km/h.
              </li>
              <li>
                Snow {assessment.totalSnow} cm · freezing rain {assessment.iceMm} mm.
              </li>
              <li>Dominant hazard: {assessment.dominant.label}. Peak {fmtDayTime(assessment.peakT, tz, now)}.</li>
              <li>
                {assessment.hazards
                  .slice(1)
                  .map((h) => `${h.label} ${Math.round(h.score)}/100`)
                  .join(' · ')}
              </li>
            </ul>
          </section>

          <section className="brief-section">
            <h4>Household</h4>
            <ul>
              <li>
                {household.adults} {household.adults === 1 ? 'adult' : 'adults'}, {household.seniors} aged 65+,{' '}
                {household.children} under 5, {household.pets} {household.pets === 1 ? 'pet' : 'pets'}.
              </li>
              <li>
                {household.building}, {household.insulation} insulation, heat: {household.heat}.
              </li>
              <li>
                EMS response {household.emsMinutes} min · supplies {household.supplyDays}{' '}
                {household.supplyDays === 1 ? 'day' : 'days'} ·{' '}
                {household.hasCheckIn ? 'check-in partner named' : 'no check-in partner'}.
              </li>
              {household.medicalNotes && (
                <li>
                  <strong>Medical notes:</strong> {household.medicalNotes}
                </li>
              )}
              <li>
                Risk {risk.score}/100 ({BAND_LABEL[risk.band]}). Drivers:{' '}
                {topFactors.length ? topFactors.map((f) => f.label).join('; ') : 'none recorded'}.
              </li>
            </ul>
          </section>
        </div>

        <section className="brief-section">
          <h4>If the power fails</h4>
          <p>
            Safe-to-stay: <strong>{clock.stayHours === null ? 'beyond 72 h' : `${Math.round(clock.stayHours)} h`}</strong>{' '}
            before indoor air reaches the 12 °C planning line. Indoor at 24 h: {t(clock.temp24, unit, true)}. Pipes reach freezing:{' '}
            {clock.pipeHours === null ? 'beyond 72 h' : `${Math.round(clock.pipeHours)} h`}. Burst risk:{' '}
            {clock.burstHours === null ? 'beyond 72 h' : `${Math.round(clock.burstHours)} h`}. Model: {clock.tauHours} h
            time constant, pipe factor {clock.pipeFactor.toFixed(2)}, backup heat {clock.holdHours} h.
          </p>
        </section>

        <section className="brief-section">
          <h4>Action plan</h4>
          <ul>
            {topActions.map((action) => (
              <li key={action.id}>
                <strong>{action.title}.</strong> {action.detail}
              </li>
            ))}
          </ul>
        </section>

        <div className="brief-cols">
          <section className="brief-section">
            <h4>Check-in network</h4>
            {ranked.length === 0 ? (
              <p>No neighbours listed.</p>
            ) : (
              <ul>
                {ranked.slice(0, 7).map((n) => (
                  <li key={n.id}>
                    <strong>{n.name}</strong>
                    {n.phone ? ` · ${n.phone}` : ''} — {n.distanceM} m,{' '}
                    {n.status === 'help' ? 'NEEDS HELP' : n.status === 'safe' ? 'safe' : 'not checked'}
                    {n.medicalPower ? ', medical power' : ''}
                    {n.senior ? ', 65+' : ''}.
                    {n.note ? ` ${n.note}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="brief-section">
            <h4>Contacts</h4>
            <ul>
              <li>Emergency: 911 (US/Canada)</li>
              <li>Household phone: {household.phone || 'not set'}</li>
              <li>Utility outage: {contacts.utility || 'not set'}</li>
              <li>Warming centre: {contacts.warmingCenter || 'not set'}</li>
              <li>Nearest hospital: {contacts.hospital || 'not set'}</li>
              <li>Out-of-area check-in: {contacts.outOfArea || 'not set'}</li>
              <li>Pharmacy: {contacts.pharmacy || 'not set'}</li>
            </ul>
            <h4 style={{ marginTop: 14 }}>Access notes</h4>
            <p style={{ color: '#5b6470' }}>
              {accessNote || 'Door colour, stairs, pets, lockbox, languages spoken, anything a crew should know before they arrive.'}
            </p>
            <h4 style={{ marginTop: 12 }}>Meeting place</h4>
            <p style={{ color: '#5b6470' }}>{meetingPoint || 'Not set. Choose one place near home and one outside the neighbourhood.'}</p>
          </section>
        </div>

        {log.length > 0 && (
          <section className="brief-section brief-log">
            <h4>Recent log</h4>
            <ul>
              {log.slice(0, 6).map((entry) => (
                <li key={entry.id}>
                  <strong>{fmtDayTime(entry.t, tz, now)}</strong> — {entry.text}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="brief-sign">
          <div>Issued by (name)</div>
          <div>Time</div>
          <div>Received by</div>
        </div>

        <p className="brief-footnote">
          Frostline is a planning aid built for Hackstead: Winterfest. It does not replace an official weather warning,
          a utility notice or a call to 911. 911 is shown for the US and Canada; use your local emergency number
          elsewhere. The 12 °C line is a planning threshold, not an official limit. The model is an estimate based on
          the forecast at issue time.
        </p>
      </article>

      <div className="footer-note no-print">
        <span>
          <FileText size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          {text.length.toLocaleString()} characters of plain text ready to copy.
        </span>
        <span>Print sends only this page to paper.</span>
      </div>
    </>
  );
}
