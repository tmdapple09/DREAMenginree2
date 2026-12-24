import { createServerClient } from '@/supabase/server/serverClient';
import { safeGetUser } from '@/supabase/client/safeGetUser';
import type { SupabaseClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { toErrorMessage } from '@/utils/index';
import { unauthorizedResponse } from '@/utils/unauthorizedResponse';

const SURFACE = {
  HOME: 0,
  FACE: 1,
} as const;

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = await createServerClient();
  const user = await safeGetUser(supabase);
  if (!user) {
    return unauthorizedResponse();
  }

  interface TransferBody {
    dreamData?: { dream_id?: string };
    toRuntime?: string;
    position?: { x?: number; y?: number };
    swap?: boolean;
  }
  let body: TransferBody;
  try {
    body = await req.json() as TransferBody;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const dreamId = body?.dreamData?.dream_id;
  const toRuntime = body?.toRuntime === 'FACE' ? 'FACE' : 'HOME';
  const position = body?.position && typeof body.position === 'object' ? body.position : {};
  if (body?.swap === true) {
    const { data: swappedCount, error: rpcError } = await (supabase as SupabaseClient)
      .rpc('swap_user_dream_runtimes', { p_user_id: user.id });
    if (rpcError) {
      return NextResponse.json({ ok: false, error: rpcError.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, swapped: swappedCount ?? 0 });
  }
  if (typeof dreamId !== 'string') {
    return NextResponse.json({ ok: false, error: 'dream_id is required' }, { status: 400 });
  }

  const { error } = await (supabase as SupabaseClient)
    .from('dream_instances')
    .update({
      surface: SURFACE[toRuntime as keyof typeof SURFACE],
      surface_key: 0,
      transform_x: typeof position.x === 'number' ? position.x : 0,
      transform_y: typeof position.y === 'number' ? position.y : 0,
      updated_at: new Date().toISOString(),
    })
    .eq('instance_id', dreamId)
    .eq('owner_id', user.id);

  if (error) {
    return NextResponse.json({ ok: false, error: toErrorMessage(error) }, { status: 500 });
  }

  return NextResponse.json({ ok: true, dream_id: dreamId, runtime: toRuntime });
}
