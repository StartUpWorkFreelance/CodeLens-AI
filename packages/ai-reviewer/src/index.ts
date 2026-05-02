import { FileDiff, Issue } from '@ai-pr-reviewer/shared';

const TOKEN_BUDGET = {
  maxInputTokens: 6000,
  maxOutputTokens: 2000,
  maxFilesPerReview: 10,
};

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

function buildPrompt(filename: string, lang: string, diff: string): string {
  return `You are a senior code reviewer. Review ONLY changed lines (prefixed with +).
Focus on: logical bugs, edge cases, security issues.
Do NOT comment on: formatting, naming, style.

File: ${filename} | Language: ${lang}

\`\`\`${lang}
${diff}
\`\`\`

Respond as JSON array only:
[{"line":<n>,"severity":"error"|"warning","category":"bug"|"security"|"performance","message":"<issue>","suggestion":"<fix>"}]
Return [] if no issues. Max 5 issues.`;
}

export function shouldUseAI(file: FileDiff): boolean {
  if (file.additions < 5) return false;
  const skip = ['.md','.txt','.json','.yaml','.yml','.lock','.toml'];
  if (skip.some(ext => file.filename.endsWith(ext))) return false;
  if (file.filename.includes('generated') || file.filename.includes('.min.')) return false;
  return true;
}

async function callGroq(prompt: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');
  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'Respond only in valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.1,
      max_tokens: TOKEN_BUDGET.maxOutputTokens,
    }),
  });
  if (!res.ok) throw new Error(`Groq error ${res.status}`);
  const data = await res.json();
  return data.choices[0]?.message?.content ?? '[]';
}

async function callOllama(prompt: string): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'deepseek-coder:6.7b', prompt, stream: false }),
  });
  if (!res.ok) throw new Error(`Ollama error ${res.status}`);
  const data = await res.json();
  return data.response ?? '[]';
}

function parseResponse(raw: string, filename: string): Issue[] {
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    if (!match) return [];
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((i: any) => i.line && i.message).map((i: any) => ({
      ruleId: 'ai-review', type: i.category || 'bug', severity: i.severity || 'warning',
      file: filename, line: i.line, message: `🤖 ${i.message}`,
      suggestion: i.suggestion, source: 'ai' as const,
    }));
  } catch { return []; }
}

export async function reviewFileWithAI(file: FileDiff): Promise<Issue[]> {
  if (!shouldUseAI(file)) return [];
  const diff = file.hunks.map(h => h.changes.filter(c => c.type === 'add').map(c => `+${c.content}`).join('\n')).join('\n\n');
  const prompt = buildPrompt(file.filename, file.language, diff.substring(0, TOKEN_BUDGET.maxInputTokens * 4));
  try {
    return parseResponse(await callGroq(prompt), file.filename);
  } catch {
    try { return parseResponse(await callOllama(prompt), file.filename); }
    catch { return []; }
  }
}

export async function reviewFilesWithAI(files: FileDiff[]): Promise<Issue[]> {
  const eligible = files.filter(shouldUseAI).slice(0, TOKEN_BUDGET.maxFilesPerReview);
  const results = await Promise.allSettled(eligible.map(f => reviewFileWithAI(f)));
  return results.filter((r): r is PromiseFulfilledResult<Issue[]> => r.status === 'fulfilled').flatMap(r => r.value);
}
