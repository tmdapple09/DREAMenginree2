import { SideCard } from '@/components/ui/dream.SideCard';

export function SparklesCard() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:w-[360px]">
      <div style={{ borderRadius: 18, padding: 14, background: 'rgba(255,255,255,0.62)', border: '1px solid rgba(42,138,184,0.16)' }}>
        <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: 'var(--de-accent)' }}>Side A</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: 'var(--de-heading)', marginTop: 8 }}>Game Library</div>
        <div style={{ fontSize: 12, color: 'var(--de-text-dim)', marginTop: 4 }}>Discovery, spotlight, and launch decisions with no fake scoreboards or toy clutter.</div>
      </div>
      <SideCard />
    </div>
  );
}
