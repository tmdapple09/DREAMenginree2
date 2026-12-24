import type { CSSProperties } from 'react';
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
