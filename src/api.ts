export interface User {
  id: number;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
}

export interface Field {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface TopicCard {
  id: number;
  slug: string;
  title: string;
  summary: string;
  field: Field;
}

export interface FieldSummary extends Field {
  _count: { topics: number };
}

export interface QuizQuestion {
  id: number;
  prompt: string;
  options: string[];
}

export interface Topic extends TopicCard {
  fieldId: number;
  definition: string;
  example: string;
  keyTerms: string[];
  explainPrompt: string;
  explainAnswer: string;
  explainPoints: string[];
  questions: QuizQuestion[];
}

export interface InterviewQuestion {
  id: number;
  topicId: number;
  prompt: string;
  sampleAnswer: string;
  keyPoints: string[];
}

export interface QuizResult {
  score: number;
  total: number;
  feedback: { questionId: number; correctOption: number; correct: boolean }[];
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api' + path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;
  const content = await response.json().catch(() => null);
  if (!response.ok) throw new Error(content?.error ?? 'The server is unavailable. Try again in a moment.');
  return content as T;
}
