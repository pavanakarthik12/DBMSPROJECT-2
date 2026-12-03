import { cn } from '@/lib/utils';
import { P, stroke } from './palette';

type ArtProps = { className?: string; title?: string };

function Svg({ viewBox, className, title, children }: ArtProps & { viewBox: string; children: React.ReactNode }) {
  return (
    <svg viewBox={viewBox} className={cn('h-auto w-full', className)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {children}
    </svg>
  );
}

/* ───────────────────────── shared pieces ───────────────────────── */

function Person({ x, y, shirt, pack = P.brand, flip = false, long = false }: { x: number; y: number; shirt: string; pack?: string; flip?: boolean; long?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <rect x="-14" y="-6" width="10" height="20" rx="3" fill={pack} {...stroke} />
      <rect x="-6" y="16" width="5" height="22" rx="2" fill={P.ink} />
      <rect x="2" y="16" width="5" height="22" rx="2" fill={P.ink} />
      <rect x="-9" y="-10" width="19" height="30" rx="6" fill={shirt} {...stroke} />
      <circle cx="0.5" cy="-20" r="9" fill={P.skin} {...stroke} />
      {long ? (
        <path d="M-9-21c0-8 5-12 10-12s10 4 10 12c-2-3-6-6-10-6s-8 3-10 6Zm-0 1v14m20-14v12" fill={P.ink} stroke={P.ink} strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M-8.5-21c0-7 4-11 9-11s9 4 9 11c-3-3-6-4-9-4s-6 1-9 4Z" fill={P.ink} />
      )}
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-4" y="-6" width="8" height="40" rx="2" fill={P.skinDeep} {...stroke} />
      <circle cx="0" cy="-26" r="26" fill={P.leaf} {...stroke} />
      <circle cx="-14" cy="-10" r="15" fill={P.leaf} {...stroke} />
      <circle cx="15" cy="-12" r="14" fill={P.leaf} {...stroke} />
      <path d="M-8-34c4-6 12-7 16-3" fill="none" stroke={P.leafPale} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 20h60a14 14 0 0 0-4-27 20 20 0 0 0-37-4A15 15 0 0 0 0 20Z"
      fill={P.white}
      {...stroke}
    />
  );
}

/* ───────────────────────── hero: hostel campus ───────────────────────── */

export function HostelScene({ className, title = 'Illustration of the VJIT hostel blocks, mess hall and students walking in' }: ArtProps) {
  const lit = new Set(['0-1', '1-3', '2-0', '3-2', '1-4', '4-1', '3-4', '0-3']);
  return (
    <Svg viewBox="0 0 560 420" className={className} title={title}>
      <rect x="1" y="1" width="558" height="418" rx="14" fill={P.paper2} />
      <circle cx="462" cy="82" r="34" fill={P.marigold} />
      <circle cx="462" cy="82" r="46" fill="none" stroke={P.marigold} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      <Cloud x={70} y={56} s={1.1} />
      <Cloud x={330} y={40} s={0.8} />

      {/* back block */}
      <rect x="54" y="160" width="150" height="172" fill={P.paper3} {...stroke} />
      <rect x="54" y="160" width="150" height="14" fill={P.ink} />
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 3 }).map((__, c) => (
          <rect key={`b${r}${c}`} x={72 + c * 42} y={186 + r * 34} width="24" height="20" rx="2" fill={(r + c) % 3 === 0 ? P.marigoldPale : P.inkPale} {...stroke} />
        )),
      )}

      {/* main block */}
      <rect x="168" y="96" width="256" height="236" fill={P.white} {...stroke} />
      <rect x="168" y="96" width="256" height="26" fill={P.brand} {...stroke} />
      <text x="296" y="114" textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="3" fill={P.white}>
        VJIT HOSTEL
      </text>
      <line x1="400" y1="96" x2="400" y2="56" {...stroke} />
      <path d="M400 57l24 8-24 8Z" fill={P.brand} {...stroke} />
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 5 }).map((__, c) =>
          r === 4 && c === 2 ? null : (
            <g key={`m${r}${c}`}>
              <rect x={186 + c * 46} y={136 + r * 38} width="28" height="24" rx="2" fill={lit.has(`${r}-${c}`) ? P.marigold : P.inkPale} {...stroke} />
              <line x1={200 + c * 46} y1={136 + r * 38} x2={200 + c * 46} y2={160 + r * 38} stroke={P.ink} strokeWidth="1.5" />
            </g>
          ),
        ),
      )}
      {/* entrance */}
      <path d="M272 332v-38a24 24 0 0 1 48 0v38" fill={P.ink} {...stroke} />
      <path d="M280 332v-36a16 16 0 0 1 32 0v36" fill={P.brandDeep} />
      <rect x="258" y="328" width="76" height="8" rx="2" fill={P.paper4} {...stroke} />

      {/* mess hall */}
      <path d="M420 230l52-34 52 34" fill={P.brand} {...stroke} />
      <rect x="428" y="228" width="88" height="104" fill={P.paper} {...stroke} />
      <rect x="444" y="250" width="56" height="10" rx="2" fill={P.ink} />
      <text x="472" y="258" textAnchor="middle" fontSize="7.5" fontWeight="800" letterSpacing="2" fill={P.white}>
        MESS
      </text>
      <rect x="444" y="272" width="22" height="20" rx="2" fill={P.marigold} {...stroke} />
      <rect x="478" y="272" width="22" height="20" rx="2" fill={P.marigoldPale} {...stroke} />
      <rect x="460" y="300" width="24" height="32" fill={P.ink} />
      <path d="M494 196c-4-8 4-10 0-18m10 18c-4-8 4-10 0-18" fill="none" stroke={P.inkSoft} strokeWidth="2" strokeLinecap="round" />

      {/* ground + path */}
      <path d="M1 332h558v74a13 13 0 0 1-13 13H14A13 13 0 0 1 1 406Z" fill={P.paper3} />
      <line x1="1" y1="332" x2="559" y2="332" {...stroke} />
      <path d="M268 336h56l60 83H208Z" fill={P.paper4} />
      <path d="M296 346v10m0 14v12m0 14v12" stroke={P.white} strokeWidth="3" strokeLinecap="round" />

      <Tree x={34} y={300} s={0.95} />
      <Tree x={530} y={304} s={0.85} />
      <rect x="110" y="352" width="70" height="8" rx="3" fill={P.skinDeep} {...stroke} />
      <path d="M118 360v12m54-12v12" {...stroke} />

      <Person x={262} y={376} shirt={P.white} />
      <Person x={340} y={386} shirt={P.marigold} pack={P.ink} flip long />
      <Person x={150} y={334} shirt={P.brandPale} pack={P.leaf} />
    </Svg>
  );
}

/* ───────────────────────── thali (food) ───────────────────────── */

export function ThaliArt({ className, title = 'A hostel thali with rice, dal, curry, curd and chapati' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 320" className={className} title={title}>
      <circle cx="160" cy="166" r="140" fill={P.paper3} />
      <circle cx="160" cy="160" r="138" fill={P.steel} {...stroke} />
      <circle cx="160" cy="160" r="116" fill="#E7EAF1" stroke={P.inkPale} strokeWidth="2" />
      {[
        { x: 92, y: 92, c: P.marigold, d: P.marigoldPale },
        { x: 160, y: 70, c: '#B4541F', d: '#D9824A' },
        { x: 228, y: 92, c: P.brand, d: P.brandPale },
        { x: 250, y: 162, c: P.white, d: P.paper3 },
      ].map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r="30" fill={P.white} {...stroke} />
          <circle cx={b.x} cy={b.y} r="22" fill={b.c} stroke={P.ink} strokeWidth="1.5" />
          <circle cx={b.x - 6} cy={b.y - 5} r="3.5" fill={b.d} />
          <circle cx={b.x + 7} cy={b.y + 4} r="2.5" fill={b.d} />
        </g>
      ))}
      {/* rice */}
      <path d="M88 196c-6-30 26-46 52-36 22-14 50 2 46 28 8 22-12 40-34 36-18 10-48 8-58-6-12-2-12-16-6-22Z" fill={P.white} {...stroke} />
      {[
        [110, 186],
        [128, 178],
        [146, 190],
        [160, 176],
        [120, 204],
        [140, 210],
        [166, 200],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y}l6 -2`} stroke={P.inkPale} strokeWidth="2" strokeLinecap="round" />
      ))}
      {/* chapati */}
      <circle cx="196" cy="232" r="34" fill={P.paper4} {...stroke} />
      <circle cx="214" cy="222" r="34" fill="#E8D9BC" {...stroke} />
      {[
        [204, 214],
        [222, 232],
        [228, 210],
        [208, 238],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill={P.skinDeep} opacity="0.6" />
      ))}
      {/* pickle + onion */}
      <path d="M96 236c6-8 20-6 22 4s-14 14-20 8-4-8-2-12Z" fill={P.brandDeep} {...stroke} />
      <circle cx="132" cy="252" r="9" fill={P.brandPale} {...stroke} />
      <circle cx="132" cy="252" r="4" fill="none" stroke={P.brand} strokeWidth="1.5" />
      {/* spoon */}
      <path d="M262 236l30 30" stroke={P.inkSoft} strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="256" cy="230" rx="10" ry="7" transform="rotate(45 256 230)" fill={P.steel} {...stroke} />
    </Svg>
  );
}

/* ───────────────────────── room interior ───────────────────────── */

export function RoomArt({ className, title = 'A hostel room with a bed, study table and window' }: ArtProps) {
  return (
    <Svg viewBox="0 0 400 300" className={className} title={title}>
      <rect x="1" y="1" width="398" height="298" rx="12" fill={P.paper2} />
      <path d="M1 226h398v60a13 13 0 0 1-13 13H14A13 13 0 0 1 1 286Z" fill={P.paper3} />
      <line x1="1" y1="226" x2="399" y2="226" {...stroke} />
      {/* window */}
      <rect x="40" y="44" width="108" height="92" rx="4" fill={P.marigoldPale} {...stroke} />
      <circle cx="118" cy="74" r="14" fill={P.marigold} />
      <path d="M40 120c22-14 40-14 60-4s32 6 48-6v26H40Z" fill={P.leafPale} />
      <line x1="94" y1="44" x2="94" y2="136" {...stroke} />
      <line x1="40" y1="90" x2="148" y2="90" {...stroke} />
      <rect x="32" y="136" width="124" height="8" rx="2" fill={P.white} {...stroke} />
      {/* clock */}
      <circle cx="222" cy="66" r="18" fill={P.white} {...stroke} />
      <path d="M222 56v10l7 5" {...stroke} fill="none" />
      {/* shelf */}
      <rect x="264" y="92" width="112" height="6" rx="2" fill={P.skinDeep} {...stroke} />
      {[
        [272, 60, P.brand],
        [286, 66, P.ink],
        [298, 56, P.marigold],
        [312, 64, P.leaf],
        [326, 70, P.brandPale],
      ].map(([x, h, c], i) => (
        <rect key={i} x={x as number} y={92 - (98 - (h as number))} width="12" height={98 - (h as number)} rx="1.5" fill={c as string} {...stroke} />
      ))}
      {/* desk */}
      <rect x="30" y="176" width="130" height="10" rx="2" fill={P.skinDeep} {...stroke} />
      <path d="M40 186v58m110-58v58" {...stroke} />
      <path d="M60 176l6-26h44l6 26Z" fill={P.ink} {...stroke} />
      <path d="M68 170l4-16h32l4 16Z" fill={P.inkPale} />
      <path d="M132 176v-30m0 0-10-10m10 10 10-12" {...stroke} fill="none" />
      <path d="M134 128l18 6-6 14-18-6Z" fill={P.marigold} {...stroke} />
      {/* bed */}
      <rect x="196" y="150" width="14" height="96" rx="3" fill={P.ink} />
      <rect x="196" y="186" width="182" height="34" rx="6" fill={P.white} {...stroke} />
      <path d="M248 186h130v34H248Z" fill={P.brand} {...stroke} />
      <path d="M262 186v34m22-34v34m22-34v34m22-34v34m22-34v34" stroke={P.brandDeep} strokeWidth="2" />
      <rect x="214" y="172" width="34" height="18" rx="7" fill={P.paper} {...stroke} />
      <path d="M210 220v26m162-26v26" {...stroke} />
      {/* rug + slippers */}
      <ellipse cx="290" cy="266" rx="70" ry="12" fill={P.inkPale} />
      <rect x="250" y="258" width="16" height="8" rx="4" fill={P.ink} />
      <rect x="270" y="260" width="16" height="8" rx="4" fill={P.ink} />
    </Svg>
  );
}

/* ───────────────────────── support / complaints ───────────────────────── */

export function HelpArt({ className, title = 'A clipboard checklist, a wrench and a chat bubble' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 260" className={className} title={title}>
      <ellipse cx="160" cy="236" rx="120" ry="14" fill={P.paper3} />
      <rect x="86" y="40" width="130" height="180" rx="8" fill={P.white} {...stroke} />
      <rect x="120" y="30" width="62" height="22" rx="5" fill={P.ink} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="104" y={78 + i * 34} width="16" height="16" rx="3" fill={i < 2 ? P.brand : P.white} {...stroke} />
          {i < 2 && <path d={`M108 ${86 + i * 34}l3 3 6-7`} fill="none" stroke={P.white} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
          <rect x="130" y={82 + i * 34} width={i % 2 ? 50 : 66} height="8" rx="4" fill={P.inkPale} />
        </g>
      ))}
      <path d="M210 190l50-50" stroke={P.ink} strokeWidth="12" strokeLinecap="round" />
      <path d="M210 190l50-50" stroke={P.inkSoft} strokeWidth="7" strokeLinecap="round" />
      <path d="M252 116a18 18 0 1 0 24 24l-10-4-6-6-2-10Z" fill={P.inkSoft} {...stroke} />
      <path d="M210 52h72a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10h-42l-16 14v-14h-14a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10Z" fill={P.marigold} {...stroke} />
      <circle cx="226" cy="79" r="4" fill={P.ink} />
      <circle cx="246" cy="79" r="4" fill={P.ink} />
      <circle cx="266" cy="79" r="4" fill={P.ink} />
      <circle cx="58" cy="106" r="18" fill={P.paper} {...stroke} />
      <circle cx="58" cy="106" r="7" fill={P.brand} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect key={a} x="54" y="80" width="8" height="8" rx="1" fill={P.ink} transform={`rotate(${a} 58 106)`} />
      ))}
    </Svg>
  );
}

/* ───────────────────────── gate + clock ───────────────────────── */

export function GateArt({ className, title = 'The hostel gate with a clock above it' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 240" className={className} title={title}>
      <ellipse cx="160" cy="220" rx="140" ry="12" fill={P.paper3} />
      <rect x="44" y="70" width="36" height="148" fill={P.paper3} {...stroke} />
      <rect x="240" y="70" width="36" height="148" fill={P.paper3} {...stroke} />
      <rect x="38" y="60" width="48" height="14" rx="2" fill={P.brand} {...stroke} />
      <rect x="234" y="60" width="48" height="14" rx="2" fill={P.brand} {...stroke} />
      <path d="M80 92c40-34 120-34 160 0" fill="none" {...stroke} strokeWidth="10" stroke={P.ink} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={92 + i * 17} y1="112" x2={92 + i * 17} y2="216" stroke={P.ink} strokeWidth="4" strokeLinecap="round" />
      ))}
      <line x1="84" y1="132" x2="236" y2="132" stroke={P.ink} strokeWidth="4" />
      <line x1="84" y1="196" x2="236" y2="196" stroke={P.ink} strokeWidth="4" />
      <line x1="160" y1="112" x2="160" y2="216" stroke={P.brand} strokeWidth="4" />
      <circle cx="160" cy="44" r="30" fill={P.white} {...stroke} />
      <circle cx="160" cy="44" r="24" fill="none" stroke={P.inkPale} strokeWidth="2" strokeDasharray="1 11.5" strokeLinecap="round" />
      <path d="M160 28v16l12 8" fill="none" stroke={P.brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="160" cy="44" r="3" fill={P.ink} />
    </Svg>
  );
}

/* ───────────────────────── safety ───────────────────────── */

export function ShieldArt({ className, title = 'A shield and a security camera' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 240" className={className} title={title}>
      <ellipse cx="160" cy="222" rx="110" ry="12" fill={P.paper3} />
      <path d="M150 30l70 24v54c0 48-32 82-70 100-38-18-70-52-70-100V54Z" fill={P.white} {...stroke} />
      <path d="M150 48l52 18v42c0 36-23 62-52 76Z" fill={P.ink} />
      <path d="M120 120l22 22 40-46" fill="none" stroke={P.brand} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="226" y="60" width="62" height="28" rx="6" fill={P.paper3} {...stroke} transform="rotate(14 257 74)" />
      <circle cx="279" cy="82" r="7" fill={P.ink} transform="rotate(14 257 74)" />
      <path d="M248 92l-10 22h-16" fill="none" {...stroke} />
      <circle cx="58" cy="164" r="22" fill={P.marigold} {...stroke} />
      <path d="M58 150v16m0 6v2" stroke={P.ink} strokeWidth="3.5" strokeLinecap="round" />
    </Svg>
  );
}

/* ───────────────────────── leave / travel ───────────────────────── */

export function TravelArt({ className, title = 'A suitcase and a bus ticket' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 240" className={className} title={title}>
      <ellipse cx="160" cy="222" rx="120" ry="12" fill={P.paper3} />
      <rect x="128" y="48" width="64" height="24" rx="8" fill="none" stroke={P.ink} strokeWidth="6" />
      <rect x="92" y="66" width="136" height="148" rx="12" fill={P.brand} {...stroke} />
      <path d="M128 66v148m64-148v148" stroke={P.brandDeep} strokeWidth="6" />
      <circle cx="160" cy="110" r="16" fill={P.marigold} {...stroke} />
      <rect x="104" y="160" width="40" height="22" rx="4" fill={P.white} {...stroke} transform="rotate(-10 124 171)" />
      <circle cx="112" cy="218" r="6" fill={P.ink} />
      <circle cx="208" cy="218" r="6" fill={P.ink} />
      <g transform="rotate(12 262 120)">
        <rect x="222" y="98" width="82" height="46" rx="5" fill={P.white} {...stroke} />
        <line x1="250" y1="98" x2="250" y2="144" stroke={P.ink} strokeWidth="2" strokeDasharray="4 4" />
        <rect x="258" y="110" width="36" height="6" rx="3" fill={P.inkPale} />
        <rect x="258" y="124" width="24" height="6" rx="3" fill={P.inkPale} />
        <circle cx="236" cy="121" r="7" fill={P.brand} />
      </g>
    </Svg>
  );
}

/* ───────────────────────── study / community ───────────────────────── */

export function StudyArt({ className, title = 'Two students studying together at a table' }: ArtProps) {
  return (
    <Svg viewBox="0 0 320 240" className={className} title={title}>
      <ellipse cx="160" cy="222" rx="130" ry="12" fill={P.paper3} />
      <Person x={104} y={150} shirt={P.marigold} pack={P.ink} />
      <Person x={218} y={150} shirt={P.brandPale} pack={P.leaf} flip long />
      <rect x="54" y="172" width="212" height="12" rx="3" fill={P.skinDeep} {...stroke} />
      <path d="M70 184v34m180-34v34" {...stroke} />
      <path d="M126 172l8-30h52l8 30Z" fill={P.ink} {...stroke} />
      <path d="M136 166l5-18h38l5 18Z" fill={P.inkPale} />
      <rect x="80" y="160" width="34" height="12" rx="2" fill={P.brand} {...stroke} />
      <rect x="206" y="162" width="30" height="10" rx="2" fill={P.white} {...stroke} />
      <path d="M244 58h40a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-24l-10 9v-9h-6a8 8 0 0 1-8-8V66a8 8 0 0 1 8-8Z" fill={P.white} {...stroke} />
      <path d="M254 76h28m-28 10h18" stroke={P.inkPale} strokeWidth="4" strokeLinecap="round" />
      <circle cx="70" cy="70" r="14" fill={P.marigold} />
      <path d="M70 46v-8m0 64v-8m24-24h8m-64 0h8m41-17 6-6m-45 45 6-6m33 0 6 6m-45-45 6 6" stroke={P.marigold} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}

/* ───────────────────────── empty states ───────────────────────── */

export type EmptyKind = 'inbox' | 'calendar' | 'receipt' | 'search' | 'bell' | 'bowl' | 'room' | 'tools' | 'notice' | 'lock';

export function EmptyArt({ kind = 'inbox', className }: { kind?: EmptyKind; className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={cn('h-24 w-32', className)} aria-hidden>
      <ellipse cx="80" cy="108" rx="58" ry="7" fill={P.paper3} />
      {kind === 'inbox' && (
        <g>
          <path d="M34 60l14-30h64l14 30v36H34Z" fill={P.white} {...stroke} />
          <path d="M34 60h28a18 18 0 0 0 36 0h28" fill="none" {...stroke} />
          <path d="M80 18v20m-8-8 8 8 8-8" fill="none" stroke={P.brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'calendar' && (
        <g>
          <rect x="40" y="28" width="80" height="70" rx="6" fill={P.white} {...stroke} />
          <rect x="40" y="28" width="80" height="18" rx="6" fill={P.brand} {...stroke} />
          <path d="M58 22v12m44-12v12" {...stroke} />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={50 + c * 16} y={54 + r * 13} width="9" height="7" rx="1.5" fill={r === 1 && c === 2 ? P.marigold : P.inkPale} />))}
        </g>
      )}
      {kind === 'receipt' && (
        <g>
          <path d="M50 20h60v80l-10-6-10 6-10-6-10 6-10-6-10 6Z" fill={P.white} {...stroke} />
          <path d="M62 40h36m-36 12h28m-28 12h36" stroke={P.inkPale} strokeWidth="4" strokeLinecap="round" />
          <circle cx="112" cy="76" r="16" fill={P.leaf} {...stroke} />
          <path d="M105 76l5 5 9-10" fill="none" stroke={P.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'search' && (
        <g>
          <circle cx="72" cy="56" r="26" fill={P.white} {...stroke} />
          <circle cx="72" cy="56" r="17" fill={P.paper2} />
          <path d="M92 76l20 20" stroke={P.ink} strokeWidth="8" strokeLinecap="round" />
          <path d="M92 76l20 20" stroke={P.brand} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'bell' && (
        <g>
          <path d="M80 22a26 26 0 0 0-26 26v22l-8 12h68l-8-12V48a26 26 0 0 0-26-26Z" fill={P.marigold} {...stroke} />
          <path d="M70 88a10 10 0 0 0 20 0" fill={P.white} {...stroke} />
          <path d="M116 30l8-6m-4 18h10" stroke={P.brand} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {kind === 'bowl' && (
        <g>
          <path d="M36 58h88a44 44 0 0 1-88 0Z" fill={P.white} {...stroke} />
          <path d="M44 58c6-12 20-16 36-16s30 4 36 16" fill={P.marigold} {...stroke} />
          <path d="M66 32c-4-8 4-10 0-18m14 18c-4-8 4-10 0-18m14 18c-4-8 4-10 0-18" fill="none" stroke={P.inkSoft} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'room' && (
        <g>
          <path d="M40 50 80 22l40 28v48H40Z" fill={P.white} {...stroke} />
          <rect x="70" y="66" width="20" height="32" fill={P.brand} {...stroke} />
          <rect x="50" y="56" width="14" height="12" rx="2" fill={P.marigold} {...stroke} />
          <rect x="96" y="56" width="14" height="12" rx="2" fill={P.inkPale} {...stroke} />
        </g>
      )}
      {kind === 'tools' && (
        <g>
          <path d="M50 92l50-50" stroke={P.ink} strokeWidth="10" strokeLinecap="round" />
          <path d="M94 28a16 16 0 1 0 22 22l-9-3-5-5-3-9Z" fill={P.inkSoft} {...stroke} />
          <path d="M110 92 66 48" stroke={P.brand} strokeWidth="8" strokeLinecap="round" />
          <rect x="52" y="30" width="22" height="14" rx="3" fill={P.marigold} {...stroke} transform="rotate(45 63 37)" />
        </g>
      )}
      {kind === 'notice' && (
        <g>
          <rect x="38" y="24" width="84" height="66" rx="4" fill={P.skinDeep} {...stroke} />
          <rect x="46" y="32" width="68" height="50" fill={P.paper} />
          <rect x="54" y="38" width="30" height="22" fill={P.white} {...stroke} transform="rotate(-6 69 49)" />
          <rect x="82" y="48" width="26" height="24" fill={P.marigoldPale} {...stroke} transform="rotate(5 95 60)" />
          <circle cx="68" cy="38" r="3.5" fill={P.brand} />
          <circle cx="96" cy="48" r="3.5" fill={P.brand} />
          <path d="M60 90v12m40-12v12" {...stroke} />
        </g>
      )}
      {kind === 'lock' && (
        <g>
          <path d="M62 50V38a18 18 0 0 1 36 0v12" fill="none" stroke={P.ink} strokeWidth="6" />
          <rect x="50" y="50" width="60" height="48" rx="8" fill={P.brand} {...stroke} />
          <circle cx="80" cy="70" r="6" fill={P.white} />
          <path d="M80 74v10" stroke={P.white} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
