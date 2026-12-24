export function PickOverlay() {
  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.28)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      borderRadius: '50%',
    }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>EDIT</span>
    </div>
  );
}
