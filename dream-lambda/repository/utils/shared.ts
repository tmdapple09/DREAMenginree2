import type { CSSProperties } from 'react';
import type { DaydreamWidget } from '@/components/daydream/dream.shell.DaydreamShell';
import type { PointerEventHandler } from 'react';
import type { Vector3 } from '@/engine/navigation/manifold';
import type { Widget } from '@/components/profile/dream.widget.ProfileWidgetGrid';
import type { KeyboardEventHandler } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
export function sumOf(values: readonly number[]) {
  return values.reduce((sum, value) => sum + value, 0);
}

export function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export const capsTextStyle: CSSProperties = { fontSize: 12, fontWeight: 600, color: 'var(--de-text-dim)', letterSpacing: '0.05em', textTransform: 'uppercase' };

export function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
  ? crypto.randomUUID()
  : Math.random().toString(36).slice(2);
}

export const dimButtonStyle: CSSProperties = {
  marginLeft: "auto",
  padding: "4px 8px",
  borderRadius: 6,
  fontSize: 10,
  border: "1px solid rgba(160,195,240,0.22)",
  background: "rgba(0,0,0,0.03)",
  color: "var(--de-text-dim)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 3,
};

export const dollarSignStyle: CSSProperties = { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: 'var(--de-text-dim)' };

export const boldCardStyle: CSSProperties = {
  marginLeft: "auto",
  fontSize: 10,
  color: "#8b5cf6",
  background: "rgba(139,92,246,0.1)",
  padding: "2px 7px",
  borderRadius: 5,
  fontWeight: 700,
};

export const inputStyle: CSSProperties = { width: '100%', padding: '11px 14px 11px 36px', borderRadius: 10, background: 'var(--de-mist)', border: '1px solid var(--de-border)', color: 'var(--de-text)', fontSize: 14, outline: 'none', minHeight: 48 };

export const dimTextStyle: CSSProperties = {
  fontSize: 12,
  color: "var(--de-text-dim)",
  lineHeight: 1.6,
  marginBottom: 12,
};

export const WIDGETS: DaydreamWidget[] = [
  { id: 'note',      emoji: '📝', label: 'Quick Note',   desc: 'Capture a thought instantly',  color: '#f59e0b', href: '/engines/create/editor' },
  { id: 'task',      emoji: '✅', label: 'New Task',     desc: 'Add to your to-do list',       color: '#10b981', href: '/engines/create/editor' },
  { id: 'idea',      emoji: '💡', label: 'New Idea',     desc: 'Drop an idea before it fades', color: '#f59e0b', href: '/engines/create/editor' },
  { id: 'project',   emoji: '📁', label: 'New Project',  desc: 'Start a project board',        color: '#0ea5e9', href: '/engines/create' },
  { id: 'post',      emoji: '📢', label: 'Share Post',   desc: 'Post an update to your feed',  color: '#ec4899', href: '/daydream/create' },
  { id: 'calendar',  emoji: '📅', label: 'Calendar',     desc: 'View your schedule',           color: '#6366f1', href: '/engines/create/calendar' },
  { id: 'media',     emoji: '🖼️', label: 'Media',        desc: 'Attach photos or videos',      color: '#8b5cf6', href: '/daydream/media-vault' },
  { id: 'connectors',emoji: '🔌', label: 'Connectors',   desc: 'Link your tools',              color: '#c8981a', href: '/connectors' },
];

export function targetHandler(): PointerEventHandler<HTMLDivElement> {
  return e => {
    (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
  };
}

export function lengthOf(dx: number, dy: number) {
  return Math.sqrt(dx * dx + dy * dy);
}

export function magnitudeOf(cubePos: Vector3) {
  return Math.sqrt(
    cubePos.x * cubePos.x +
    cubePos.y * cubePos.y +
    cubePos.z * cubePos.z
  );
}

export const NAV_ITEMS = [
  { href: '/engines/games',         label: 'Hub',     emoji: '🎮' },
  { href: '/engines/games/library', label: 'Library', emoji: '📚' },
  { href: '/gameengin/cartridges',  label: 'Cartridges', emoji: '💾' },
  { href: '/engines/games/scores',  label: 'Scores',  emoji: '🏆' },
  { href: '/engines/games/builder', label: 'Builder', emoji: '🗺️' },
];

export function relTime(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return `${Math.floor(s)}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export function cardStyle(item: { emoji: string; label: string; href: string; color: string; }): CSSProperties {
  return {
    background: "rgba(255,255,255,0.82)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderRadius: 16,
    padding: "18px 16px",
    border: `1px solid ${item.color}20`,
    display: "flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
  };
}

export const enginRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginBottom: 10,
};

export const wideInputStyle: CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, background: 'var(--de-mist)', border: '1px solid var(--de-border)', color: 'var(--de-text)', fontSize: 14, outline: 'none', minHeight: 48 };

export function settledOf(publicWidgets: readonly Widget[]) {
  return Promise.allSettled(
    publicWidgets.map((w) =>
      fetch('/api/ai/boogieman/privacy-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'EXPLICIT_SHARE',
          content_id: w.id,
          content_type: 'dream_window',
          to_visibility: w.visibility ?? 'public',
          update_mapping: true,
        }),
      })
    )
  );
}

export const linkCardStyle: CSSProperties = { width: 36, height: 36, borderRadius: 10, background: 'rgba(42,138,184,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };

export function loadedOf(data: any) {
  return {
    display_name: data?.display_name || '',
    handle: data?.handle || '',
    bio: data?.bio || '',
    avatar_url: data?.avatar_url || null,
    banner_url: data?.banner_url || null,
    location: data?.location || '',
    website: data?.website || '',
  };
}

export function crossOf(v1: Vector3, v2: Vector3): Vector3 {
  return {
    x: v1.y * v2.z - v1.z * v2.y,
    y: v1.z * v2.x - v1.x * v2.z,
    z: v1.x * v2.y - v1.y * v2.x,
  };
}

export const glassRaisedCardStyle: CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(40px) saturate(170%)',
  WebkitBackdropFilter: 'blur(40px) saturate(170%)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 24,
  boxShadow: '0 8px 56px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.10)',
  overflow: 'hidden',
  position: 'relative',
};

export const boldSmallCardStyle: CSSProperties = { margin: '12px 16px 0', padding: '10px 14px', borderRadius: 12,
background: 'rgba(200,152,26,0.10)', border: '1px solid rgba(200,152,26,0.30)',
color: '#a07828', fontSize: 13, fontWeight: 600,
display: 'flex', alignItems: 'center', gap: 8 };

export const boldTinyCardStyle: CSSProperties = { marginLeft: 'auto', fontSize: 10, color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '2px 7px', borderRadius: 5, fontWeight: 700 };

export function onEnter(handleSend: () => void): KeyboardEventHandler<HTMLInputElement> {
  return (e) => e.key === 'Enter' && handleSend();
}

export function dotOf(v1: Vector3, v2: Vector3) {
  return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
}

export function labCardStyle(s: { name: string; emoji: string; color: string; } | { label: string; val: string; color: string; }): CSSProperties {
  return {
    padding: "8px 6px",
    borderRadius: 9,
    background: `${s.color}0e`,
    border: `1px solid ${s.color}25`,
    textAlign: "center",
  };
}

export const spreadCardStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  padding: "6px 10px",
  marginBottom: 4,
  borderRadius: 8,
  background: "rgba(255,255,255,0.5)",
  border: "1px solid rgba(99,102,241,0.1)",
};

export const dimSmallTextStyle: CSSProperties = {
  fontSize: 12,
  color: "var(--de-text-dim)",
  textAlign: "center",
  padding: "12px 0",
};

export const avatarCardStyle: CSSProperties = {
  background: 'rgba(255,255,255,0.70)',
  backdropFilter: 'blur(20px)',
  borderRadius: 22,
  padding: '20px 16px',
  marginBottom: 14,
  border: '1px solid rgba(255,255,255,0.85)',
  boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
  display: 'flex', alignItems: 'center', gap: 16,
};

export async function mirrorConversationParticipants(
  db: SupabaseClient,
  conversationId: string,
  participantIds: [string, string],
): Promise<void> {
  try {
    await db
      .from('conversation_participants')
      .upsert(
        participantIds.map((userId) => ({ conversation_id: conversationId, user_id: userId })),
        { onConflict: 'conversation_id,user_id', ignoreDuplicates: true },
      );
  } catch {
    
  }
}

export const headingTextStyle: CSSProperties = { fontSize: 15, fontWeight: 700, color: 'var(--de-heading)', marginBottom: 12 };
