import type { CSSProperties } from 'react';
import type { Vec3 } from '@/engins/isosurfaceDualContouring';
import { crossOf } from '@/utils/shared';

export const rowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 };

export function cross(a: Vec3, b: Vec3): Vec3 { return crossOf(a, b); }
