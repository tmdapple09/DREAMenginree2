import type { JSX } from 'react/jsx-runtime';

export function cardFor(): (value: { title: string; tone: string; detail: string; }, index: number, array: { title: string; tone: string; detail: string; }[]) => JSX.Element {
  return (item) => (
    <div key={item.title} style={{ borderRadius: 14, padding: '12px 14px', background: 'rgba(255,255,255,0.44)', border: `1px solid ${item.tone}26` }}>
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: item.tone, marginBottom: 6 }}>
        {item.title}
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.65, color: 'var(--de-text-dim)' }}>{item.detail}</div>
    </div>
  );
}
