/**
 * The drawings of the temple invitation, all made here as SVG: no photograph, no stock art. Warm
 * teak, brass, marigolds and lamp-light. Each piece is a plain component so the scene can place and
 * animate it with CSS (the swing of a bell, the flicker of a flame), and nothing here holds state.
 */

const TEAK = ['#3e1d0b', '#6b3618', '#82461f', '#5a2c12'] as const;

/** Shared gradients and filters, drawn once at the top of the scene. */
export function TempleDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="mdTeak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={TEAK[0]} />
          <stop offset="0.35" stopColor={TEAK[2]} />
          <stop offset="0.7" stopColor={TEAK[1]} />
          <stop offset="1" stopColor={TEAK[3]} />
        </linearGradient>
        <linearGradient id="mdBrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.3" stopColor="#e3b64c" />
          <stop offset="0.62" stopColor="#a8761d" />
          <stop offset="1" stopColor="#f0cf6e" />
        </linearGradient>
        <radialGradient id="mdStud" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff4c9" />
          <stop offset="0.45" stopColor="#d9a93d" />
          <stop offset="1" stopColor="#6e4a0d" />
        </radialGradient>
        <radialGradient id="mdFlame" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.35" stopColor="#ffd45c" />
          <stop offset="0.75" stopColor="#f08a1c" />
          <stop offset="1" stopColor="#d9471b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mdStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1dbb2" />
          <stop offset="1" stopColor="#d9b47c" />
        </linearGradient>
        <linearGradient id="mdChunri" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4252e" />
          <stop offset="1" stopColor="#9c1420" />
        </linearGradient>
        <linearGradient id="mdUparna" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe9b9" />
          <stop offset="1" stopColor="#e7c879" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A brass stud, the round nail heads that line a carved temple door. */
function Stud({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="url(#mdStud)" />;
}

/** A lotus, eight petals round a seed head, carved into the door. */
function Lotus({ x, y, r }: { x: number; y: number; r: number }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 4} fill="none" stroke="#d9a93d" strokeWidth="1.6" opacity="0.9" />
      {petals.map((angle) => (
        <path
          key={angle}
          d={`M0 0 C ${r * 0.35} ${-r * 0.35} ${r * 0.32} ${-r * 0.85} 0 ${-r} C ${-r * 0.32} ${-r * 0.85} ${-r * 0.35} ${-r * 0.35} 0 0 Z`}
          transform={`rotate(${angle})`}
          fill="url(#mdBrass)"
          stroke="#6e4a0d"
          strokeWidth="0.6"
        />
      ))}
      <circle r={r * 0.28} fill="#6e4a0d" />
      <circle r={r * 0.18} fill="url(#mdStud)" />
    </g>
  );
}

/**
 * One leaf of the carved door, 120 by 390. The right leaf is the same drawing mirrored by the stage,
 * so the words painted on them sit outside this drawing and never read backwards.
 */
export function DoorLeaf({ className }: { className?: string }) {
  const edgeStuds = Array.from({ length: 13 }, (_, i) => 20 + i * 29);
  return (
    <svg className={className} viewBox="0 0 120 390" preserveAspectRatio="none" aria-hidden focusable="false">
      <rect x="0" y="0" width="120" height="390" fill="url(#mdTeak)" />
      {/* the grain of the wood */}
      {[14, 31, 47, 66, 83, 101].map((x, i) => (
        <path
          key={x}
          d={`M${x} 0 C ${x + 3} 90 ${x - 3} 200 ${x + 2} 300 S ${x - 2} 360 ${x} 390`}
          stroke="#2a1206"
          strokeOpacity={0.16 + (i % 2) * 0.06}
          strokeWidth="1"
          fill="none"
        />
      ))}
      <rect x="5" y="5" width="110" height="380" fill="none" stroke="#2a1206" strokeWidth="3" />
      <rect x="9" y="9" width="102" height="372" fill="none" stroke="#c99a3c" strokeOpacity="0.55" strokeWidth="1" />

      {/* the arched top panel, with a carved creeper */}
      <path d="M20 112 V52 C20 34 40 22 60 18 C80 22 100 34 100 52 V112 Z" fill="#4a230d" stroke="#2a1206" strokeWidth="2" />
      <path d="M24 108 V54 C24 38 42 27 60 23 C78 27 96 38 96 54 V108 Z" fill="none" stroke="#c99a3c" strokeOpacity="0.7" />
      <path d="M44 46 C50 38 56 34 60 30 C64 34 70 38 76 46" fill="none" stroke="#d9a93d" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="44" cy="46" r="2.6" fill="#d9a93d" />
      <circle cx="76" cy="46" r="2.6" fill="#d9a93d" />
      <circle cx="60" cy="30" r="3.2" fill="#d9a93d" />
      <path d="M32 104 H88" stroke="#d9a93d" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 3" />

      {/* a brass band */}
      <rect x="12" y="124" width="96" height="14" rx="2" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.8" />
      {[24, 44, 64, 84, 98].map((x) => (
        <Stud key={x} x={x} y={131} r={2.2} />
      ))}

      {/* the lotus medallion */}
      <rect x="18" y="150" width="84" height="104" rx="4" fill="#4a230d" stroke="#2a1206" strokeWidth="2" />
      <Lotus x={60} y={202} r={24} />

      {/* the lower panel */}
      <rect x="18" y="266" width="84" height="104" rx="4" fill="#4a230d" stroke="#2a1206" strokeWidth="2" />
      <rect x="26" y="274" width="68" height="88" rx="3" fill="none" stroke="#c99a3c" strokeOpacity="0.6" />
      <Lotus x={60} y={318} r={14} />

      {/* studs down both edges */}
      {edgeStuds.map((y) => (
        <g key={y}>
          <Stud x={13} y={y} />
          <Stud x={107} y={y} />
        </g>
      ))}

      {/* the ring on the meeting edge */}
      <circle cx="108" cy="214" r="9" fill="none" stroke="url(#mdBrass)" strokeWidth="3" />
      <circle cx="108" cy="204" r="3.2" fill="url(#mdStud)" />
    </svg>
  );
}

/** The big temple bell, 100 by 150: crown, body, lip and clapper. Its swing is the scene's CSS. */
export function TempleBell({ className, clapperClass }: { className?: string; clapperClass?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 150" aria-hidden focusable="false">
      {/* the crown and its loop */}
      <circle cx="50" cy="10" r="7" fill="none" stroke="url(#mdBrass)" strokeWidth="4" />
      <path d="M38 26 C38 18 62 18 62 26 Z" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="1" />
      <rect x="46" y="15" width="8" height="10" rx="2" fill="url(#mdBrass)" />
      {/* the body */}
      <path
        d="M50 24 C30 24 24 40 23 62 C22 86 18 100 8 112 C6 116 8 120 14 120 H86 C92 120 94 116 92 112 C82 100 78 86 77 62 C76 40 70 24 50 24 Z"
        fill="url(#mdBrass)"
        stroke="#6e4a0d"
        strokeWidth="1.4"
      />
      {/* bands and a shine */}
      <path d="M26 58 C40 54 60 54 74 58" stroke="#8a5c12" strokeWidth="2" fill="none" />
      <path d="M22 80 C40 76 60 76 78 80" stroke="#8a5c12" strokeWidth="1.4" fill="none" />
      <path d="M12 110 C36 104 64 104 88 110" stroke="#fff1b8" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M34 36 C30 50 30 70 31 92" stroke="#fff6d2" strokeWidth="4" strokeLinecap="round" opacity="0.55" fill="none" />
      {/* a lotus mark */}
      <circle cx="50" cy="68" r="6" fill="none" stroke="#8a5c12" strokeWidth="1.4" />
      <circle cx="50" cy="68" r="2" fill="#8a5c12" />
      {/* the lip */}
      <ellipse cx="50" cy="120" rx="42" ry="5" fill="#8a5c12" />
      {/* the clapper, which swings a beat behind the bell */}
      <g className={clapperClass}>
        <line x1="50" y1="40" x2="50" y2="128" stroke="#6e4a0d" strokeWidth="2.5" />
        <circle cx="50" cy="132" r="7" fill="url(#mdStud)" stroke="#6e4a0d" />
      </g>
    </svg>
  );
}

/** A small bell, the kind strung along a temple door. */
export function SmallBell({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 30 46" aria-hidden focusable="false">
      <line x1="15" y1="0" x2="15" y2="10" stroke="#8a5c12" strokeWidth="1.6" />
      <path d="M15 9 C7 9 6 16 6 24 C6 30 4 33 2 36 H28 C26 33 24 30 24 24 C24 16 23 9 15 9 Z" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.8" />
      <ellipse cx="15" cy="36" rx="13" ry="2" fill="#8a5c12" />
      <circle cx="15" cy="40" r="3" fill="url(#mdStud)" />
      <path d="M10 14 C9 20 9 26 9 31" stroke="#fff6d2" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" fill="none" />
    </svg>
  );
}

/**
 * A toran: marigolds and mango leaves strung across a doorway, hung for anything auspicious. `count`
 * flowers between `width` units; the leaves hang between them. The sway is the scene's CSS.
 */
export function Toran({ className, count = 11 }: { className?: string; count?: number }) {
  const width = 400;
  const step = width / (count - 1);
  return (
    <svg className={className} viewBox={`0 0 ${width} 70`} preserveAspectRatio="none" aria-hidden focusable="false">
      <path d={`M0 6 Q ${width / 2} 26 ${width} 6`} stroke="#7a4a16" strokeWidth="2" fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const x = i * step;
        const sag = 6 + Math.sin((i / (count - 1)) * Math.PI) * 10;
        return (
          <g key={i}>
            {i < count - 1 ? (
              <path
                d={`M${x + step / 2} ${sag + 4} C ${x + step / 2 - 7} ${sag + 22} ${x + step / 2 - 3} ${sag + 40} ${x + step / 2} ${sag + 50} C ${x + step / 2 + 3} ${sag + 40} ${x + step / 2 + 7} ${sag + 22} ${x + step / 2} ${sag + 4} Z`}
                fill={i % 2 === 0 ? '#3f7d32' : '#5c9a3a'}
                stroke="#2c5a23"
                strokeWidth="0.8"
              />
            ) : null}
            <circle cx={x} cy={sag + 6} r="9" fill={i % 3 === 1 ? '#f6c445' : '#e8891c'} />
            <circle cx={x} cy={sag + 6} r="6" fill={i % 3 === 1 ? '#f2b630' : '#d9721a'} />
            <circle cx={x - 3} cy={sag + 3} r="2.2" fill="#ffd98a" opacity="0.8" />
          </g>
        );
      })}
    </svg>
  );
}

/** A diya on a short brass stand, 40 by 90. The flame is its own element so it can be lit by CSS. */
export function LampStand({ className, flameClass }: { className?: string; flameClass?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 90" aria-hidden focusable="false">
      <ellipse cx="20" cy="86" rx="14" ry="3.5" fill="#000" opacity="0.18" />
      <path d="M10 86 H30 L26 80 H14 Z" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.6" />
      <rect x="17.5" y="40" width="5" height="41" fill="url(#mdBrass)" />
      <circle cx="20" cy="56" r="4" fill="url(#mdStud)" />
      <path d="M6 36 C10 44 30 44 34 36 Z" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.6" />
      {/* the clay diya on top */}
      <path d="M8 34 C11 41 29 41 32 34 C27 36 13 36 8 34 Z" fill="#b5522a" stroke="#6e2a10" strokeWidth="0.6" />
      <path d="M29 34 C31 32 33 31 35 31" stroke="#b5522a" strokeWidth="2" strokeLinecap="round" />
      <g className={flameClass}>
        <ellipse cx="34" cy="22" rx="11" ry="12" fill="#ffcf5a" opacity="0.35" />
        <path d="M34 31 C29 26 30 19 34 11 C38 19 39 26 34 31 Z" fill="url(#mdFlame)" />
        <path d="M34 30 C32 27 32 23 34 19 C36 23 36 27 34 30 Z" fill="#fffbe6" />
      </g>
    </svg>
  );
}

/**
 * The mandap at the end of the aisle, 200 by 210: four pillars, a canopy hung with marigolds and a
 * kalash on top, and the sacred fire glowing at its heart.
 */
export function Mandap({ className, fireClass }: { className?: string; fireClass?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 210" aria-hidden focusable="false">
      {/* the platform */}
      <path d="M8 196 H192 L184 184 H16 Z" fill="url(#mdStone)" stroke="#b08850" strokeWidth="1" />
      <rect x="20" y="176" width="160" height="8" fill="#e6c28a" />
      {/* the canopy */}
      <path d="M6 70 L100 22 L194 70 Z" fill="#9c1420" stroke="#6e0e17" strokeWidth="1.4" />
      <path d="M18 70 L100 32 L182 70" fill="none" stroke="#f0cf6e" strokeWidth="2" />
      <rect x="10" y="70" width="180" height="12" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.8" />
      {/* the kalash on top */}
      <path d="M92 22 C86 22 86 12 92 10 H108 C114 12 114 22 108 22 Z" fill="url(#mdBrass)" />
      <path d="M94 10 C90 4 96 -2 100 2 C104 -2 110 4 106 10 Z" fill="#5c9a3a" />
      {/* marigold drapes across the front */}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${14 + i * 44} 84 Q ${36 + i * 44} 104 ${58 + i * 44} 84`}
          fill="none"
          stroke="#e8891c"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="0.1 7"
        />
      ))}
      {/* the pillars */}
      {[22, 66, 134, 178].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="82" width="10" height="96" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="0.6" />
          <rect x={x - 7} y="82" width="14" height="6" fill="#e3b64c" />
          <rect x={x - 7} y="170" width="14" height="6" fill="#e3b64c" />
          <path d={`M${x} 90 V170`} stroke="#e8891c" strokeWidth="3" strokeDasharray="0.1 6" strokeLinecap="round" />
        </g>
      ))}
      {/* the sacred fire */}
      <g className={fireClass}>
        <ellipse cx="100" cy="160" rx="38" ry="26" fill="#ffcf5a" opacity="0.35" />
        <path d="M86 176 H114 L110 168 H90 Z" fill="#8a5c12" />
        <path d="M100 168 C90 160 92 148 100 134 C108 148 110 160 100 168 Z" fill="url(#mdFlame)" />
        <path d="M92 168 C88 162 90 156 94 150 C97 158 97 163 92 168 Z" fill="#f6c445" />
        <path d="M108 168 C112 162 110 156 106 150 C103 158 103 163 108 168 Z" fill="#f6c445" />
      </g>
    </svg>
  );
}

/**
 * A kumkum footprint, the print a bride leaves as she steps into her new home. `left` mirrors it so
 * the prints walk left, right, left up the page.
 */
export function Footprint({ className, left }: { className?: string; left?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 34 70" aria-hidden focusable="false" style={left ? { transform: 'scaleX(-1)' } : undefined}>
      <path
        d="M18 68 C9 68 7 58 8 50 C9 42 6 36 6 28 C6 18 12 14 19 15 C27 16 30 24 29 32 C28 40 26 44 27 52 C28 62 25 68 18 68 Z"
        fill="#c8102e"
        opacity="0.88"
      />
      {/* the alta border, a little darker */}
      <path
        d="M18 68 C9 68 7 58 8 50 C9 42 6 36 6 28 C6 18 12 14 19 15 C27 16 30 24 29 32 C28 40 26 44 27 52 C28 62 25 68 18 68 Z"
        fill="none"
        stroke="#8e0b20"
        strokeWidth="1.2"
        opacity="0.6"
      />
      <ellipse cx="9" cy="8" rx="4.2" ry="5" fill="#c8102e" opacity="0.88" />
      <ellipse cx="16.5" cy="5.5" rx="3.4" ry="4.2" fill="#c8102e" opacity="0.85" />
      <ellipse cx="23" cy="6.5" rx="3" ry="3.6" fill="#c8102e" opacity="0.82" />
      <ellipse cx="28" cy="9.5" rx="2.6" ry="3.1" fill="#c8102e" opacity="0.8" />
      <ellipse cx="31.5" cy="14" rx="2.2" ry="2.6" fill="#c8102e" opacity="0.78" />
    </svg>
  );
}

/** A small diya, for an event the guest lights. `lit` shows the flame. */
export function SmallDiya({ className, lit }: { className?: string; lit: boolean }) {
  return (
    <svg className={className} viewBox="0 0 48 40" aria-hidden focusable="false">
      <path d="M4 22 C9 34 39 34 44 22 C36 25 12 25 4 22 Z" fill="#b5522a" stroke="#6e2a10" strokeWidth="1" />
      <path d="M8 23 C14 26 34 26 40 23" stroke="#f6c445" strokeWidth="1.4" fill="none" strokeDasharray="1 3" strokeLinecap="round" />
      <path d="M40 22 C43 20 45 19 47 19" stroke="#b5522a" strokeWidth="2.6" strokeLinecap="round" />
      <g style={{ opacity: lit ? 1 : 0, transition: 'opacity 0.35s ease' }}>
        <ellipse cx="45" cy="11" rx="9" ry="10" fill="#ffcf5a" opacity="0.4" />
        <path d="M45 19 C41 15 42 9 45 3 C48 9 49 15 45 19 Z" fill="url(#mdFlame)" />
        <path d="M45 18 C43.6 16 43.6 13 45 10 C46.4 13 46.4 16 45 18 Z" fill="#fffbe6" />
      </g>
      {!lit ? <path d="M45 18 C44 15 44 13 45 11" stroke="#5a3a2a" strokeWidth="1.2" fill="none" strokeLinecap="round" /> : null}
    </svg>
  );
}

/** A kalash: a brass pot with mango leaves and a coconut, set at the head of anything auspicious. */
export function Kalash({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 70" aria-hidden focusable="false">
      {[-38, -18, 0, 18, 38].map((angle) => (
        <path
          key={angle}
          d="M30 26 C24 18 26 6 30 0 C34 6 36 18 30 26 Z"
          transform={`rotate(${angle} 30 26)`}
          fill={angle % 36 === 0 ? '#3f7d32' : '#5c9a3a'}
        />
      ))}
      <ellipse cx="30" cy="20" rx="9" ry="10" fill="#8a5a2b" />
      <path d="M22 18 C26 14 34 14 38 18" stroke="#6b4320" strokeWidth="1.4" fill="none" />
      <path d="M14 30 C14 26 46 26 46 30 C52 40 52 56 40 64 H20 C8 56 8 40 14 30 Z" fill="url(#mdBrass)" stroke="#6e4a0d" strokeWidth="1" />
      <path d="M14 42 C24 46 36 46 46 42" stroke="#c8102e" strokeWidth="2" fill="none" />
      <circle cx="30" cy="51" r="4" fill="#c8102e" />
      <path d="M18 66 H42" stroke="#6e4a0d" strokeWidth="2" />
    </svg>
  );
}

/**
 * The courtyard floor in perspective, 400 by 800, running to the mandap: stone, a red runner with
 * gold edges, and rangoli dots down the middle that shrink into the distance.
 */
export function AisleFloor({ className }: { className?: string }) {
  const dots = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return { y: 790 - 330 * t ** 0.85, r: 7 - 5.4 * t, x: 200 };
  });
  return (
    <svg className={className} viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden focusable="false">
      <defs>
        <linearGradient id="mdFloor" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#caa06a" />
          <stop offset="0.55" stopColor="#e2c08b" />
          <stop offset="1" stopColor="#f3dcb0" />
        </linearGradient>
        <linearGradient id="mdRunner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8e1420" />
          <stop offset="1" stopColor="#c0392b" />
        </linearGradient>
      </defs>
      <path d="M-40 800 L168 452 H232 L440 800 Z" fill="url(#mdFloor)" />
      {/* the joints of the stone, converging */}
      {[-0.8, -0.45, 0.45, 0.8].map((k) => (
        <path key={k} d={`M${200 + k * 300} 800 L${200 + k * 34} 452`} stroke="#a77e48" strokeOpacity="0.35" strokeWidth="1.4" />
      ))}
      {[560, 630, 710].map((y) => (
        <path key={y} d={`M-40 ${y} H440`} stroke="#a77e48" strokeOpacity="0.22" strokeWidth="1" />
      ))}
      <path d="M118 800 L188 452 H212 L282 800 Z" fill="url(#mdRunner)" />
      <path d="M118 800 L188 452" stroke="#f0cf6e" strokeWidth="3" />
      <path d="M282 800 L212 452" stroke="#f0cf6e" strokeWidth="3" />
      {dots.map((d, i) => (
        <g key={i}>
          <circle cx={d.x} cy={d.y} r={d.r} fill="#f6c445" />
          <circle cx={d.x} cy={d.y} r={d.r * 0.45} fill="#fffaf0" />
        </g>
      ))}
    </svg>
  );
}

/** A rangoli at the threshold, drawn as seen from standing at the door: rings of petals in colour. */
export function Rangoli({ className }: { className?: string }) {
  const ring = (count: number, radius: number, length: number, color: string, offset = 0) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (360 / count) * i + offset;
      return (
        <path
          key={`${radius}-${i}`}
          d={`M0 ${-radius} C ${length * 0.4} ${-radius - length * 0.5} ${length * 0.4} ${-radius - length} 0 ${-radius - length * 1.2} C ${-length * 0.4} ${-radius - length} ${-length * 0.4} ${-radius - length * 0.5} 0 ${-radius} Z`}
          transform={`rotate(${angle})`}
          fill={color}
        />
      );
    });
  return (
    <svg className={className} viewBox="-100 -100 200 200" aria-hidden focusable="false">
      <circle r="96" fill="#fffaf0" opacity="0.45" />
      {ring(16, 62, 26, '#c8102e')}
      {ring(12, 40, 20, '#e8891c', 15)}
      {ring(8, 20, 16, '#f6c445')}
      <circle r="18" fill="#3f7d32" />
      <circle r="9" fill="#fffaf0" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={Math.cos((i / 24) * Math.PI * 2) * 92} cy={Math.sin((i / 24) * Math.PI * 2) * 92} r="3.4" fill="#fffaf0" />
      ))}
    </svg>
  );
}
