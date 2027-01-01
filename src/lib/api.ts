import type {
  AdminAuthStatus,
  AdminStats,
  CollegeCategory,
  CollegeInfoRecord,
  FaqRecord,
  SupportedLanguage,
  VerificationStatus,
} from '../types/college';

export interface ChatApiSuccess {
  reply: string;
  matchedCategories: string[];
  containsSampleData: boolean;
  responseMode: 'gemini';
}

export interface ChatApiErrorBody {
  error: string;
  code?: string;
  fallbackReply?: string;
  matchedCategories?: string[];
  containsSampleData?: boolean;
  responseMode?: 'fallback';
}

export class ApiError extends Error {
  status: number;
  payload: ChatApiErrorBody;

  constructor(message: string, status: number, payload?: ChatApiErrorBody) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload ?? { error: message };
  }
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError('Unexpected server response format.', res.status);
  }
}

function authHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchCollegeInfo(category?: string, search?: string): Promise<CollegeInfoRecord[]> {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  const qs = params.toString();
  const res = await fetch(`/api/info${qs ? `?${qs}` : ''}`);
  const data = await parseJsonSafe<{ items: CollegeInfoRecord[]; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to load college information.', res.status);
  return data.items;
}

export async function fetchFaqs(category?: string, search?: string): Promise<FaqRecord[]> {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search && search.trim()) params.set('search', search.trim());
  const qs = params.toString();
  const res = await fetch(`/api/faqs${qs ? `?${qs}` : ''}`);
  const data = await parseJsonSafe<{ items: FaqRecord[]; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to load FAQs.', res.status);
  return data.items;
}

export async function sendChatMessage(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  language: SupportedLanguage;
  sessionId: string;
}): Promise<ChatApiSuccess> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await parseJsonSafe<Partial<ChatApiSuccess> & Partial<ChatApiErrorBody>>(res);
  if (!res.ok) {
    const errPayload: ChatApiErrorBody = {
      error: data.error || 'Unable to generate a response.',
      code: data.code,
      fallbackReply: data.fallbackReply,
      matchedCategories: data.matchedCategories,
      containsSampleData: data.containsSampleData,
      responseMode: 'fallback',
    };
    throw new ApiError(errPayload.error, res.status, errPayload);
  }
  return {
    reply: data.reply || '',
    matchedCategories: data.matchedCategories || [],
    containsSampleData: Boolean(data.containsSampleData),
    responseMode: 'gemini',
  };
}

// Admin API (strictly in-memory Bearer token)
export async function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth/status', {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const data = await parseJsonSafe<AdminAuthStatus & { error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Unable to check admin status.', res.status);
  return data;
}

export async function setupFirstAdmin(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonSafe<{ token: string; username: string; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Admin setup failed.', res.status);
  return data;
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await parseJsonSafe<{ token: string; username: string; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Sign in failed.', res.status);
  return data;
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: authHeaders(token),
  });
}

export async function fetchAdminStats(token: string): Promise<AdminStats> {
  const res = await fetch('/api/admin/stats', {
    headers: authHeaders(token),
  });
  const data = await parseJsonSafe<AdminStats & { error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to load dashboard stats.', res.status);
  return data;
}

export async function clearAdminLogs(token: string): Promise<number> {
  const res = await fetch('/api/admin/logs', {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  const data = await parseJsonSafe<{ deleted: number; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to clear enquiry logs.', res.status);
  return data.deleted;
}

export interface InfoPayload {
  category: CollegeCategory;
  title: string;
  titleTe: string;
  content: string;
  contentTe: string;
  verificationStatus: VerificationStatus;
  sourceNote: string;
}

export async function createInfoEntry(token: string, payload: InfoPayload): Promise<CollegeInfoRecord> {
  const res = await fetch('/api/admin/info', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<{ item: CollegeInfoRecord; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to create entry.', res.status);
  return data.item;
}

export async function updateInfoEntry(
  token: string,
  id: number,
  payload: InfoPayload
): Promise<CollegeInfoRecord> {
  const res = await fetch(`/api/admin/info/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<{ item: CollegeInfoRecord; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to update entry.', res.status);
  return data.item;
}

export async function deleteInfoEntry(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/info/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  const data = await parseJsonSafe<{ ok?: boolean; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to delete entry.', res.status);
}

export interface FaqPayload {
  category: CollegeCategory;
  question: string;
  questionTe: string;
  answer: string;
  answerTe: string;
  displayOrder: number;
}

export async function createFaqEntry(token: string, payload: FaqPayload): Promise<FaqRecord> {
  const res = await fetch('/api/admin/faqs', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<{ item: FaqRecord; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to create FAQ.', res.status);
  return data.item;
}

export async function updateFaqEntry(
  token: string,
  id: number,
  payload: FaqPayload
): Promise<FaqRecord> {
  const res = await fetch(`/api/admin/faqs/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe<{ item: FaqRecord; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to update FAQ.', res.status);
  return data.item;
}

export async function deleteFaqEntry(token: string, id: number): Promise<void> {
  const res = await fetch(`/api/admin/faqs/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  const data = await parseJsonSafe<{ ok?: boolean; error?: string }>(res);
  if (!res.ok) throw new ApiError(data.error || 'Failed to delete FAQ.', res.status);
}
