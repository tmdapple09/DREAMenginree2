import { Eye } from 'lucide-react';

export function EyeBar({ dreamWindowCount }: { dreamWindowCount: number }) {
  return (
    <div
      style={{
        background: 'linear-gradient(90deg, rgba(200,152,26,0.12), rgba(42,138,184,0.10))',
        borderBottom: '1px solid rgba(200,152,26,0.25)',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <Eye style={{ width: 14, height: 14, color: '#c8981a', flexShrink: 0 }} />
      <span style={{ fontSize: 12, fontWeight: 600, color: '#8a6a10', letterSpacing: '0.02em' }}>
        Visitor preview — this is exactly how your profile appears to others
        {dreamWindowCount > 0 && ` · ${dreamWindowCount} Dream Window${dreamWindowCount === 1 ? '' : 's'} shared`}
      </span>
    </div>
  );
}
