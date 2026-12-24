import OpenDaydreamSideBButton from '@/components/daydream/dream.OpenDaydreamSideBButton';
import DaydreamShell from '@/components/daydream/dream.shell.DaydreamShell';
import AuthenticatedPageHeader from '@/components/ui/dream.AuthenticatedPageHeader';
import ContentEngin from '@/engins/engin.ContentEngin';
import { isDevBypassActive } from '@/engine/dev-bypass';
import { createServerClient } from '@/supabase/server/serverClient';
import { safeGetUser } from '@/supabase/client/safeGetUser';
import { PlusCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { WIDGETS } from '@/utils/shared';




export const metadata = { title: 'Create – Dreamengin', description: 'Ideas, tasks, calendar, projects, and media.' };

const ACCENT = '#fb923c';

export default async function CreateDaydreamPage( ){
  await connection();
  const supabase = await createServerClient();
  let user = null;
  try {
    user = await safeGetUser(supabase);
  } catch {  }
  if (!user && !isDevBypassActive()) redirect('/login');

  return (
    <DaydreamShell
      title="Create"
      enginName="ContentEngin"
      accentColor={ACCENT}
      daydreamType="create"
      widgets={WIDGETS}
      sideBComponent={ContentEngin}
    >
    <div className="de-sky-bg min-h-screen">
      <AuthenticatedPageHeader
        backHref="/homedream"
        title="Create"
        subtitle="Editor · multi-platform scheduler · AI optimizer · analytics."
        icon={<PlusCircle className="w-4 h-4" />}
        accentColor="#fb923c"
        badge="Create Daydream · 2026 Edition"
      />

      <div className="de-auth-content space-y-4">
        <div style={{ padding: '12px 16px', borderRadius: 14, background: 'linear-gradient(135deg, rgba(251,146,60,0.08) 0%, rgba(245,158,11,0.08) 100%)', border: '1px solid rgba(251,146,60,0.18)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6, padding: '2px 8px', borderRadius: 9999, background: 'linear-gradient(135deg, rgba(251,146,60,0.15) 0%, rgba(245,158,11,0.15) 100%)', border: '1px solid rgba(251,146,60,0.25)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fb923c' }}>Content 2026 · Rich Text · Multi-Platform · AI Optimizer</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--de-text-dim)', margin: 0 }}>Create procedural game assets here on Side A. Open ContentEngin (Side B) for recipes, photo references, part trees, rigging, validation, GLB export, and ZIP bundles.</p>
        </div>

        {WIDGETS.map(({ emoji, label, desc, color, href }) => (
          <div key={label} className="de-widget">
            <div className="de-widget-header">
              <div className="flex items-center gap-2">
                <div style={{ width: 28, height: 28, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                  {emoji}
                </div>
                <span className="de-widget-title">{label}</span>
              </div>
            </div>
            <div className="de-widget-body">
              <p style={{ fontSize: 12, color: 'var(--de-text-dim)', margin: 0 }}>{desc}</p>
              {href && (
                <Link href={href} style={{ marginTop: 8, display: 'inline-block', fontSize: 12, fontWeight: 600, color }}>Open →</Link>
              )}
            </div>
          </div>
        ))}

        
        <div className="de-widget" style={{ borderColor: 'rgba(245,158,11,0.3)', background: 'linear-gradient(135deg, rgba(245,158,11,0.06), rgba(251,191,36,0.04))' }}>
          <div className="de-widget-header">
            <Sparkles className="w-4 h-4" style={{ color: ACCENT }} />
            <span className="de-widget-title ml-2">Ready to Create?</span>
          </div>
          <div className="de-widget-body">
            <p style={{ fontSize: 12, color: 'var(--de-text-dim)', marginBottom: 10, lineHeight: 1.6 }}>
              Open <strong>ContentEngin (Side B)</strong> for the procedural asset studio — recipes, part trees, materials, rigging, validation, and exports.
            </p>
          </div>
          <div className="de-widget-actions">
            <Link href="/engines/create" className="de-btn de-btn-ghost text-xs">Open Full ContentEngin</Link>
            <OpenDaydreamSideBButton label="Open ContentEngin →" />
          </div>
        </div>

      </div>
    </div>
    </DaydreamShell>
  );
}
