import type { Quat } from '@/engins/renderengin/core';

export function normalizeQuat(q: Quat): Quat { const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / len, q[1] / len, q[2] / len, q[3] / len]; }
