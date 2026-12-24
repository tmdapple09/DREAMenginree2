import type { JSX } from 'react/jsx-runtime';

export function itemFor(): (value: string, index: number, array: string[]) => JSX.Element {
  return (tip, i: number) => (
    <li key={i} className="de-row" style={{ borderBottom: 'none', paddingBlock: 4 }}>
      <span style={{ color: 'var(--de-gold)', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{i + 1}.</span>
      <span style={{ fontSize: 13, color: 'var(--de-text)' }}>{tip}</span>
    </li>
  );
}
