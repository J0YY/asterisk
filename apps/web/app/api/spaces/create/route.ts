import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../../src/lib/supabase/server';

export async function POST(request: Request): Promise<NextResponse> {
  const supabase = getSupabaseServer();
  const form = await request.formData();
  const name = (form.get('name') as string) || '';
  const mode = (form.get('mode') as string) || 'friends';
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 });
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { error } = await supabase.from('spaces').insert({ name, mode, creator_id: user.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.redirect(new URL('/spaces', request.url));
}


