import { NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
  // TODO: return enc_space_key for requesting user
  return NextResponse.json({ error: 'Not implemented' }, { status: 501 });
}


