import { NextResponse } from 'next/server';
import { toErrorMessage } from '@/utils';
import type { PostgrestError } from '@supabase/supabase-js';

export function messageResponse(error: PostgrestError) {
  return NextResponse.json({ ok: false, error: toErrorMessage(error) }, { status: 500 });
}
