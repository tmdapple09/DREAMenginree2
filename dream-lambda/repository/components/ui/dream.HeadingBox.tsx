import { GAME_QUALITY_PILLARS } from '@/engins/gameengin/games/quality-plan';

export function HeadingBox() {
  return (
    <div className="flex flex-wrap gap-2" style={{ marginTop: 12 }}>
      {GAME_QUALITY_PILLARS.slice(0, 4).map((pillar) => (
        <span key={pillar.id} style={{ fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.56)', color: 'var(--de-accent)', border: '1px solid rgba(42,138,184,0.18)' }}>
          {pillar.title}
        </span>
      ))}
    </div>
  );
}
