export type AISummary = { summary: string; tags: string[] };

export type AIProvider = {
  name: 'openai' | 'ollamaLocal';
  summarizeTone: (selectedText: string, existingNote?: string) => Promise<AISummary>;
  suggestTags: (selectedText: string) => Promise<string[]>;
  reflectionPrompt: (selectedText: string, persona?: string) => Promise<string>;
};

export type AIError = Error & { code?: string; status?: number };


