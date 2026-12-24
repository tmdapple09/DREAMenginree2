import type { CSSProperties } from 'react';

export const buttonStyle: CSSProperties = { width: 36, height: 36, borderRadius: 10, background: 'rgba(160,195,240,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };

export const headerStyle: CSSProperties = { position: 'sticky', top: 0, zIndex: 10, background: 'rgba(244,248,253,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(160,195,240,0.2)', padding: '0 16px' };

export const headingRowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, height: 52 };
