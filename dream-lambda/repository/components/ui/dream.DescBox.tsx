export function DescBox({ label, desc }: { label: string; desc: string }) {
  return (
    <div style={{ flex: 1 }}>
      <div className="text-sm font-semibold" style={{ color: 'var(--de-heading)' }}>{label}</div>
      <div className="text-xs" style={{ color: 'var(--de-text-dim)' }}>{desc}</div>
    </div>
  );
}
