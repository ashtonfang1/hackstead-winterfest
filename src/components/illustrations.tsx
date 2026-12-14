import { useId, type ReactNode } from 'react';
import type { NightPathId, NightScene } from '../data/night';

/* Custom inline art. It ships with the app, so it works offline and needs no
   image requests. The scenes share one palette and one line style. */

const C = {
  sky: '#07121c',
  sky2: '#0b1a26',
  wall: '#101d29',
  wall2: '#0a141d',
  roof: '#1a2b3a',
  line: '#496174',
  lineSoft: '#31475a',
  snow: '#d8e7f2',
  snow2: '#a8c0d2',
  amber: '#f5c451',
  warm: '#ffd27a',
  ice: '#7dd3fc',
  red: '#ff6b6b',
  green: '#5ad2a3',
  pine: '#10241f',
  floor: '#0e1a24',
};

const SNOW: [number, number, number][] = [
  [22, 28, 1.4], [58, 18, 1], [96, 36, 1.6], [138, 16, 1.1], [178, 30, 1.5],
  [214, 12, 1], [258, 28, 1.4], [300, 18, 1], [344, 34, 1.5], [390, 20, 1.1],
  [428, 36, 1.4], [458, 14, 1], [14, 72, 1.1], [72, 66, 1.4], [152, 58, 1],
  [232, 70, 1.2], [312, 58, 1], [412, 66, 1.3], [454, 58, 1], [520, 30, 1.2],
  [596, 18, 1], [674, 38, 1.4], [742, 16, 1.1], [816, 34, 1.3], [872, 20, 1],
];

function Flakes({ points = SNOW }: { points?: [number, number, number][] }) {
  return (
    <g fill={C.snow} opacity=".55" aria-hidden="true">
      {points.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

function Pine({ x, y, s = 1, dim = false }: { x: number | string; y: number | string; s?: number | string; dim?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={dim ? 0.45 : 0.85}>
      <rect x="-2" y="24" width="4" height="20" fill="#091118" />
      <path d="M0 0 L-15 24 L15 24 Z" fill={C.pine} />
      <path d="M0 13 L-21 42 L21 42 Z" fill={C.pine} />
      <path d="M-15 24 Q0 19 15 24" fill="none" stroke={C.snow} strokeWidth="2" opacity=".55" strokeLinecap="round" />
      <path d="M-21 42 Q0 36 21 42" fill="none" stroke={C.snow} strokeWidth="2" opacity=".4" strokeLinecap="round" />
    </g>
  );
}

function House({
  x,
  y,
  s = 1,
  warm = true,
  dark = false,
}: {
  x: number | string;
  y: number | string;
  s?: number | string;
  warm?: boolean;
  dark?: boolean;
}) {
  const wall = dark ? '#0a131c' : C.wall;
  const glass = warm ? C.warm : '#08131c';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="46" width="104" height="64" fill={wall} stroke={C.line} strokeWidth="1.2" />
      <path d="M-12 48 L52 2 L116 48 Z" fill={dark ? C.wall2 : C.roof} stroke={C.line} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M-12 48 Q52 39 116 48" fill="none" stroke={C.snow} strokeWidth="2.6" opacity=".7" strokeLinecap="round" />
      <rect x="76" y="12" width="8" height="28" fill={wall} stroke={C.line} strokeWidth="1" />
      <rect x="14" y="62" width="20" height="16" fill={glass} stroke={C.line} strokeWidth="1" />
      <rect x="70" y="62" width="20" height="16" fill={glass} stroke={C.line} strokeWidth="1" />
      <rect x="42" y="74" width="20" height="36" fill={warm ? C.amber : glass} stroke={C.line} strokeWidth="1" />
      <path d="M52 74 V110 M42 92 H62" stroke={warm ? '#6b4a1f' : C.line} strokeWidth=".7" opacity=".65" />
      <path d="M14 70 H34 M70 70 H90" stroke={C.line} strokeWidth=".6" opacity=".55" />
      {warm && (
        <>
          <circle cx="52" cy="88" r="25" fill={C.amber} opacity=".08" />
          <circle cx="52" cy="88" r="3" fill={C.warm} />
        </>
      )}
    </g>
  );
}

function Pole({ x, y, s = 1, broken = false }: { x: number | string; y: number | string; s?: number | string; broken?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="0" width="6" height="118" fill="#091119" stroke={C.line} strokeWidth="1" />
      <rect x="-20" y="16" width="40" height="4" fill="#091119" stroke={C.line} strokeWidth="1" />
      <path d="M-16 20 C-30 32 -40 45 -58 50" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
      <path d="M16 20 C40 30 60 40 80 44" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
      <path d="M-12 18 Q-2 40 6 60" fill="none" stroke={C.lineSoft} strokeWidth="1.1" />
      {broken && (
        <>
          <path d="M58 43 q12 13 7 25" fill="none" stroke={C.amber} strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="64" cy="70" r="2.2" fill={C.amber} />
        </>
      )}
    </g>
  );
}

export function WinterScene({ className = '' }: { className?: string }) {
  const raw = useId();
  const sky = `sky-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      className={`art ${className}`}
      viewBox="0 0 900 260"
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset=".62" stopColor={C.sky2} />
          <stop offset="1" stopColor="#0a1720" />
        </linearGradient>
      </defs>
      <rect width="900" height="260" fill={`url(#${sky})`} />

      <circle cx="812" cy="48" r="42" fill="#f8ecc4" opacity=".055" />
      <circle cx="812" cy="48" r="24" fill="#e9e5d3" opacity=".9" />
      <circle cx="804" cy="41" r="5" fill="#d6d2bf" opacity=".38" />
      <circle cx="820" cy="55" r="3" fill="#d6d2bf" opacity=".28" />

      <path d="M0 184 C84 176 142 185 214 180 C300 174 362 184 448 179 C550 173 630 183 724 176 C814 170 858 178 900 174 L900 260 L0 260 Z" fill="#0a1620" />
      <path d="M0 196 C86 188 148 197 230 191 C312 186 376 196 468 190 C562 184 640 193 736 188 C806 184 858 190 900 186 L900 260 L0 260 Z" fill={C.snow} opacity=".055" />

      <Pine x="44" y="118" s="1.45" dim />
      <Pine x="18" y="144" s="1" dim />
      <Pine x="866" y="116" s="1.1" dim />
      <path d="M0 213 C44 202 86 211 128 207 C166 204 180 208 202 213 L202 260 L0 260 Z" fill={C.snow} opacity=".12" />

      <House x="100" y="80" s="1.38" warm />
      <House x="390" y="150" s=".62" warm={false} dark />
      <House x="700" y="152" s=".55" warm={false} dark />
      <Pole x="650" y="60" s="1.08" broken />
      <path d="M645 78 Q520 96 250 92" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
      <path d="M666 82 Q742 104 780 112" fill="none" stroke={C.lineSoft} strokeWidth="1" opacity=".6" />

      <path d="M250 217 Q272 205 300 212" fill="none" stroke={C.snow} strokeWidth="1.4" opacity=".25" strokeLinecap="round" />
      <path d="M272 211 Q292 203 314 208" fill="none" stroke={C.snow} strokeWidth="1.2" opacity=".18" strokeLinecap="round" />

      <Flakes />
      <g fill={C.snow} opacity=".28">
        <path d="M470 236 h14 v3 h-14 z" transform="rotate(-8 477 237)" />
        <path d="M490 228 h12 v3 h-12 z" transform="rotate(4 496 229)" />
        <path d="M512 240 h13 v3 h-13 z" transform="rotate(-4 518 241)" />
      </g>
    </svg>
  );
}

/* --------------------------------------------------------------- path art */

function PathFrame({ children, tone = '#0b1620' }: { children: ReactNode; tone?: string }) {
  return (
    <>
      <rect width="180" height="112" fill={tone} />
      <path d="M0 95 C40 88 70 94 104 91 C132 89 154 94 180 90 L180 112 L0 112 Z" fill={C.snow} opacity=".07" />
      {children}
    </>
  );
}

function pathScene(id: NightPathId) {
  switch (id) {
    case 'fire':
      return (
        <PathFrame tone="#140b0d">
          <circle cx="74" cy="56" r="42" fill={C.red} opacity=".06" />
          <g transform="translate(18 22) scale(.82)">
            <House x="0" y="0" warm={false} dark />
          </g>
          <path d="M62 57 C68 48 77 52 81 40 C84 51 92 49 94 59 C88 70 79 74 72 68 C68 65 66 61 62 57 Z" fill={C.amber} opacity=".9" />
          <path d="M72 67 C75 59 81 59 84 51 C88 60 90 64 88 70 C84 75 77 74 72 67 Z" fill={C.red} opacity=".65" />
          <path d="M80 42 C86 34 94 36 98 29 C98 42 106 40 108 50 C103 57 95 58 90 53 C86 49 86 45 80 42 Z" fill={C.amber} opacity=".55" />
          <g fill="none" stroke={C.lineSoft} strokeWidth="1.5" opacity=".55" strokeLinecap="round">
            <path d="M84 38 C96 28 108 29 118 34" />
            <path d="M86 44 C100 37 112 39 124 44" />
          </g>
          <g transform="translate(143 22)">
            <circle r="8" fill="none" stroke={C.red} strokeWidth="1.4" opacity=".9" />
            <path d="M-14 -2 A14 14 0 0 1 -6 -11 M6 -11 A14 14 0 0 1 14 -2" fill="none" stroke={C.red} strokeWidth="1.4" opacity=".55" />
            <circle r="2.4" fill={C.red} />
          </g>
          <Flakes points={[[25, 16, 1.2], [120, 8, 1], [158, 44, 1.3], [110, 52, .9]]} />
        </PathFrame>
      );

    case 'medical':
      return (
        <PathFrame tone="#0d131a">
          <path d="M22 70 H158" stroke={C.lineSoft} strokeWidth="1" opacity=".4" />
          <path d="M20 67 H48 L54 58 L61 78 L68 67 H90 L98 47 L108 84 L118 67 H160" fill="none" stroke={C.ice} strokeWidth="1.4" opacity=".28" />
          <g transform="rotate(-4 90 58)">
            <rect x="55" y="8" width="70" height="96" rx="11" fill="#0d1924" stroke={C.line} strokeWidth="1.4" />
            <rect x="62" y="17" width="56" height="78" rx="5" fill="#102436" />
            <path d="M90 44 C82 35 70 42 72 53 C74 62 90 70 90 70 C90 70 106 62 108 53 C110 42 98 35 90 44 Z" fill={C.red} opacity=".78" />
            <path d="M68 68 H80 L84 60 L88 76 L93 66 H112" fill="none" stroke={C.amber} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="90" cy="88" r="2" fill={C.ice} opacity=".7" />
          </g>
          <path d="M142 24 C151 17 162 20 166 29" fill="none" stroke={C.red} strokeWidth="1.3" opacity=".45" strokeLinecap="round" />
          <path d="M146 31 C153 26 160 28 163 34" fill="none" stroke={C.red} strokeWidth="1.2" opacity=".3" strokeLinecap="round" />
          <Flakes points={[[24, 22, 1.2], [150, 76, 1.1], [30, 88, .9]]} />
        </PathFrame>
      );

    case 'outage':
      return (
        <PathFrame tone="#0a1219">
          <circle cx="144" cy="22" r="13" fill="#e9e5d3" opacity=".7" />
          <g transform="translate(20 30) scale(.8)">
            <House x="0" y="0" warm={false} dark />
          </g>
          <Pole x="128" y="12" s=".72" broken />
          <path d="M123 25 Q100 40 84 43" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
          <path d="M46 104 C60 98 77 102 90 99" fill="none" stroke={C.snow} strokeWidth="1.3" opacity=".18" strokeLinecap="round" />
          <Flakes points={[[36, 18, 1.2], [100, 10, 1], [164, 50, 1.2], [78, 42, .8]]} />
        </PathFrame>
      );

    case 'cold':
      return (
        <PathFrame tone="#08131b">
          <rect x="34" y="10" width="82" height="86" rx="3" fill="#0a1721" stroke={C.line} strokeWidth="1.3" />
          <path d="M75 10 V96 M34 53 H116" stroke={C.lineSoft} strokeWidth="1" />
          <circle cx="91" cy="29" r="9" fill="#e9e5d3" opacity=".55" />
          <g fill="none" stroke={C.ice} strokeWidth="1.1" opacity=".42" strokeLinecap="round">
            <path d="M37 15 l10 10 M37 24 l5 5 M107 84 l-10 -10 M110 73 l-6 -6" />
            <path d="M22 32 q4 5 9 0 q5 -5 9 0" opacity=".6" />
          </g>
          <rect x="137" y="16" width="7" height="57" rx="3.5" fill="#dcebf5" opacity=".85" />
          <rect x="138" y="24" width="5" height="34" fill={C.ice} opacity=".65" />
          <circle cx="140.5" cy="76" r="10" fill="#dcebf5" opacity=".9" />
          <circle cx="140.5" cy="76" r="6" fill={C.ice} opacity=".65" />
          <path d="M137 82 H145" stroke={C.ice} strokeWidth="1" opacity=".6" />
          <path d="M18 98 q22 -10 42 0" fill="none" stroke={C.snow} strokeWidth="1.2" opacity=".18" />
          <Flakes points={[[22, 16, 1.1], [124, 48, 1], [162, 96, 1.2]]} />
        </PathFrame>
      );

    case 'unknown':
      return (
        <PathFrame tone="#0c1118">
          <circle cx="132" cy="25" r="25" fill={C.amber} opacity=".06" />
          <rect x="42" y="10" width="62" height="88" rx="2" fill="#0a141c" stroke={C.line} strokeWidth="1.2" />
          <path d="M64 96 L64 24 L104 16 L104 96 Z" fill="#101b25" stroke={C.line} strokeWidth="1.1" />
          <path d="M64 24 L104 16 L150 34 L150 96 L104 96 Z" fill={C.amber} opacity=".08" />
          <path d="M64 24 L104 16 L150 34 L150 96 L104 96 Z" fill="none" stroke={C.amber} strokeWidth="1" opacity=".32" />
          <g transform="translate(128 76) rotate(-18)">
            <rect x="-5" y="-4" width="10" height="22" rx="3" fill={C.ice} opacity=".9" />
            <path d="M-3 -4 L-3 -14 L5 -14 L5 -4" fill={C.ice} opacity=".55" />
          </g>
          <path d="M104 46 L104 96 M104 68 L150 68" stroke={C.lineSoft} strokeWidth=".8" opacity=".5" />
          <path d="M28 98 C42 90 56 94 68 91" fill="none" stroke={C.snow} strokeWidth="1.2" opacity=".15" />
          <Flakes points={[[24, 24, 1.1], [160, 14, 1.2], [30, 74, .9]]} />
        </PathFrame>
      );

    case 'leave':
      return (
        <PathFrame tone="#09131b">
          <circle cx="154" cy="20" r="11" fill="#e9e5d3" opacity=".55" />
          <path d="M0 100 C40 88 80 98 120 92 C148 88 164 92 180 88 L180 112 L0 112 Z" fill={C.snow} opacity=".09" />
          <g transform="translate(12 48)">
            <path d="M0 18 H52 L58 40 H-6 Z" fill="#14212c" stroke={C.line} strokeWidth="1.2" />
            <path d="M8 18 V6 H30 V18" fill="none" stroke={C.line} strokeWidth="1.2" />
            <path d="M12 26 H36" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="14" cy="42" r="3" fill="#071018" />
            <circle cx="38" cy="42" r="3" fill="#071018" />
          </g>
          <g transform="translate(88 46)">
            <path d="M0 28 H58 L64 42 H-6 Z" fill="#122232" stroke={C.line} strokeWidth="1.2" />
            <path d="M10 28 L16 12 H38 L48 28 Z" fill="#172a3b" stroke={C.line} strokeWidth="1.1" />
            <path d="M18 25 L22 15 H33 L37 25 Z" fill={C.ice} opacity=".25" />
            <circle cx="12" cy="46" r="4" fill="#081019" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="50" cy="46" r="4" fill="#081019" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M64 35 L82 30 L82 40 Z" fill={C.amber} opacity=".4" />
          </g>
          <Flakes points={[[26, 24, 1.1], [72, 14, 1], [136, 10, .9], [166, 54, 1.1]]} />
        </PathFrame>
      );
  }
}

export function PathArt({ id, className = '' }: { id: NightPathId; className?: string }) {
  return (
    <svg
      className={`art path-art ${className}`}
      viewBox="0 0 180 112"
      preserveAspectRatio="xMidYMid slice"
      data-path={id}
      aria-hidden="true"
    >
      {pathScene(id)}
    </svg>
  );
}

/* --------------------------------------------------------------- step art */

export type StepScene = NightScene;


function StepFrame({ children, room = false }: { children: ReactNode; room?: boolean }) {
  return (
    <>
      <rect width="360" height="210" fill={room ? '#09131c' : C.sky} />
      <path d={room ? 'M0 166 H360' : 'M0 160 C56 150 104 160 154 154 C210 147 260 158 316 152 C336 150 348 152 360 149 L360 210 L0 210 Z'} fill={room ? C.floor : '#0a1720'} stroke={room ? C.lineSoft : 'none'} strokeWidth="1" />
      {!room && <path d="M0 174 C68 164 120 174 182 168 C240 162 302 170 360 163 L360 210 L0 210 Z" fill={C.snow} opacity=".06" />}
      {children}
    </>
  );
}

function stepScene(scene: StepScene) {
  switch (scene) {
    case 'outside':
      return (
        <StepFrame>
          <circle cx="314" cy="34" r="19" fill="#e9e5d3" opacity=".7" />
          <g transform="translate(24 36) scale(1.02)">
            <House x="0" y="0" warm />
          </g>
          <rect x="166" y="63" width="55" height="97" fill="#0a141d" stroke={C.line} strokeWidth="1.2" />
          <path d="M166 63 L209 49 L209 160 L166 160 Z" fill={C.amber} opacity=".13" />
          <path d="M221 63 L256 74 L256 160 L221 160 Z" fill="#101b25" stroke={C.line} strokeWidth="1.1" />
          <path d="M209 49 L256 74 L256 160 L209 160 Z" fill={C.amber} opacity=".06" />
          <path d="M209 49 L256 74 L256 160 L209 160 Z" fill="none" stroke={C.amber} strokeWidth="1" opacity=".25" />
          <path d="M236 160 L236 94" stroke={C.lineSoft} strokeWidth="1" opacity=".5" />
          <g fill={C.snow} opacity=".28">
            <ellipse cx="272" cy="174" rx="7" ry="3" transform="rotate(-12 272 174)" />
            <ellipse cx="292" cy="165" rx="7" ry="3" transform="rotate(-12 292 165)" />
            <ellipse cx="314" cy="176" rx="7" ry="3" transform="rotate(-12 314 176)" />
            <ellipse cx="334" cy="167" rx="7" ry="3" transform="rotate(-12 334 167)" />
          </g>
          <Pine x="306" y="111" s="1" dim />
          <Flakes points={[[40, 20, 1.2], [128, 12, 1], [286, 18, 1.1], [338, 70, 1]]} />
        </StepFrame>
      );

    case 'phone':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M22 126 C60 110 96 148 138 128 C174 112 204 146 242 126 C274 110 304 138 338 120" fill="none" stroke={C.ice} strokeWidth="1.4" opacity=".16" />
          <g transform="rotate(-3 180 105)">
            <rect x="124" y="12" width="112" height="174" rx="17" fill="#0b1721" stroke={C.line} strokeWidth="1.5" />
            <rect x="134" y="26" width="92" height="144" rx="7" fill="#102436" />
            <text x="180" y="105" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="38" fontWeight="700" fill={C.red} opacity=".85">911</text>
            <path d="M150 128 H166 L172 114 L180 142 L188 122 L196 128 H210" fill="none" stroke={C.amber} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="180" cy="154" r="3" fill={C.ice} opacity=".6" />
          </g>
          <g fill="none" stroke={C.red} strokeWidth="1.6" opacity=".38" strokeLinecap="round">
            <path d="M254 56 A42 42 0 0 1 266 95" />
            <path d="M270 44 A58 58 0 0 1 285 100" opacity=".5" />
          </g>
          <circle cx="70" cy="52" r="22" fill={C.amber} opacity=".035" />
          <Flakes points={[[42, 30, 1.1], [302, 36, 1.1], [74, 166, .9]]} />
        </StepFrame>
      );

    case 'fridge':
      return (
        <StepFrame room>
          <rect x="96" y="30" width="126" height="138" rx="6" fill="#0d1b26" stroke={C.line} strokeWidth="1.4" />
          <path d="M96 74 H222" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M110 47 H120 M110 86 H120" stroke={C.lineSoft} strokeWidth="1.4" />
          <rect x="222" y="30" width="52" height="138" rx="4" fill="#10212d" stroke={C.line} strokeWidth="1.2" transform="rotate(7 222 30)" />
          <g fill="none" stroke={C.ice} strokeWidth="1.2" opacity=".32" strokeLinecap="round">
            <path d="M238 86 C256 90 268 84 288 88" />
            <path d="M238 100 C256 104 268 98 288 102" />
            <path d="M238 114 C256 118 268 112 288 116" />
          </g>
          <g transform="translate(116 88)">
            <rect x="0" y="0" width="22" height="26" rx="2" fill="#152735" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M4 0 V-5 H18 V0" fill="none" stroke={C.lineSoft} strokeWidth="1" />
            <rect x="34" y="10" width="26" height="16" rx="3" fill="#1a303b" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="80" cy="19" r="9" fill="#1a303b" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M8 34 H100" stroke={C.lineSoft} strokeWidth="1" />
          </g>
          <g transform="translate(256 26)">
            <circle cx="0" cy="0" r="15" fill="#0c1823" stroke={C.amber} strokeWidth="1.2" opacity=".7" />
            <path d="M0 -7 V0 L6 4" fill="none" stroke={C.amber} strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <Flakes points={[[38, 42, 1.1], [316, 62, 1], [48, 138, .9]]} />
        </StepFrame>
      );

    case 'thermometer':
      return (
        <StepFrame room>
          <rect x="30" y="30" width="110" height="95" rx="2" fill="#0a1721" stroke={C.line} strokeWidth="1.3" />
          <circle cx="109" cy="55" r="13" fill="#e9e5d3" opacity=".55" />
          <path d="M85 30 V125 M30 78 H140" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M34 92 C56 82 74 100 100 88 C114 82 128 86 140 82" fill="none" stroke={C.snow} strokeWidth="2" opacity=".18" />
          <g transform="translate(200 22)">
            <rect x="0" y="0" width="16" height="108" rx="8" fill="#d9e8f2" opacity=".9" />
            <rect x="3" y="18" width="10" height="78" rx="5" fill={C.ice} opacity=".55" />
            <circle cx="8" cy="120" r="18" fill="#d9e8f2" opacity=".92" />
            <circle cx="8" cy="120" r="11" fill={C.ice} opacity=".6" />
            <path d="M-4 28 H20 M-4 46 H20 M-4 64 H20 M-4 82 H20" stroke="#7b96a8" strokeWidth="1" opacity=".6" />
          </g>
          <g transform="translate(246 118)">
            <path d="M0 0 C12 -18 48 -18 58 0 L66 36 H-8 Z" fill="#1a2b37" stroke={C.line} strokeWidth="1.1" />
            <path d="M10 8 C22 -2 40 -2 50 8" fill="none" stroke={C.snow} strokeWidth="2" opacity=".16" />
            <path d="M22 4 V32 M36 2 V32" stroke={C.lineSoft} strokeWidth=".8" opacity=".5" />
          </g>
          <circle cx="70" cy="140" r="26" fill={C.amber} opacity=".035" />
          <Flakes points={[[152, 40, 1], [294, 46, 1.1], [318, 142, .9]]} />
        </StepFrame>
      );

    case 'neighbor':
      return (
        <StepFrame>
          <circle cx="298" cy="30" r="15" fill="#e9e5d3" opacity=".55" />
          <g transform="translate(20 52) scale(.9)">
            <House x="0" y="0" warm />
          </g>
          <g transform="translate(206 62) scale(.8)">
            <House x="0" y="0" warm={false} dark />
          </g>
          <path d="M120 153 C158 140 186 146 218 140 C246 135 272 142 300 137" fill="none" stroke={C.snow} strokeWidth="2" strokeDasharray="3 7" opacity=".28" strokeLinecap="round" />
          <g fill={C.snow} opacity=".24">
            <ellipse cx="145" cy="162" rx="6" ry="3" transform="rotate(-14 145 162)" />
            <ellipse cx="164" cy="153" rx="6" ry="3" transform="rotate(-14 164 153)" />
            <ellipse cx="184" cy="160" rx="6" ry="3" transform="rotate(-14 184 160)" />
            <ellipse cx="205" cy="151" rx="6" ry="3" transform="rotate(-14 205 151)" />
          </g>
          <Pine x="172" y="92" s=".9" dim />
          <Flakes points={[[50, 24, 1.1], [244, 20, 1], [330, 84, 1.1]]} />
        </StepFrame>
      );

    case 'bag':
      return (
        <StepFrame room>
          <g transform="translate(86 74)">
            <path d="M0 30 H154 C168 30 176 40 176 52 V86 C176 98 166 106 152 106 H16 C4 106 -6 96 -6 84 V48 C-6 37 4 30 0 30 Z" fill="#142431" stroke={C.line} strokeWidth="1.4" />
            <path d="M34 30 C34 14 52 6 68 6 C84 6 100 14 100 30" fill="none" stroke={C.line} strokeWidth="1.2" />
            <path d="M0 52 H176" stroke={C.lineSoft} strokeWidth="1" opacity=".7" />
            <path d="M18 58 V100 M156 58 V100" stroke={C.amber} strokeWidth="2.4" opacity=".6" />
            <path d="M64 44 H112" stroke={C.amber} strokeWidth="1.6" opacity=".6" />
          </g>
          <g transform="translate(112 52)">
            <rect x="0" y="0" width="20" height="30" rx="3" fill="#d9e8f2" opacity=".85" />
            <rect x="4" y="-6" width="12" height="8" rx="2" fill={C.red} opacity=".75" />
            <path d="M8 10 V22 M14 10 V22" stroke={C.lineSoft} strokeWidth="1" />
            <rect x="40" y="8" width="22" height="16" rx="4" fill="#1c303d" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M62 15 C76 12 82 18 94 14" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
            <rect x="108" y="0" width="34" height="22" rx="4" fill="#1a2b37" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M112 6 H138 M112 12 H132" stroke={C.lineSoft} strokeWidth=".9" />
          </g>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <Flakes points={[[280, 44, 1.2], [314, 86, 1], [52, 34, .9]]} />
        </StepFrame>
      );

    case 'light':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M20 52 L108 78 L108 154 L20 128 Z" fill={C.amber} opacity=".055" />
          <g transform="translate(178 96)">
            <path d="M-30 42 H30 L22 54 H-22 Z" fill="#1a2a36" stroke={C.lineSoft} strokeWidth="1" />
            <rect x="-16" y="0" width="32" height="42" rx="5" fill="#152a35" stroke={C.amber} strokeWidth="1.2" opacity=".8" />
            <path d="M-8 6 H8 V32 H-8 Z" fill={C.amber} opacity=".7" />
            <path d="M0 0 V-14" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M-14 -14 H14" stroke={C.lineSoft} strokeWidth="1" />
          </g>
          <circle cx="178" cy="82" r="48" fill={C.amber} opacity=".06" />
          <path d="M232 60 C264 68 286 86 304 112" fill="none" stroke={C.amber} strokeWidth="1.2" opacity=".16" strokeLinecap="round" />
          <rect x="278" y="34" width="56" height="54" rx="2" fill="#0a1721" stroke={C.lineSoft} strokeWidth="1" opacity=".8" />
          <path d="M306 34 V88 M278 61 H334" stroke={C.lineSoft} strokeWidth=".8" opacity=".6" />
          <Flakes points={[[38, 30, 1], [262, 20, 1.1], [332, 116, .9]]} />
        </StepFrame>
      );

    case 'power':
      return (
        <StepFrame>
          <circle cx="308" cy="30" r="17" fill="#e9e5d3" opacity=".55" />
          <g transform="translate(20 54) scale(.78)">
            <House x="0" y="0" warm />
          </g>
          <g transform="translate(120 96)">
            <rect x="0" y="12" width="84" height="42" rx="4" fill="#162733" stroke={C.line} strokeWidth="1.3" />
            <path d="M10 12 V0 H30 V12 M54 12 V0 H74 V12" fill="none" stroke={C.line} strokeWidth="1.2" />
            <circle cx="18" cy="54" r="5" fill="#071018" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="66" cy="54" r="5" fill="#071018" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M84 28 C108 32 122 42 142 48" fill="none" stroke={C.lineSoft} strokeWidth="1.4" />
            <path d="M-12 26 H-32" stroke={C.red} strokeWidth="2" strokeLinecap="round" />
            <path d="M-8 34 H-24" stroke={C.lineSoft} strokeWidth="1.2" opacity=".5" />
          </g>
          <path d="M20 28 H84" stroke={C.amber} strokeWidth="1.4" opacity=".3" strokeDasharray="4 5" />
          <Pine x="284" y="104" s="1" dim />
          <Flakes points={[[46, 22, 1.1], [250, 18, 1], [336, 76, .9]]} />
        </StepFrame>
      );

    case 'pets':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <g transform="translate(96 98)">
            <path d="M0 32 C0 18 22 12 42 12 C62 12 70 20 70 32 L70 52 H0 Z" fill="#182a36" stroke={C.line} strokeWidth="1.2" />
            <circle cx="60" cy="14" r="14" fill="#182a36" stroke={C.line} strokeWidth="1.2" />
            <path d="M50 3 L48 -10 L58 0 M70 2 L74 -10 L78 2" fill="#182a36" stroke={C.line} strokeWidth="1.1" />
            <circle cx="66" cy="13" r="1.6" fill={C.amber} />
            <path d="M0 44 C-16 38 -22 46 -18 54" fill="none" stroke={C.line} strokeWidth="1.2" />
          </g>
          <g transform="translate(214 108)">
            <path d="M0 28 C4 14 16 8 28 10 C42 12 46 22 46 30 L46 44 H0 Z" fill="#1a2b37" stroke={C.line} strokeWidth="1.2" />
            <circle cx="38" cy="12" r="9" fill="#1a2b37" stroke={C.line} strokeWidth="1.1" />
            <path d="M32 5 L28 -4 L36 1 M43 4 L48 -4 L48 3" fill="#1a2b37" stroke={C.line} strokeWidth="1" />
            <path d="M-2 30 C-12 24 -16 32 -12 38" fill="none" stroke={C.line} strokeWidth="1.1" />
          </g>
          <g transform="translate(268 144)">
            <ellipse cx="0" cy="0" rx="16" ry="5" fill="#0a141d" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M-8 -8 Q0 -14 8 -8 L6 0 H-6 Z" fill="#1a2b37" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="-8" cy="-10" r="1.5" fill={C.amber} opacity=".7" />
            <circle cx="8" cy="-10" r="1.5" fill={C.amber} opacity=".7" />
          </g>
          <circle cx="180" cy="152" r="30" fill={C.amber} opacity=".035" />
          <Flakes points={[[42, 34, 1], [308, 44, 1.1], [78, 74, .9]]} />
        </StepFrame>
      );

    case 'warm':
      return (
        <StepFrame>
          <circle cx="310" cy="30" r="16" fill="#e9e5d3" opacity=".55" />
          <g transform="translate(236 44) scale(.8)">
            <House x="0" y="0" warm />
          </g>
          <path d="M0 174 C54 160 92 170 140 164 C188 158 238 168 290 160 C320 156 344 160 360 155 L360 210 L0 210 Z" fill={C.snow} opacity=".08" />
          <g transform="translate(62 112)">
            <path d="M0 28 H86 L98 48 H-8 Z" fill="#122232" stroke={C.line} strokeWidth="1.3" />
            <path d="M16 28 L24 4 H58 L74 28 Z" fill="#172a3b" stroke={C.line} strokeWidth="1.2" />
            <path d="M28 24 L33 9 H52 L61 24 Z" fill={C.ice} opacity=".22" />
            <circle cx="16" cy="52" r="6" fill="#081019" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="76" cy="52" r="6" fill="#081019" stroke={C.lineSoft} strokeWidth="1" />
            <path d="M98 36 L130 28 L130 48 Z" fill={C.amber} opacity=".28" />
            <path d="M-8 42 H-28" stroke={C.red} strokeWidth="1.6" opacity=".5" />
          </g>
          <path d="M154 186 C176 178 198 184 220 178" fill="none" stroke={C.snow} strokeWidth="2" opacity=".16" strokeDasharray="4 6" />
          <Pine x="18" y="98" s="1" dim />
          <Flakes points={[[54, 24, 1.1], [208, 18, 1], [330, 90, .9]]} />
        </StepFrame>
      );

    case 'layers':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M74 34 H146" stroke={C.lineSoft} strokeWidth="2" />
          <path d="M110 34 V50" stroke={C.lineSoft} strokeWidth="1.5" />
          <path d="M76 52 C70 82 76 118 90 148 L130 148 C144 118 150 82 144 52 L126 44 H94 Z" fill="#1a2c39" stroke={C.line} strokeWidth="1.3" />
          <path d="M94 44 L110 58 L126 44" fill="none" stroke={C.line} strokeWidth="1.1" />
          <path d="M90 148 V160 M130 148 V160" stroke={C.lineSoft} strokeWidth="1.2" />
          <path d="M86 92 H134" stroke={C.lineSoft} strokeWidth="1" opacity=".6" />
          <g transform="translate(190 48)">
            <path d="M0 26 C0 10 12 2 24 2 C36 2 48 10 48 26 Z" fill="#1a2c39" stroke={C.line} strokeWidth="1.2" />
            <path d="M0 26 H48 L44 36 H4 Z" fill="#142431" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="24" cy="2" r="5" fill={C.amber} opacity=".4" />
          </g>
          <g transform="translate(252 92)">
            <path d="M0 20 C0 8 8 2 16 2 C24 2 30 8 30 20 C30 30 24 36 16 36 C8 36 0 30 0 20 Z" fill="#1a2c39" stroke={C.line} strokeWidth="1.1" />
            <path d="M0 18 L-10 6 M30 18 L40 6" stroke={C.line} strokeWidth="1.1" />
            <path d="M6 20 H24" stroke={C.amber} strokeWidth="1" opacity=".4" />
          </g>
          <g transform="translate(300 136)">
            <path d="M0 0 H20 L26 24 H-6 Z" fill="#142431" stroke={C.lineSoft} strokeWidth="1.1" />
            <path d="M2 6 H18 M2 12 H18" stroke={C.lineSoft} strokeWidth=".8" opacity=".7" />
          </g>
          <path d="M30 30 V70" stroke={C.lineSoft} strokeWidth="1" opacity=".5" />
          <Flakes points={[[54, 24, 1], [214, 20, 1.1], [338, 62, .9]]} />
        </StepFrame>
      );

    case 'water':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <rect x="82" y="28" width="132" height="98" rx="3" fill="#0d1a24" stroke={C.line} strokeWidth="1.2" />
          <path d="M98 28 V126 M190 28 V126" stroke={C.lineSoft} strokeWidth="1" opacity=".6" />
          <path d="M126 64 H170 V76 H126 Z" fill="#1a2d39" stroke={C.lineSoft} strokeWidth="1.1" />
          <path d="M146 76 V96" stroke={C.lineSoft} strokeWidth="3" />
          <path d="M136 96 H156" stroke={C.lineSoft} strokeWidth="3" />
          <path d="M146 102 C146 108 142 110 142 114 C142 118 146 120 146 120 C146 120 150 118 150 114 C150 110 146 108 146 102 Z" fill={C.ice} opacity=".65" />
          <g transform="translate(212 92)">
            <rect x="0" y="0" width="60" height="50" rx="3" fill="#142531" stroke={C.line} strokeWidth="1.1" />
            <path d="M0 32 C14 28 22 36 32 32 C42 28 50 32 60 28" fill="none" stroke={C.ice} strokeWidth="1.2" opacity=".35" />
            <path d="M12 50 V58 M48 50 V58" stroke={C.lineSoft} strokeWidth="1" />
          </g>
          <g transform="translate(252 34) rotate(20)">
            <path d="M0 0 H42 V10 H0 Z" fill="#1a2d39" stroke={C.lineSoft} strokeWidth="1" />
            <circle cx="0" cy="5" r="6" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
            <circle cx="42" cy="5" r="6" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
          </g>
          <circle cx="146" cy="114" r="22" fill={C.ice} opacity=".05" />
          <Flakes points={[[38, 34, 1.1], [292, 78, 1], [318, 30, .9]]} />
        </StepFrame>
      );

    case 'lock':
      return (
        <StepFrame room>
          <path d="M0 166 H360" stroke={C.lineSoft} strokeWidth="1" />
          <rect x="72" y="16" width="140" height="150" rx="3" fill="#0d1a24" stroke={C.line} strokeWidth="1.3" />
          <rect x="86" y="30" width="112" height="136" rx="2" fill="#101f2b" stroke={C.lineSoft} strokeWidth="1" />
          <circle cx="176" cy="92" r="5" fill={C.amber} opacity=".7" />
          <circle cx="176" cy="92" r="16" fill="none" stroke={C.amber} strokeWidth="1.2" opacity=".25" />
          <path d="M162 92 H190" stroke={C.amber} strokeWidth="1" opacity=".4" />
          <g transform="translate(238 100) rotate(-28)">
            <circle cx="0" cy="0" r="9" fill="none" stroke={C.lineSoft} strokeWidth="2" />
            <path d="M9 0 H38 M30 0 V9 M38 0 V7" fill="none" stroke={C.lineSoft} strokeWidth="2" strokeLinecap="round" />
          </g>
          <path d="M52 126 H72" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M212 126 H232" stroke={C.lineSoft} strokeWidth="1" />
          <Flakes points={[[34, 32, 1], [288, 44, 1.1], [318, 130, .9]]} />
        </StepFrame>
      );

    case 'house':
    default:
      return (
        <StepFrame>
          <circle cx="304" cy="34" r="18" fill="#e9e5d3" opacity=".62" />
          <Pine x="44" y="90" s="1.4" dim />
          <House x="94" y="48" s="1.22" warm />
          <Pole x="288" y="36" s="1" broken />
          <path d="M293 51 Q270 62 225 64" fill="none" stroke={C.lineSoft} strokeWidth="1.2" />
          <path d="M212 178 H296" stroke={C.snow} strokeWidth="2" opacity=".12" strokeDasharray="3 8" />
          <Flakes points={[[36, 26, 1.2], [152, 14, 1], [338, 88, .9], [250, 24, 1.1]]} />
        </StepFrame>
      );
  }
}

export function StepArt({ scene, className = '' }: { scene: StepScene; className?: string }) {
  return (
    <svg
      className={`art step-art ${className}`}
      viewBox="0 0 360 210"
      preserveAspectRatio="xMidYMid slice"
      data-scene={scene}
      aria-hidden="true"
    >
      {stepScene(scene)}
    </svg>
  );
}

/* --------------------------------------------------------------- module art */

export type ModuleScene = 'clock' | 'network' | 'brief' | 'pack' | 'power' | 'book' | 'temperature';

function moduleScene(scene: ModuleScene) {
  switch (scene) {
    case 'clock':
      return (
        <>
          <g transform="translate(22 18) scale(.5)"><House x="0" y="0" warm /></g>
          <circle cx="131" cy="38" r="23" fill="#0b1721" stroke={C.amber} strokeWidth="1.4" opacity=".8" />
          <path d="M131 23 V39 L142 45" fill="none" stroke={C.amber} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="131" cy="38" r="2" fill={C.amber} />
          <Flakes points={[[62, 12, 1], [160, 18, .9]]} />
        </>
      );
    case 'network':
      return (
        <>
          <g transform="translate(12 22) scale(.42)"><House x="0" y="0" warm /></g>
          <g transform="translate(72 30) scale(.36)"><House x="0" y="0" warm={false} dark /></g>
          <g transform="translate(126 18) scale(.44)"><House x="0" y="0" warm /></g>
          <path d="M52 52 C72 42 88 52 106 44 C120 38 132 42 138 40" fill="none" stroke={C.ice} strokeWidth="1.2" strokeDasharray="3 5" opacity=".6" />
          <circle cx="52" cy="52" r="2" fill={C.ice} />
          <circle cx="138" cy="40" r="2" fill={C.ice} />
        </>
      );
    case 'brief':
      return (
        <>
          <rect x="58" y="6" width="64" height="62" rx="2" fill="#d8e7f2" opacity=".9" />
          <path d="M70 18 H110 M70 28 H104 M70 38 H110 M70 48 H96 M70 58 H108" stroke="#40596b" strokeWidth="1" opacity=".65" />
          <g transform="translate(66 50) scale(.28)"><House x="0" y="0" warm={false} dark /></g>
          <path d="M122 18 L134 6 L146 18 L134 30 Z" fill={C.red} opacity=".75" />
          <Flakes points={[[30, 20, 1], [154, 56, 1.1]]} />
        </>
      );
    case 'pack':
      return (
        <>
          <path d="M76 22 C76 12 84 6 94 6 H112 C122 6 130 12 130 22 L136 60 H70 Z" fill="#142733" stroke={C.line} strokeWidth="1.3" />
          <path d="M76 24 C66 32 64 48 72 58" fill="none" stroke={C.line} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M130 24 C140 32 142 48 134 58" fill="none" stroke={C.line} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M96 6 C98 -1 108 -1 110 6" fill="none" stroke={C.lineSoft} strokeWidth="1.4" />
          <path d="M82 24 V60 H124 V24" fill="none" stroke={C.lineSoft} strokeWidth="1" />
          <path d="M82 20 C82 12 88 8 94 8 H112 C118 8 124 12 124 20" fill="none" stroke={C.amber} strokeWidth="1.2" opacity=".6" />
          <path d="M86 48 H120" stroke={C.lineSoft} strokeWidth="1" opacity=".7" />
          <rect x="88" y="52" width="30" height="8" rx="2" fill={C.ice} opacity=".14" />
          <path d="M94 34 V46 M88 40 H100" stroke={C.ice} strokeWidth="1.4" opacity=".7" />
          <circle cx="111" cy="58" r="2.5" fill={C.amber} opacity=".6" />
          <Flakes points={[[40, 20, 1.1], [150, 34, .9]]} />
        </>
      );
    case 'power':
      return (
        <>
          <g transform="translate(28 24) scale(.45)"><House x="0" y="0" warm={false} dark /></g>
          <Pole x="132" y="8" s=".45" broken />
          <path d="M38 20 L48 28 L42 32 L54 42" fill="none" stroke={C.amber} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <Flakes points={[[90, 10, 1], [162, 38, .9]]} />
        </>
      );
    case 'temperature':
      return (
        <>
          <g transform="translate(12 22) scale(.4)"><House x="0" y="0" warm={false} dark /></g>
          <rect x="120" y="4" width="12" height="42" rx="6" fill="#d9e8f2" opacity=".85" />
          <rect x="123" y="12" width="6" height="26" rx="3" fill={C.ice} opacity=".55" />
          <circle cx="126" cy="52" r="14" fill="#d9e8f2" opacity=".9" />
          <circle cx="126" cy="52" r="8" fill={C.ice} opacity=".55" />
          <path d="M114 18 H138 M114 30 H138 M114 42 H138" stroke="#7b96a8" strokeWidth=".8" opacity=".5" />
          <Flakes points={[[166, 14, 1], [50, 64, .9]]} />
        </>
      );
    case 'book':
      return (
        <>
          <path d="M30 46 C54 38 76 38 92 48 C108 38 130 38 154 46 L154 62 C128 56 110 56 92 64 C74 56 56 56 30 62 Z" fill="#d8e7f2" opacity=".88" />
          <path d="M92 48 V64" stroke="#40596b" strokeWidth="1" />
          <path d="M42 52 H82 M42 58 H76 M102 52 H142 M102 58 H134" stroke="#40596b" strokeWidth=".9" opacity=".55" />
          <path d="M92 34 V10 M82 20 H102 M84 13 L100 27 M100 13 L84 27" stroke={C.ice} strokeWidth="1.2" opacity=".55" strokeLinecap="round" />
          <Flakes points={[[28, 20, 1], [158, 30, .9]]} />
        </>
      );
  }
}

export function ModuleArt({ scene, className = '' }: { scene: ModuleScene; className?: string }) {
  return (
    <svg
      className={`art module-art-svg ${className}`}
      viewBox="0 0 360 90"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="360" height="90" fill="#08121b" />
      <circle cx="316" cy="19" r="9" fill="#e9e5d3" opacity=".18" />
      <Pine x="34" y="48" s=".72" dim />
      <Pine x="328" y="42" s=".55" dim />
      <path d="M0 74 C58 68 104 74 158 70 C216 66 270 72 360 66 L360 90 L0 90 Z" fill={C.snow} opacity=".07" />
      <g transform="translate(88 9)">{moduleScene(scene)}</g>
      <Flakes points={[[24, 16, 1], [104, 8, .9], [272, 14, 1.1], [342, 28, .8]]} />
    </svg>
  );
}
