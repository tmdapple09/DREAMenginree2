export function RaisedKnob({ mixOn }: { mixOn: boolean }) {
  return (
    <div style={{
      position: 'absolute', top: 3, left: mixOn ? 21 : 3,
      width: 20, height: 20, borderRadius: '50%', background: '#fff',
      boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
      transition: 'left 0.2s',
    }} />
  );
}
