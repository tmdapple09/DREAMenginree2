export function SoftRow() {
  return (
    <div style={{
      fontFamily: 'var(--font-cormorant, Georgia, serif)',
      fontStyle: 'italic', fontWeight: 500,
      fontSize: 40, letterSpacing: '-0.01em', lineHeight: 1,
      display: 'flex', alignItems: 'baseline', justifyContent: 'center',
    }}>
      <span className="sicc-gradient-text" style={{ fontSize: 'inherit' }}>dream</span>
      <span style={{ color: 'rgba(220,235,255,0.55)', fontWeight: 400 }}>engin</span>
    </div>
  );
}
