import React from 'react';
import { getSupabaseServer } from '../../src/lib/supabase/server';

export default async function SpacesPage(): Promise<React.JSX.Element> {
  const supabase = getSupabaseServer();
  const { data: spaces } = await supabase.from('spaces').select('*').order('created_at', { ascending: false });
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">Spaces</h1>
      <form action="/api/spaces/create" method="post" className="mb-6 flex gap-2">
        <input name="name" placeholder="Name" className="rounded border px-2 py-1" />
        <select name="mode" className="rounded border px-2 py-1">
          <option value="partner">Partner</option>
          <option value="friends">Friends</option>
          <option value="collective">Collective</option>
        </select>
        <button className="rounded bg-black px-3 py-1 text-white">Create</button>
      </form>
      <ul className="space-y-2">
        {spaces?.map((s) => (
          <li key={s.id} className="rounded border p-3">
            <div className="flex items-center justify-between">
              <div>
                <strong>{s.name}</strong> <span className="text-xs text-gray-500">{s.mode}</span>
              </div>
              <form action="/api/invites/create" method="post">
                <input type="hidden" name="spaceId" value={s.id} />
                <button className="rounded border px-2 py-1">Generate Invite</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}


