import { NextResponse } from 'next/server';

export async function POST(): Promise<NextResponse> {
  // TODO: implement device token exchange
  return NextResponse.json({ error: 'Not implemented' }, { status: 501 });
}


