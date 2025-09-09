import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../../src/lib/supabase/server';

export async function POST(request: Request): Promise<NextResponse> {
  const supabase = getSupabaseServer();
  const { recipientIds, payload } = await request.json().catch(() => ({}));
  if (!Array.isArray(recipientIds) || recipientIds.length === 0)
    return NextResponse.json({ error: 'recipientIds required' }, { status: 400 });
  const rows = recipientIds.map((rid: string) => ({ recipient_id: rid, type: 'ping', payload }));
  const { error } = await supabase.from('notifications').insert(rows);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}


