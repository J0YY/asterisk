import { NextResponse } from 'next/server';
import { getEnv } from '@asterisk/shared';

export async function POST(request: Request): Promise<NextResponse> {
  const env = getEnv();
  if (!env.OPENAI_API_KEY && !env.OLLAMA_BASE_URL) {
    return NextResponse.json({ error: 'AI disabled' }, { status: 400 });
  }
  const { text, note } = await request.json().catch(() => ({}));
  if (!text) return NextResponse.json({ error: 'text required' }, { status: 400 });
  // Minimal direct call to OpenAI if configured; fallback to Ollama
  try {
    if (env.OPENAI_API_KEY) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are a gentle, precise editor. Return JSON {"summary": string, "tags": string[]}. One sentence summary (<=18 words).'
            },
            { role: 'user', content: `Snippet: ${text}\nNote: ${note ?? ''}` }
          ]
        })
      });
      const data = await res.json();
      const content: string = data.choices?.[0]?.message?.content ?? '';
      const parsed = JSON.parse(content);
      return NextResponse.json(parsed);
    }
    if (env.OLLAMA_BASE_URL) {
      const res = await fetch(`${env.OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.1',
          prompt:
            'You are a gentle, precise editor. Return JSON {"summary": string, "tags": string[]}. One sentence summary (<=18 words).\n' +
            `Snippet: ${text}\nNote: ${note ?? ''}`,
          stream: false
        })
      });
      const data = await res.json();
      const parsed = JSON.parse(data.response);
      return NextResponse.json(parsed);
    }
  } catch (e) {
    return NextResponse.json({ error: 'AI error' }, { status: 500 });
  }
  return NextResponse.json({ error: 'No provider' }, { status: 500 });
}


