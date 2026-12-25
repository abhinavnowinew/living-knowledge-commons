interface TopoProps {
  className?: string;
  variant?: 'hero' | 'soft';
}

function ringPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  phase: number,
  wobble = 0.08,
  steps = 56,
): string {
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const n = 1 + wobble * Math.sin(a * 3 + phase) + wobble * 0.45 * Math.sin(a * 5 - phase * 1.6);
    const x = cx + Math.cos(a) * rx * n;
    const y = cy + Math.sin(a) * ry * n;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const hillA = { cx: 360, cy: 360, phase: 0.4 };
const hillB = { cx: 940, cy: 220, phase: 1.8 };
const hillC = { cx: 1210, cy: 640, phase: 3.1 };

export function TopoBackdrop({ className = '', variant = 'hero' }: TopoProps) {
  const ringsA = Array.from({ length: 9 }, (_, i) => {
    const t = i + 1;
    return ringPoints(hillA.cx, hillA.cy, 42 + t * 46, 28 + t * 34, hillA.phase + i * 0.08, 0.085);
  });
  const ringsB = Array.from({ length: 8 }, (_, i) => {
    const t = i + 1;
    return ringPoints(hillB.cx, hillB.cy, 34 + t * 44, 26 + t * 34, hillB.phase + i * 0.07, 0.09);
  });
  const ringsC = Array.from({ length: 6 }, (_, i) => {
    const t = i + 1;
    return ringPoints(hillC.cx, hillC.cy, 30 + t * 42, 24 + t * 32, hillC.phase + i * 0.06, 0.07);
  });
  return (
    <div className={`topo ${variant === 'soft' ? 'topo-soft' : ''} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="topoFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1c57a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8fb573" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#topoFade)" strokeWidth="1">
          {ringsA.map((pts, i) => (
            <polygon key={`a${i}`} points={pts} opacity={0.9 - i * 0.07} />
          ))}
          {ringsB.map((pts, i) => (
            <polygon key={`b${i}`} points={pts} opacity={0.8 - i * 0.075} />
          ))}
          {ringsC.map((pts, i) => (
            <polygon key={`c${i}`} points={pts} opacity={0.65 - i * 0.08} />
          ))}
        </g>
      </svg>
    </div>
  );
}

/** Decorative field-atlas card used in the hero. Pins are plotted from the real coordinates. */
export function FieldConstellation() {
  const pins = [
    { id: 'zaderu', name: 'Chaparatipalem · Zaderu', code: 'FXJF+PC4', x: 86, y: 270, anchor: 'start', dx: 16, dy: -12 },
    { id: 'thungamadugula', name: 'Thungamadugula', code: 'G2M5+VC', x: 164, y: 101, anchor: 'start', dx: 16, dy: -10 },
    { id: 'kothapalem', name: 'Kothapalem', code: 'indicative', x: 300, y: 381, anchor: 'start', dx: 16, dy: -10 },
    { id: 'chinnayapalem', name: 'Chinnayapalem', code: 'F5V3+Q9', x: 420, y: 222, anchor: 'end', dx: -16, dy: -10 },
  ];
  const contours = [
    ringPoints(150, 150, 62, 40, 0.3, 0.1),
    ringPoints(150, 150, 112, 74, 0.7, 0.1),
    ringPoints(150, 150, 170, 110, 1.1, 0.09),
    ringPoints(150, 150, 236, 152, 1.4, 0.08),
    ringPoints(430, 360, 58, 42, 2.2, 0.1),
    ringPoints(430, 360, 112, 78, 2.6, 0.09),
    ringPoints(430, 360, 180, 118, 3.0, 0.08),
    ringPoints(300, 270, 210, 150, 4.2, 0.06),
  ];
  return (
    <div className="field-card">
      <div className="field-card-head">
        <span>Field atlas · 2026</span>
        <span>17.44–17.53° N</span>
      </div>
      <div className="field-card-map">
        <svg viewBox="0 0 520 480" role="img" aria-label="Stylised atlas card showing the relative positions of the four village pins">
          <defs>
            <pattern id="fieldGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(241,232,211,0.10)" strokeWidth="1" />
            </pattern>
            <linearGradient id="fieldFade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f1c57a" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#8fb573" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <rect width="520" height="480" fill="url(#fieldGrid)" />
          <g fill="none" stroke="url(#fieldFade)" strokeWidth="1.1" strokeLinejoin="round">
            {contours.map((pts, i) => (
              <polygon key={i} points={pts} opacity={0.85 - (i % 4) * 0.12} />
            ))}
          </g>
          {/* stylised river / road */}
          <path
            d="M -10 340 C 80 320 118 372 190 356 S 302 284 360 310 S 456 392 540 330"
            fill="none"
            stroke="#6fa6b0"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M 118 70 C 150 150 132 212 190 282 S 270 360 312 408 S 390 432 444 330 S 436 250 464 188"
            fill="none"
            stroke="#e2a13d"
            strokeWidth="1.4"
            strokeDasharray="3 7"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* connecting line */}
          <polyline
            points="86,270 164,101 420,222 300,381 86,270"
            fill="none"
            stroke="rgba(245,240,230,0.25)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          {pins.map((p, i) => (
            <g key={p.id} className="field-pin" style={{ animationDelay: `${i * 0.6}s` }}>
              <circle cx={p.x} cy={p.y} r="19" fill="rgba(241,197,122,0.08)" className="field-pulse" style={{ transformOrigin: `${p.x}px ${p.y}px`, animationDelay: `${i * 0.8}s` }} />
              <circle cx={p.x} cy={p.y} r="5.5" fill="#f1c57a" stroke="#10251c" strokeWidth="2" />
              <text x={p.x + p.dx} y={p.y + p.dy} textAnchor={p.anchor as 'start' | 'end'} className="field-pin-name">
                {p.name}
              </text>
              <text x={p.x + p.dx} y={p.y + p.dy + 16} textAnchor={p.anchor as 'start' | 'end'} className="field-pin-code">
                {p.code}
              </text>
            </g>
          ))}
          <text x="20" y="462" className="field-svg-note">SATELLITE ZOOM BEGINS IN THE ATLAS ↓</text>
        </svg>
      </div>
      <div className="field-card-foot">
        <span>4 pins</span>
        <span>3 plus codes</span>
        <span>1 indicative centroid</span>
        <span>Eastern Ghats</span>
      </div>
    </div>
  );
}
