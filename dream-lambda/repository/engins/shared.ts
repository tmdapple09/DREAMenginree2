import type { CSSProperties } from 'react';
import type { Vec3 } from '@/engins/isosurfaceDualContouring';

export const rowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 };

export function cross(a: Vec3, b: Vec3): Vec3 { return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }; }
