import type { JSX } from 'react/jsx-runtime';

export function detailCardFor(): (value: { title: string; detail: string; }, index: number, array: { title: string; detail: string; }[]) => JSX.Element {
  return (module) => (
    <div key={module.title} style={{ borderRadius: 14, padding: '12px 14px', background: 'rgba(15,23,42,0.72)', border: '1px solid rgba(125,211,252,0.14)' }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: '#f8fbff', marginBottom: 4 }}>{module.title}</div>
      <div style={{ fontSize: 11, lineHeight: 1.55, color: 'rgba(226,232,240,0.72)' }}>{module.detail}</div>
    </div>
  );
}
