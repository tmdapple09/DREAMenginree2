export function ToggleBox({ label, desc }: { label: string; desc: string }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--de-heading)' }}>{label}</div>
      <div style={{ fontSize: 11, color: 'var(--de-text-dim)' }}>{desc}</div>
    </div>
  );
}
