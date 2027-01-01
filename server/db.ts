import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SEED_COLLEGE_INFO, SEED_FAQS } from './seedData.ts';
import type {
  AdminStats,
  CollegeCategory,
  CollegeInfoRecord,
  EnquiryLogRecord,
  FaqRecord,
  SupportedLanguage,
  VerificationStatus,
} from '../src/types/college.ts';

const dbPath = path.resolve(process.env.SQLITE_DB_PATH || 'data/rcee_enquiry.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);

export function initDatabase(): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS college_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      title_te TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL,
      content_te TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL CHECK(verification_status IN ('verified', 'sample')) DEFAULT 'sample',
      source_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      question_te TEXT NOT NULL DEFAULT '',
      answer TEXT NOT NULL,
      answer_te TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiry_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      question TEXT NOT NULL,
      language TEXT NOT NULL CHECK(language IN ('en', 'te')) DEFAULT 'en',
      matched_categories TEXT NOT NULL DEFAULT '[]',
      response_mode TEXT NOT NULL CHECK(response_mode IN ('gemini', 'fallback')) DEFAULT 'gemini',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const infoCountRow = db.prepare('SELECT COUNT(*) AS count FROM college_info').get();
  if (Number(infoCountRow?.count ?? 0) === 0) {
    const insertInfo = db.prepare(`
      INSERT INTO college_info (
        category, title, title_te, content, content_te, verification_status, source_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of SEED_COLLEGE_INFO) {
      insertInfo.run(
        item.category,
        item.title,
        item.titleTe,
        item.content,
        item.contentTe,
        item.verificationStatus,
        item.sourceNote
      );
    }
  }

  const faqCountRow = db.prepare('SELECT COUNT(*) AS count FROM faqs').get();
  if (Number(faqCountRow?.count ?? 0) === 0) {
    const insertFaq = db.prepare(`
      INSERT INTO faqs (
        category, question, question_te, answer, answer_te, display_order
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const faq of SEED_FAQS) {
      insertFaq.run(
        faq.category,
        faq.question,
        faq.questionTe,
        faq.answer,
        faq.answerTe,
        faq.displayOrder
      );
    }
  }
}

function mapInfoRow(row: Record<string, unknown>): CollegeInfoRecord {
  return {
    id: Number(row.id),
    category: String(row.category) as CollegeCategory,
    title: String(row.title),
    titleTe: String(row.title_te ?? ''),
    content: String(row.content),
    contentTe: String(row.content_te ?? ''),
    verificationStatus: String(row.verification_status) as VerificationStatus,
    sourceNote: String(row.source_note ?? ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapFaqRow(row: Record<string, unknown>): FaqRecord {
  return {
    id: Number(row.id),
    category: String(row.category) as CollegeCategory,
    question: String(row.question),
    questionTe: String(row.question_te ?? ''),
    answer: String(row.answer),
    answerTe: String(row.answer_te ?? ''),
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapLogRow(row: Record<string, unknown>): EnquiryLogRecord {
  let matched: string[] = [];
  try {
    const parsed = JSON.parse(String(row.matched_categories ?? '[]'));
    if (Array.isArray(parsed)) {
      matched = parsed.map((v) => String(v));
    }
  } catch {
    matched = [];
  }
  return {
    id: Number(row.id),
    sessionId: String(row.session_id),
    question: String(row.question),
    language: String(row.language) === 'te' ? 'te' : 'en',
    matchedCategories: matched,
    responseMode: String(row.response_mode) === 'fallback' ? 'fallback' : 'gemini',
    createdAt: String(row.created_at),
  };
}

export function listCollegeInfo(category?: string, search?: string): CollegeInfoRecord[] {
  const conditions: string[] = [];
  const params: string[] = [];

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (search && search.trim().length > 0) {
    const like = `%${search.trim()}%`;
    conditions.push('(title LIKE ? OR content LIKE ? OR title_te LIKE ? OR content_te LIKE ? OR category LIKE ?)');
    params.push(like, like, like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM college_info ${where} ORDER BY category ASC, id ASC`)
    .all(...params);
  return rows.map(mapInfoRow);
}

export function createCollegeInfo(input: {
  category: CollegeCategory;
  title: string;
  titleTe: string;
  content: string;
  contentTe: string;
  verificationStatus: VerificationStatus;
  sourceNote: string;
}): CollegeInfoRecord {
  const res = db
    .prepare(`
      INSERT INTO college_info (
        category, title, title_te, content, content_te, verification_status, source_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.category,
      input.title,
      input.titleTe,
      input.content,
      input.contentTe,
      input.verificationStatus,
      input.sourceNote
    );
  const row = db
    .prepare('SELECT * FROM college_info WHERE id = ?')
    .get(Number(res.lastInsertRowid));
  if (!row) {
    throw new Error('Failed to retrieve newly created college information record.');
  }
  return mapInfoRow(row);
}

export function updateCollegeInfo(
  id: number,
  input: {
    category: CollegeCategory;
    title: string;
    titleTe: string;
    content: string;
    contentTe: string;
    verificationStatus: VerificationStatus;
    sourceNote: string;
  }
): CollegeInfoRecord | null {
  const res = db
    .prepare(`
      UPDATE college_info
      SET category = ?, title = ?, title_te = ?, content = ?, content_te = ?,
          verification_status = ?, source_note = ?, updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(
      input.category,
      input.title,
      input.titleTe,
      input.content,
      input.contentTe,
      input.verificationStatus,
      input.sourceNote,
      id
    );
  if (Number(res.changes) === 0) return null;
  const row = db.prepare('SELECT * FROM college_info WHERE id = ?').get(id);
  return row ? mapInfoRow(row) : null;
}

export function deleteCollegeInfo(id: number): boolean {
  const res = db.prepare('DELETE FROM college_info WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function hasDuplicateCollegeInfo(
  category: string,
  title: string,
  excludeId?: number
): boolean {
  const cleanTitle = title.trim().toLowerCase();
  const row = excludeId
    ? db
        .prepare(
          'SELECT id FROM college_info WHERE category = ? AND LOWER(TRIM(title)) = ? AND id != ? LIMIT 1'
        )
        .get(category, cleanTitle, excludeId)
    : db
        .prepare(
          'SELECT id FROM college_info WHERE category = ? AND LOWER(TRIM(title)) = ? LIMIT 1'
        )
        .get(category, cleanTitle);
  return Boolean(row);
}

export function hasDuplicateFaq(question: string, excludeId?: number): boolean {
  const cleanQ = question.trim().toLowerCase();
  const row = excludeId
    ? db
        .prepare('SELECT id FROM faqs WHERE LOWER(TRIM(question)) = ? AND id != ? LIMIT 1')
        .get(cleanQ, excludeId)
    : db.prepare('SELECT id FROM faqs WHERE LOWER(TRIM(question)) = ? LIMIT 1').get(cleanQ);
  return Boolean(row);
}

export function listFaqs(category?: string, search?: string): FaqRecord[] {
  const conditions: string[] = [];
  const params: string[] = [];

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (search && search.trim().length > 0) {
    const like = `%${search.trim()}%`;
    conditions.push('(question LIKE ? OR answer LIKE ? OR question_te LIKE ? OR answer_te LIKE ? OR category LIKE ?)');
    params.push(like, like, like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM faqs ${where} ORDER BY display_order ASC, id ASC`)
    .all(...params);
  return rows.map(mapFaqRow);
}

export function createFaq(input: {
  category: CollegeCategory;
  question: string;
  questionTe: string;
  answer: string;
  answerTe: string;
  displayOrder: number;
}): FaqRecord {
  const res = db
    .prepare(`
      INSERT INTO faqs (category, question, question_te, answer, answer_te, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.category,
      input.question,
      input.questionTe,
      input.answer,
      input.answerTe,
      input.displayOrder
    );
  const row = db.prepare('SELECT * FROM faqs WHERE id = ?').get(Number(res.lastInsertRowid));
  if (!row) {
    throw new Error('Failed to retrieve newly created FAQ record.');
  }
  return mapFaqRow(row);
}

export function updateFaq(
  id: number,
  input: {
    category: CollegeCategory;
    question: string;
    questionTe: string;
    answer: string;
    answerTe: string;
    displayOrder: number;
  }
): FaqRecord | null {
  const res = db
    .prepare(`
      UPDATE faqs
      SET category = ?, question = ?, question_te = ?, answer = ?, answer_te = ?,
          display_order = ?, updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(
      input.category,
      input.question,
      input.questionTe,
      input.answer,
      input.answerTe,
      input.displayOrder,
      id
    );
  if (Number(res.changes) === 0) return null;
  const row = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id);
  return row ? mapFaqRow(row) : null;
}

export function deleteFaq(id: number): boolean {
  const res = db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function logEnquiry(input: {
  sessionId: string;
  question: string;
  language: SupportedLanguage;
  matchedCategories: string[];
  responseMode: 'gemini' | 'fallback';
}): void {
  db.prepare(`
    INSERT INTO enquiry_logs (session_id, question, language, matched_categories, response_mode)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    input.sessionId.slice(0, 64),
    input.question.slice(0, 500),
    input.language,
    JSON.stringify(input.matchedCategories),
    input.responseMode
  );
}

export function clearEnquiryLogs(): number {
  const res = db.prepare('DELETE FROM enquiry_logs').run();
  return Number(res.changes);
}

export function getAdminStats(): AdminStats {
  const infoCounts = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN verification_status = 'verified' THEN 1 ELSE 0 END) AS verified,
        SUM(CASE WHEN verification_status = 'sample' THEN 1 ELSE 0 END) AS sample
      FROM college_info
    `)
    .get();

  const faqCount = db.prepare('SELECT COUNT(*) AS total FROM faqs').get();

  const logCounts = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN response_mode = 'gemini' THEN 1 ELSE 0 END) AS gemini_count,
        SUM(CASE WHEN response_mode = 'fallback' THEN 1 ELSE 0 END) AS fallback_count,
        SUM(CASE WHEN language = 'en' THEN 1 ELSE 0 END) AS en_count,
        SUM(CASE WHEN language = 'te' THEN 1 ELSE 0 END) AS te_count
      FROM enquiry_logs
    `)
    .get();

  const allLogCategories = db
    .prepare('SELECT matched_categories FROM enquiry_logs ORDER BY id DESC LIMIT 500')
    .all();

  const categoryTotals = new Map<string, number>();
  for (const row of allLogCategories) {
    try {
      const parsed = JSON.parse(String(row.matched_categories ?? '[]'));
      if (Array.isArray(parsed)) {
        for (const cat of parsed) {
          const key = String(cat);
          if (key) {
            categoryTotals.set(key, (categoryTotals.get(key) ?? 0) + 1);
          }
        }
      }
    } catch {
      // Skip malformed legacy row
    }
  }

  const topCategories = Array.from(categoryTotals.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentRows = db
    .prepare('SELECT * FROM enquiry_logs ORDER BY id DESC LIMIT 50')
    .all();

  return {
    totalInfoEntries: Number(infoCounts?.total ?? 0),
    verifiedEntries: Number(infoCounts?.verified ?? 0),
    sampleEntries: Number(infoCounts?.sample ?? 0),
    totalFaqs: Number(faqCount?.total ?? 0),
    totalEnquiries: Number(logCounts?.total ?? 0),
    geminiEnquiries: Number(logCounts?.gemini_count ?? 0),
    fallbackEnquiries: Number(logCounts?.fallback_count ?? 0),
    enquiriesByLanguage: {
      en: Number(logCounts?.en_count ?? 0),
      te: Number(logCounts?.te_count ?? 0),
    },
    topCategories,
    recentEnquiries: recentRows.map(mapLogRow),
  };
}
