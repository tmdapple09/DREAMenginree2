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
