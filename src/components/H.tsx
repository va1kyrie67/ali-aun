import { CSSProperties, Fragment } from 'react';
const R = 0.512, SW = 0.215, r = R - SW / 2;
const pt = (a: number) => `${(R + r * Math.cos((a * Math.PI) / 180)).toFixed(3)} ${(R - r * Math.sin((a * Math.PI) / 180)).toFixed(3)}`;
/** Condensed type with the drawn, perfectly round O C G that give the design its look. */
function Round({ c }: { c: string }) {
  const w = c === 'O' ? 1.024 : c === 'C' ? 0.93 : 1;
  return (
    <svg className="rd" viewBox={`0 0 ${w} 1.024`} style={{ width: `${w}cap` }} fill="none" stroke="currentColor" strokeWidth={SW}>
      {c === 'O' ? <circle cx={R} cy={R} r={r} /> : c === 'C' ? <path d={`M${pt(42)}A${r} ${r} 0 1 0 ${pt(-42)}`} /> : <path d={`M${pt(42)}A${r} ${r} 0 1 0 ${pt(-6)}L${R} ${pt(-6).split(' ')[1]}`} />}
    </svg>
  );
}
export function Glyphs({ t }: { t: string }) {
  let lime = false;
  return <>{t.split(/([{}])/).map((s, i) => {
    if (s === '{') { lime = true; return null; }
    if (s === '}') { lime = false; return null; }
    return s ? <span key={i} className={lime ? 'lime' : undefined}>{s.split(/([OCG])/).map((p, k) => (/^[OCG]$/.test(p) ? <Round key={k} c={p} /> : <Fragment key={k}>{p}</Fragment>))}</span> : null;
  })}</>;
}
export default function H({ lines, x = [], cap, as: Tag = 'h2', className = '', now }: { lines: string[]; x?: number[]; cap?: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; now?: boolean }) {
  return (
    <Tag className={`h ${className}`} data-reveal={now ? undefined : ''} style={cap ? ({ '--cap': cap } as CSSProperties) : undefined}>
      <span className="sr">{lines.join(' ').replace(/[{}]/g, '')}</span>
      {lines.map((l, i) => (
        <span key={i} aria-hidden className="ln" style={{ '--x': x[i] ?? 0, '--i': i } as CSSProperties}><span className="li"><Glyphs t={l} /></span></span>
      ))}
    </Tag>
  );
}
