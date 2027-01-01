import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import type { Request, Response } from 'express';
import {
  clearEnquiryLogs,
  createCollegeInfo,
  createFaq,
  deleteCollegeInfo,
  deleteFaq,
  getAdminStats,
  hasDuplicateCollegeInfo,
  hasDuplicateFaq,
  initDatabase,
  listCollegeInfo,
  listFaqs,
  logEnquiry,
  updateCollegeInfo,
  updateFaq,
} from './server/db.ts';
import {
  createAdminAccount,
  extractBearerToken,
  getSessionUsername,
  isEnvPasscodeConfigured,
  isSetupRequired,
  issueSessionToken,
  requireAdminAuth,
  revokeSessionToken,
  verifyAdminCredentials,
} from './server/auth.ts';
import type { AuthenticatedRequest } from './server/auth.ts';
import {
  buildReferenceAnswer,
  findRelevantEntries,
  GeminiUnavailableError,
  generateCollegeReply,
} from './server/gemini.ts';
import type { ConversationTurn } from './server/gemini.ts';
import { COLLEGE_CATEGORIES } from './src/types/college.ts';
import type { CollegeCategory, SupportedLanguage, VerificationStatus } from './src/types/college.ts';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));

// Basic security headers appropriate for iframe preview
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory rate limit for chat and login routes with periodic pruning
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function pruneRateBuckets(now: number): void {
  if (rateBuckets.size < 500) return;
  for (const [key, bucket] of rateBuckets.entries()) {
    if (bucket.resetAt <= now) {
      rateBuckets.delete(key);
    }
  }
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  pruneRateBuckets(now);
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function isValidCategory(value: unknown): value is CollegeCategory {
  return typeof value === 'string' && (COLLEGE_CATEGORIES as readonly string[]).includes(value);
}

function isValidVerification(value: unknown): value is VerificationStatus {
  return value === 'verified' || value === 'sample';
}

function parsePositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

// ============================================================================
// PUBLIC API ROUTES
// ============================================================================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'rce-college-enquiry-chatbot' });
});

app.get('/api/info', (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 120) : undefined;
  const items = listCollegeInfo(category, search);
  res.json({ items });
});

app.get('/api/faqs', (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 120) : undefined;
  const items = listFaqs(category, search);
  res.json({ items });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(`chat:${ip}`, 30, 60_000)) {
    res.status(429).json({
      error: 'Too many messages sent in a short time. Please wait a moment and try again.',
    });
    return;
  }

  const question = cleanString(req.body?.message, 600);
  if (!question) {
    res.status(400).json({ error: 'Please enter a valid question.' });
    return;
  }

  const language: SupportedLanguage = req.body?.language === 'te' ? 'te' : 'en';
  const sessionId = cleanString(req.body?.sessionId, 64) || 'anonymous';

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
  const history: ConversationTurn[] = [];
  for (const item of rawHistory.slice(-10)) {
    if (
      item &&
      typeof item === 'object' &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.text === 'string'
    ) {
      history.push({ role: item.role, text: item.text.slice(0, 1500) });
    }
  }

  const infoRecords = listCollegeInfo();
  const faqs = listFaqs();

  try {
    const result = await generateCollegeReply({
      question,
      history,
      language,
      infoRecords,
      faqs,
    });

    logEnquiry({
      sessionId,
      question,
      language,
      matchedCategories: result.matchedCategories,
      responseMode: 'gemini',
    });

    res.json({
      reply: result.reply,
      matchedCategories: result.matchedCategories,
      containsSampleData: result.containsSampleData,
      responseMode: 'gemini',
    });
  } catch (err: unknown) {
    const retrieval = findRelevantEntries(question, infoRecords, faqs);
    const referenceText = buildReferenceAnswer(
      retrieval.relevantInfo,
      retrieval.relevantFaqs,
      language
    );

    logEnquiry({
      sessionId,
      question,
      language,
      matchedCategories: retrieval.matchedCategories,
      responseMode: 'fallback',
    });

    if (err instanceof GeminiUnavailableError) {
      res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
        fallbackReply: referenceText,
        matchedCategories: retrieval.matchedCategories,
        containsSampleData: retrieval.containsSampleData,
        responseMode: 'fallback',
      });
      return;
    }

    res.status(502).json({
      error: 'Unable to process the AI request right now.',
      code: 'UPSTREAM_ERROR',
      fallbackReply: referenceText,
      matchedCategories: retrieval.matchedCategories,
      containsSampleData: retrieval.containsSampleData,
      responseMode: 'fallback',
    });
  }
});

// ============================================================================
// ADMIN AUTH ROUTES
// ============================================================================

app.get('/api/admin/auth/status', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  const username = getSessionUsername(token);
  res.json({
    setupRequired: isSetupRequired(),
    envPasscodeConfigured: isEnvPasscodeConfigured(),
    authenticated: Boolean(username),
    username: username ?? undefined,
  });
});

app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(`setup:${ip}`, 10, 60_000)) {
    res.status(429).json({ error: 'Too many setup attempts. Please try again later.' });
    return;
  }

  if (!isSetupRequired()) {
    res.status(409).json({
      error: 'Admin setup is already complete. Please sign in with your credentials.',
    });
    return;
  }

  const username = cleanString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
    res.status(400).json({
      error: 'Username must be 3–40 characters (letters, numbers, dot, underscore, or hyphen).',
    });
    return;
  }

  if (password.length < 8 || password.length > 128) {
    res.status(400).json({
      error: 'Password must be between 8 and 128 characters.',
    });
    return;
  }

  const created = createAdminAccount(username, password);
  if (!created) {
    res.status(409).json({ error: 'Admin account has already been initialized.' });
    return;
  }

  const cleanUser = username.trim().toLowerCase();
  const token = issueSessionToken(cleanUser);
  res.status(201).json({
    token,
    username: cleanUser,
  });
});

app.post('/api/admin/auth/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait a minute and retry.' });
    return;
  }

  const username = cleanString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const verifiedUser = verifyAdminCredentials(username, password);
  if (!verifiedUser) {
    res.status(401).json({ error: 'Invalid admin username or password.' });
    return;
  }

  const token = issueSessionToken(verifiedUser);
  res.json({ token, username: verifiedUser });
});

app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) {
    revokeSessionToken(token);
  }
  res.json({ ok: true });
});

// ============================================================================
// PROTECTED ADMIN ROUTES
// ============================================================================

app.get('/api/admin/stats', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  res.json(getAdminStats());
});

app.delete('/api/admin/logs', requireAdminAuth, (_req: AuthenticatedRequest, res: Response) => {
  const deleted = clearEnquiryLogs();
  res.json({ deleted });
});

app.post('/api/admin/info', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const category = req.body?.category;
  const title = cleanString(req.body?.title, 180);
  const titleTe = cleanString(req.body?.titleTe, 240);
  const content = cleanString(req.body?.content, 4000);
  const contentTe = cleanString(req.body?.contentTe, 5000);
  const verificationStatus = req.body?.verificationStatus;
  const sourceNote = cleanString(req.body?.sourceNote, 300);

  if (!isValidCategory(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!title || !content) {
    res.status(400).json({ error: 'Title and content are required.' });
    return;
  }
  if (!isValidVerification(verificationStatus)) {
    res.status(400).json({ error: 'Verification status must be verified or sample.' });
    return;
  }
  if (hasDuplicateCollegeInfo(category, title)) {
    res.status(409).json({
      error: 'An entry with this exact title already exists in the selected category.',
    });
    return;
  }

  const created = createCollegeInfo({
    category,
    title,
    titleTe,
    content,
    contentTe,
    verificationStatus,
    sourceNote,
  });
  res.status(201).json({ item: created });
});

app.put('/api/admin/info/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid record ID.' });
    return;
  }

  const category = req.body?.category;
  const title = cleanString(req.body?.title, 180);
  const titleTe = cleanString(req.body?.titleTe, 240);
  const content = cleanString(req.body?.content, 4000);
  const contentTe = cleanString(req.body?.contentTe, 5000);
  const verificationStatus = req.body?.verificationStatus;
  const sourceNote = cleanString(req.body?.sourceNote, 300);

  if (!isValidCategory(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!title || !content) {
    res.status(400).json({ error: 'Title and content are required.' });
    return;
  }
  if (!isValidVerification(verificationStatus)) {
    res.status(400).json({ error: 'Verification status must be verified or sample.' });
    return;
  }
  if (hasDuplicateCollegeInfo(category, title, id)) {
    res.status(409).json({
      error: 'Another entry with this exact title already exists in the selected category.',
    });
    return;
  }

  const updated = updateCollegeInfo(id, {
    category,
    title,
    titleTe,
    content,
    contentTe,
    verificationStatus,
    sourceNote,
  });
  if (!updated) {
    res.status(404).json({ error: 'College information record not found.' });
    return;
  }
  res.json({ item: updated });
});

app.delete('/api/admin/info/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid record ID.' });
    return;
  }
  const ok = deleteCollegeInfo(id);
  if (!ok) {
    res.status(404).json({ error: 'College information record not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/admin/faqs', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const category = req.body?.category;
  const question = cleanString(req.body?.question, 300);
  const questionTe = cleanString(req.body?.questionTe, 400);
  const answer = cleanString(req.body?.answer, 2500);
  const answerTe = cleanString(req.body?.answerTe, 3000);
  const rawOrder = Number(req.body?.displayOrder ?? 0);
  const displayOrder = Number.isFinite(rawOrder) ? Math.max(0, Math.min(999, Math.floor(rawOrder))) : 0;

  if (!isValidCategory(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!question || !answer) {
    res.status(400).json({ error: 'Question and answer are required.' });
    return;
  }
  if (hasDuplicateFaq(question)) {
    res.status(409).json({ error: 'A FAQ with this exact question already exists.' });
    return;
  }

  const created = createFaq({
    category,
    question,
    questionTe,
    answer,
    answerTe,
    displayOrder,
  });
  res.status(201).json({ item: created });
});

app.put('/api/admin/faqs/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid FAQ ID.' });
    return;
  }

  const category = req.body?.category;
  const question = cleanString(req.body?.question, 300);
  const questionTe = cleanString(req.body?.questionTe, 400);
  const answer = cleanString(req.body?.answer, 2500);
  const answerTe = cleanString(req.body?.answerTe, 3000);
  const rawOrder = Number(req.body?.displayOrder ?? 0);
  const displayOrder = Number.isFinite(rawOrder) ? Math.max(0, Math.min(999, Math.floor(rawOrder))) : 0;

  if (!isValidCategory(category)) {
    res.status(400).json({ error: 'Please select a valid category.' });
    return;
  }
  if (!question || !answer) {
    res.status(400).json({ error: 'Question and answer are required.' });
    return;
  }
  if (hasDuplicateFaq(question, id)) {
    res.status(409).json({ error: 'Another FAQ with this exact question already exists.' });
    return;
  }

  const updated = updateFaq(id, {
    category,
    question,
    questionTe,
    answer,
    answerTe,
    displayOrder,
  });
  if (!updated) {
    res.status(404).json({ error: 'FAQ record not found.' });
    return;
  }
  res.json({ item: updated });
});

app.delete('/api/admin/faqs/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid FAQ ID.' });
    return;
  }
  const ok = deleteFaq(id);
  if (!ok) {
    res.status(404).json({ error: 'FAQ record not found.' });
    return;
  }
  res.json({ ok: true });
});

// Return JSON 404 for unknown API paths instead of falling through to SPA HTML
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Clean JSON error handler (prevents HTML stack traces on malformed JSON bodies)
app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (err && typeof err === 'object' && 'status' in err && Number((err as { status: unknown }).status) === 400) {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  if (err && typeof err === 'object' && 'type' in err && (err as { type: unknown }).type === 'entity.too.large') {
    res.status(413).json({ error: 'Request payload is too large.' });
    return;
  }
  if (res.headersSent) {
    next(err);
    return;
  }
  console.error('Unhandled server error:', err instanceof Error ? err.message : 'unknown');
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// ============================================================================
// VITE DEV MIDDLEWARE / STATIC PRODUCTION HOSTING
// ============================================================================

async function startServer(): Promise<void> {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    const publicDir = path.resolve('public');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }
    if (fs.existsSync(publicDir)) {
      app.use(express.static(publicDir));
    }
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RCE Enquiry Chatbot server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
