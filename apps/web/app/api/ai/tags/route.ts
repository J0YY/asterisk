import { NextResponse } from 'next/server';
import { getEnv } from '@asterisk/shared';

export async function POST(request: Request): Promise<NextResponse> {
  const env = getEnv();
  const { text } = await request.json().catch(() => ({}));
  if (!text) return NextResponse.json({ error: 'text required' }, { status: 400 });
  if (!env.OPENAI_API_KEY && !env.OLLAMA_BASE_URL) {
    return NextResponse.json({ error: 'AI disabled' }, { status: 400 });
  }
  try {
    if (env.OPENAI_API_KEY) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Return JSON array of 3 concise tags about the snippet.' },
            { role: 'user', content: text }
          ]
        })
      });
      const data = await res.json();
      const content: string = data.choices?.[0]?.message?.content ?? '[]';
      const parsed = JSON.parse(content);
      return NextResponse.json({ tags: parsed });
    }
    if (env.OLLAMA_BASE_URL) {
      const res = await fetch(`${env.OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama3.1', prompt: `Return JSON array of 3 tags for: ${text}`, stream: false })
      });
      const data = await res.json();
      const parsed = JSON.parse(data.response);
      return NextResponse.json({ tags: parsed });
    }
  } catch (e) {
    return NextResponse.json({ error: 'AI error' }, { status: 500 });
  }
  return NextResponse.json({ error: 'No provider' }, { status: 500 });
}


