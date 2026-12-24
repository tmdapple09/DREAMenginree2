export function SideCard() {
  return (
    <div style={{ borderRadius: 18, padding: 14, background: 'rgba(14,25,48,0.88)', border: '1px solid rgba(74,175,255,0.22)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}>
      <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: '#7dd3fc' }}>Side B</div>
      <div style={{ fontSize: 24, fontWeight: 900, color: '#f8fbff', marginTop: 8 }}>GameEngin</div>
      <div style={{ fontSize: 12, color: 'rgba(226,232,240,0.72)', marginTop: 4 }}>Runtime-owned control, fullscreen boot, quick resume, and modern HUD response.</div>
    </div>
  );
}
