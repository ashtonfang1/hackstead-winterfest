import type { RankedNeighbor } from '../lib/types';
import { metres, shortName } from '../lib/format';

export function RadialMap({
  ranked,
  selected,
  onSelect,
}: {
  ranked: RankedNeighbor[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const max = Math.max(200, ...ranked.map((n) => n.distanceM));
  const scale = 138 / max;
  const statusColor = (n: RankedNeighbor) =>
    n.status === 'help' ? '#ff5f5f' : n.status === 'safe' ? '#5ad2a3' : n.priority > 70 ? '#ff9a5c' : '#7dd3fc';

  return (
    <>
      <svg className="radial" viewBox="0 0 360 360" role="group" aria-label="Neighbours by distance and direction">
        {[0.34, 0.67, 1].map((r) => (
          <g key={r}>
            <circle cx="180" cy="180" r={150 * r} className="ring" />
            <text x="180" y={180 - 150 * r + 11} textAnchor="middle" className="compass">
              {metres(max * r)}
            </text>
          </g>
        ))}
        <line x1="24" y1="180" x2="336" y2="180" stroke="rgba(150,186,224,0.1)" />
        <line x1="180" y1="24" x2="180" y2="336" stroke="rgba(150,186,224,0.1)" />
        <text x="180" y="16" textAnchor="middle" className="compass">N</text>
        <text x="348" y="183" textAnchor="middle" className="compass">E</text>
        <text x="180" y="352" textAnchor="middle" className="compass">S</text>
        <text x="12" y="183" textAnchor="middle" className="compass">W</text>

        {ranked.map((n) => {
          const cx = 180 + n.x * scale;
          const cy = 180 + n.y * scale;
          const isSel = selected === n.id;
          return (
            <g
              key={n.id}
              className="nbr"
              onClick={() => onSelect(n.id)}
              role="button"
              tabIndex={0}
              aria-label={`${n.name}, ${metres(n.distanceM)} away, ${n.status === 'help' ? 'needs help' : n.status === 'safe' ? 'safe' : 'not checked'}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(n.id);
                }
              }}
            >
              {n.status === 'help' && <circle cx={cx} cy={cy} r="12" fill="rgba(255,95,95,0.18)" />}
              <circle
                cx={cx}
                cy={cy}
                r={isSel ? 9 : 6.5}
                fill={statusColor(n)}
                stroke={isSel ? '#e9f1fa' : 'rgba(6,10,16,0.9)'}
                strokeWidth="2"
              />
              <text
                x={cx + (n.x / (Math.hypot(n.x, n.y) || 1)) * 15}
                y={cy + (n.y / (Math.hypot(n.x, n.y) || 1)) * 15 + 3}
                textAnchor="middle"
              >
                {shortName(n.name)}
              </text>
            </g>
          );
        })}

        <circle cx="180" cy="180" r="10" fill="rgba(125,211,252,0.16)" stroke="#7dd3fc" strokeWidth="1" />
        <circle cx="180" cy="180" r="3" fill="#7dd3fc" />
        <text x="164" y="184" textAnchor="end" className="compass" fill="#7dd3fc">
          YOU
        </text>
      </svg>

      <div className="legend" style={{ justifyContent: 'center', marginTop: 6 }}>
        <span><i style={{ background: '#7dd3fc' }} />Normal</span>
        <span><i style={{ background: '#ff9a5c' }} />High priority</span>
        <span><i style={{ background: '#5ad2a3' }} />Safe</span>
        <span><i style={{ background: '#ff5f5f' }} />Needs help</span>
      </div>
    </>
  );
}
