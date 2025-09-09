import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../../src/lib/supabase/server';

function code(): string {
  const s = Math.floor(100000 + Math.random() * 900000).toString();
  return s;
}

export async function POST(request: Request): Promise<NextResponse> {
  const supabase = getSupabaseServer();
  const form = await request.formData();
  const spaceId = (form.get('spaceId') as string) || '';
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { error } = await supabase
    .from('invites')
    .insert({ code: code(), space_id: spaceId, created_by: user.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.redirect(new URL('/spaces', request.url));
}


