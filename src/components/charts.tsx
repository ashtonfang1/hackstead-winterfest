import { useMemo, useState } from 'react';
import type { ClockSample, HourPoint } from '../lib/types';
import { hourHazards } from '../lib/assess';
import { clamp, dayKey, fmtDay, fmtTime, temp as fmtTemp, tempUnit } from '../lib/format';
import { useMeasure } from '../lib/useMeasure';
import type { Unit } from '../lib/settings';

const C = {
  ice: '#7dd3fc',
  iceSoft: 'rgba(125,211,252,0.16)',
  amber: '#f5c451',
  orange: '#ff9a5c',
  red: '#ff5f5f',
  green: '#5ad2a3',
  ink3: '#6c8299',
  grid: 'rgba(150,186,224,0.10)',
  panel: 'rgba(9,15,24,0.97)',
};

function smoothPath(points: [number, number][]) {
  if (points.length === 0) return '';
  if (points.length < 3) return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    d += ` Q${x0},${y0} ${(x0 + x1) / 2},${(y0 + y1) / 2}`;
  }
  const last = points[points.length - 1];
  d += ` L${last[0]},${last[1]}`;
  return d;
}

function hazardColor(score: number) {
  if (score >= 60) return C.red;
  if (score >= 42) return C.orange;
  if (score >= 26) return C.amber;
  return 'rgba(150,186,224,0.28)';
}

export function StormChart({
  hours,
  now,
  tz,
  unit,
  hoursLimit = 48,
}: {
  hours: HourPoint[];
  now: number;
  tz: string;
  unit: Unit;
  hoursLimit?: number;
}) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const data = useMemo(() => hours.slice(0, hoursLimit), [hours, hoursLimit]);
  const w = Math.max(width, 320);
  const h = w < 620 ? 230 : 286;
  const pad = { l: w < 620 ? 30 : 40, r: 14, t: 24, b: 58 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;

  const temps = data.map((d) => d.feels);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const lo = Math.floor((minT - 2) / 5) * 5;
  const hi = Math.ceil((maxT + 2) / 5) * 5;
  const tickStep = hi - lo > 30 ? 10 : 5;

  const x = (i: number) => pad.l + (i / Math.max(data.length - 1, 1)) * plotW;
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;

  const line = data.map((d, i) => [x(i), y(d.feels)] as [number, number]);
  const area = `${smoothPath(line)} L${x(data.length - 1)},${pad.t + plotH} L${x(0)},${pad.t + plotH} Z`;

  const ticks: number[] = [];
  for (let v = lo; v <= hi + 0.001; v += tickStep) ticks.push(v);

  const peakIndex = data.reduce((best, d, i) => (hourHazards(d).score > hourHazards(data[best]).score ? i : best), 0);
  const strongest = Math.min(...temps);

  const hovered = hover !== null ? data[hover] : null;
  const tipLeft = hover !== null ? clamp(x(hover), 90, w - 90) : 0;
  const tipTop = hovered ? Math.max(y(hovered.feels) - 8, 8) : 0;

  return (
    <div className="chart-wrap" ref={ref}>
      <svg
        className="chart"
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={`Wind chill forecast for the next ${hoursLimit} hours. Lowest ${Math.round(strongest)} degrees.`}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const px = event.clientX - rect.left - pad.l;
          const index = Math.round((px / plotW) * (data.length - 1));
          setHover(clamp(index, 0, data.length - 1));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="chillFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.ice} stopOpacity="0.22" />
            <stop offset="70%" stopColor={C.ice} stopOpacity="0.03" />
            <stop offset="100%" stopColor={C.ice} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="chillLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a5e6ff" />
            <stop offset="100%" stopColor={C.ice} />
          </linearGradient>
        </defs>

        <text x={pad.l - 8} y={pad.t - 8} textAnchor="end" className="chart-axis" fill="#4c5f73">
          {tempUnit(unit)}
        </text>

        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.l} x2={w - pad.r} y1={y(tick)} y2={y(tick)} className="chart-grid" />
            <text x={pad.l - 8} y={y(tick) + 3} textAnchor="end" className="chart-axis">
              {fmtTemp(tick, unit)}
            </text>
          </g>
        ))}

        {lo <= 0 && hi >= 0 && (
          <line
            x1={pad.l}
            x2={w - pad.r}
            y1={y(0)}
            y2={y(0)}
            stroke="rgba(255,154,92,0.5)"
            strokeWidth="1"
            strokeDasharray="5 4"
          />
        )}

        <path d={area} fill="url(#chillFill)" />
        <path d={smoothPath(line)} fill="none" stroke="url(#chillLine)" strokeWidth="2" strokeLinejoin="round" />

        {data.map((d, i) => {
          const score = hourHazards(d).score;
          return (
            <rect
              key={d.t}
              x={x(i) - plotW / (data.length * 2) + 0.5}
              y={h - 48}
              width={Math.max(plotW / data.length - 1, 1)}
              height={4}
              fill={hazardColor(score)}
              rx={1}
            />
          );
        })}

        {data.map((d, i) => {
          if (d.snow < 0.15) return null;
          const barH = clamp(d.snow * 7, 2, 18);
          return (
            <rect
              key={`s${d.t}`}
              x={x(i) - plotW / (data.length * 2) + 0.5}
              y={h - 50 - barH}
              width={Math.max(plotW / data.length - 1, 1)}
              height={barH}
              fill="rgba(165,230,255,0.55)"
              rx={1}
            />
          );
        })}

        {peakIndex > 0 && (
          <g>
            <line
              x1={x(peakIndex)}
              x2={x(peakIndex)}
              y1={pad.t - 6}
              y2={pad.t + plotH + 10}
              stroke="rgba(255,154,92,0.55)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <text x={x(peakIndex) + 5} y={pad.t - 8} className="chart-axis" fill={C.orange}>
              PEAK
            </text>
          </g>
        )}

        {data.map((d, i) => {
          if (i % 6 !== 0) return null;
          const previous = i >= 6 ? data[i - 6] : null;
          const newDay = !previous || dayKey(previous.t, tz) !== dayKey(d.t, tz);
          return (
            <g key={`x${d.t}`}>
              <text x={x(i)} y={h - 30} textAnchor="middle" className="chart-axis">
                {fmtTime(d.t, tz).replace(':00', '')}
              </text>
              {newDay && (
                <text x={x(i)} y={h - 16} textAnchor="middle" className="chart-axis" fill="#8fa3bc">
                  {fmtDay(d.t, tz, now)}
                </text>
              )}
            </g>
          );
        })}

        {w >= 620 && (
          <text x={pad.l} y={h - 2} className="chart-axis" fill="#4c5f73">
            HAZARD RIBBON · WIND CHILL
          </text>
        )}

        {hover !== null && hovered && (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={pad.t}
              y2={pad.t + plotH + 12}
              stroke="rgba(230,242,255,0.4)"
              strokeWidth="1"
            />
            <circle cx={x(hover)} cy={y(hovered.feels)} r="4" fill={C.ice} stroke="#06121a" strokeWidth="2" />
          </g>
        )}
      </svg>

      {hovered && (
        <div className="chart-tip" style={{ left: tipLeft, top: tipTop }}>
          <div className="tip-time">
            {fmtDay(hovered.t, tz, now)} {fmtTime(hovered.t, tz)}
          </div>
          <div className="tip-row">
            <span className="dim">Wind chill</span>
            <span style={{ color: C.ice }}>{fmtTemp(hovered.feels, unit, true)}</span>
          </div>
          <div className="tip-row">
            <span className="dim">Air</span>
            <span>{fmtTemp(hovered.temp, unit, true)}</span>
          </div>
          <div className="tip-row">
            <span className="dim">Gusts</span>
            <span>{Math.round(hovered.gust)} km/h</span>
          </div>
          <div className="tip-row">
            <span className="dim">Snow</span>
            <span>{hovered.snow.toFixed(1)} cm/h</span>
          </div>
          <div className="tip-row">
            <span className="dim">Hazard</span>
            <span style={{ color: hazardColor(hourHazards(hovered).score) }}>
              {Math.round(hourHazards(hovered).score)}/100
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function TempCurve({
  samples,
  clock,
  unit,
  tz,
  now,
  holdHours,
}: {
  samples: ClockSample[];
  clock: { stayHours: number | null; pipeHours: number | null };
  unit: Unit;
  tz: string;
  now: number;
  holdHours: number;
}) {
  const { ref, width } = useMeasure<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const w = Math.max(width, 320);
  const h = w < 620 ? 250 : 320;
  const pad = { l: w < 620 ? 30 : 42, r: 16, t: 22, b: 38 };
  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;

  const data = samples.filter((_, i) => i % 4 === 0);
  const lo = Math.min(-10, Math.floor(Math.min(...data.map((d) => d.outdoor)) / 5) * 5 - 2);
  const hi = Math.max(24, Math.ceil(Math.max(...data.map((d) => d.indoor)) / 5) * 5 + 2);

  const x = (i: number) => pad.l + (i / Math.max(data.length - 1, 1)) * plotW;
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;

  const indoor = data.map((d, i) => [x(i), y(d.indoor)] as [number, number]);
  const outdoor = data.map((d, i) => [x(i), y(d.outdoor)] as [number, number]);
  const pipe = data.map((d, i) => [x(i), y(d.pipe)] as [number, number]);

  const ticks: number[] = [];
  for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) ticks.push(v);

  const hoursAt = (idx: number) => {
    const first = data[0].t;
    return Math.round((data[idx].t - first) / 3_600_000);
  };

  const marker = (hours: number | null) => {
    if (hours === null || hours > 72) return null;
    const idx = Math.round((hours * 60) / 60);
    if (idx < 0 || idx >= data.length) return null;
    return { x: x(idx), label: `${Math.round(hours)} h` };
  };

  const stay = marker(clock.stayHours);
  const pipeM = marker(clock.pipeHours);
  const holdX = holdHours > 0 ? x(Math.min(Math.round(holdHours), data.length - 1)) : null;

  const hovered = hover !== null ? data[hover] : null;
  const tipLeft = hover !== null ? clamp(x(hover), 90, w - 90) : 0;

  return (
    <div className="chart-wrap" ref={ref}>
      <svg
        className="chart"
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="Indoor, outdoor and pipe temperature over 72 hours without heat."
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const px = event.clientX - rect.left - pad.l;
          const index = Math.round((px / plotW) * (data.length - 1));
          setHover(clamp(index, 0, data.length - 1));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="indoorFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.ice} stopOpacity="0.16" />
            <stop offset="100%" stopColor={C.ice} stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect
          x={pad.l}
          y={y(12)}
          width={plotW}
          height={Math.max(0, pad.t + plotH - y(12))}
          fill="rgba(255,95,95,0.05)"
        />
        <line x1={pad.l} x2={w - pad.r} y1={y(12)} y2={y(12)} stroke="rgba(255,95,95,0.35)" strokeDasharray="4 4" />
        <text x={w - pad.r - 2} y={y(12) - 5} textAnchor="end" className="chart-axis" fill="rgba(255,120,120,0.8)">
          {fmtTemp(12, unit)} SAFE LIMIT
        </text>

        <text x={pad.l - 8} y={pad.t - 8} textAnchor="end" className="chart-axis" fill="#4c5f73">
          {tempUnit(unit)}
        </text>

        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.l} x2={w - pad.r} y1={y(tick)} y2={y(tick)} className="chart-grid" />
            <text x={pad.l - 8} y={y(tick) + 3} textAnchor="end" className="chart-axis">
              {fmtTemp(tick, unit)}
            </text>
          </g>
        ))}

        {holdX !== null && (
          <rect
            x={pad.l}
            y={pad.t}
            width={holdX - pad.l}
            height={plotH}
            fill="rgba(245,196,81,0.05)"
          />
        )}

        <path d={`${smoothPath(indoor)} L${x(data.length - 1)},${pad.t + plotH} L${pad.l},${pad.t + plotH} Z`} fill="url(#indoorFill)" />
        <path d={smoothPath(outdoor)} fill="none" stroke="rgba(150,186,224,0.55)" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d={smoothPath(pipe)} fill="none" stroke={C.amber} strokeWidth="1.5" strokeDasharray="2 3" opacity="0.9" />
        <path d={smoothPath(indoor)} fill="none" stroke={C.ice} strokeWidth="2.5" strokeLinejoin="round" />

        <line x1={pad.l} x2={w - pad.r} y1={y(0)} y2={y(0)} stroke="rgba(150,186,224,0.45)" strokeWidth="1" strokeDasharray="2 3" />

        {stay && (
          <g>
            <line x1={stay.x} x2={stay.x} y1={pad.t} y2={pad.t + plotH} stroke={C.red} strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={stay.x} cy={y(12)} r="3.5" fill={C.red} />
            <text x={stay.x + 6} y={pad.t + 12} className="chart-axis" fill={C.red}>
              LEAVE {stay.label}
            </text>
          </g>
        )}
        {pipeM && (
          <g>
            <circle cx={pipeM.x} cy={y(0)} r="3" fill={C.amber} />
            <text x={pipeM.x + 6} y={y(0) + 14} className="chart-axis" fill={C.amber}>
              PIPES {pipeM.label}
            </text>
          </g>
        )}

        {[6, 12, 24, 36, 48, 60].map((hours) =>
          hours < data.length ? (
            <text key={`x${hours}`} x={x(hours)} y={h - 14} textAnchor="middle" className="chart-axis">
              +{hours}h
            </text>
          ) : null,
        )}
        <text x={pad.l} y={h - 3} className="chart-axis" fill="#4c5f73">
          {fmtTime(now, tz)} START
        </text>

        {hover !== null && hovered && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + plotH} stroke="rgba(230,242,255,0.35)" />
            <circle cx={x(hover)} cy={y(hovered.indoor)} r="4" fill={C.ice} stroke="#06121a" strokeWidth="2" />
          </g>
        )}
      </svg>

      <div className="legend" style={{ marginTop: 10, paddingLeft: 4 }}>
        <span>
          <i style={{ background: C.ice }} />
          Indoor air
        </span>
        <span>
          <i style={{ background: 'rgba(150,186,224,0.55)' }} />
          Outdoor
        </span>
        <span>
          <i style={{ background: C.amber }} />
          Pipe cavity
        </span>
      </div>

      {hovered && (
        <div className="chart-tip" style={{ left: tipLeft, top: Math.max(y(hovered.indoor) - 10, 8) }}>
          <div className="tip-time">+{hoursAt(hover ?? 0)} h</div>
          <div className="tip-row">
            <span className="dim">Indoor</span>
            <span style={{ color: C.ice }}>{fmtTemp(hovered.indoor, unit, true)}</span>
          </div>
          <div className="tip-row">
            <span className="dim">Pipe zone</span>
            <span style={{ color: hovered.pipe <= 0 ? C.amber : undefined }}>{fmtTemp(hovered.pipe, unit, true)}</span>
          </div>
          <div className="tip-row">
            <span className="dim">Outdoor</span>
            <span>{fmtTemp(hovered.outdoor, unit, true)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
