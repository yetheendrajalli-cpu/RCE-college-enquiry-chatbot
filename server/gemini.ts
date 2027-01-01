import { GoogleGenAI } from '@google/genai';
import type { CollegeInfoRecord, FaqRecord, SupportedLanguage } from '../src/types/college.ts';

let sharedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  if (!sharedClient) {
    sharedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedClient;
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Overview: ['about', 'college', 'rce', 'rcee', 'ramachandra', 'established', 'autonomous', 'naac', 'nba', 'aicte', 'jntuk', 'facilities', 'campus', 'overview', 'పరిచయం', 'కళాశాల', 'సౌకర్యాలు'],
  Admissions: ['admission', 'apply', 'join', 'seat', 'eapcet', 'eamcet', 'ecet', 'icet', 'pgecet', 'counselling', 'counseling', 'eligibility', 'lateral', 'intake', 'ప్రవేశం', 'దరఖాస్తు', 'సీటు'],
  Courses: ['course', 'courses', 'branch', 'branches', 'program', 'programs', 'btech', 'b.tech', 'mtech', 'm.tech', 'mba', 'bba', 'ug', 'pg', 'degree', 'కోర్సు', 'కోర్సులు'],
  Departments: ['department', 'departments', 'cse', 'ece', 'eee', 'mech', 'mechanical', 'civil', 'ai', 'ml', 'ds', 'data science', 'iot', 'cyber', 'fed', 'freshman', 'management', 'విభాగం', 'విభాగాలు'],
  Fees: ['fee', 'fees', 'tuition', 'cost', 'payment', 'amount', 'structure', 'charges', 'ఫీజు', 'ఫీజులు', 'డబ్బు'],
  Faculty: ['faculty', 'professor', 'teacher', 'staff', 'hod', 'lecturer', 'అధ్యాపకులు', 'టీచర్'],
  Placements: ['placement', 'placements', 'job', 'jobs', 'company', 'companies', 'recruiter', 'package', 'salary', 'training', 'career', 'tpo', 'ప్లేస్‌మెంట్', 'ఉద్యోగం', 'శిక్షణ'],
  Examinations: ['exam', 'exams', 'examination', 'result', 'results', 'calendar', 'revaluation', 'hall ticket', 'supplementary', 'semester', 'పరీక్ష', 'పరీక్షలు', 'ఫలితాలు'],
  Scholarships: ['scholarship', 'scholarships', 'reimbursement', 'jvd', 'vidya deevena', 'concession', 'financial', 'స్కాలర్‌షిప్', 'రీయింబర్స్‌మెంట్'],
  Library: ['library', 'books', 'journal', 'journals', 'reading', 'digital library', 'లైబ్రరీ', 'పుస్తకాలు'],
  Laboratories: ['lab', 'labs', 'laboratory', 'laboratories', 'workshop', 'computer', 'practical', 'equipment', 'ల్యాబ్', 'ప్రయోగశాల'],
  Transportation: ['bus', 'transport', 'transportation', 'route', 'routes', 'commute', 'travel', 'బస్సు', 'రవాణా'],
  Hostel: ['hostel', 'hostels', 'accommodation', 'room', 'rooms', 'mess', 'stay', 'boarding', 'హాస్టల్', 'వసతి'],
  Contact: ['contact', 'phone', 'number', 'email', 'mail', 'address', 'location', 'where', 'map', 'website', 'eluru', 'vatluru', 'reach', 'సంప్రదించండి', 'చిరునామా', 'ఎక్కడ', 'ఫోన్'],
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(lowerQuery: string, rawKeyword: string): boolean {
  const kw = rawKeyword.toLowerCase();
  // Use word boundaries for ASCII keywords so e.g. "ai" and "lab" never match inside "available"
  if (/^[a-z0-9.\s-]+$/i.test(kw)) {
    const pattern = new RegExp(`(?<![a-z0-9])${escapeRegex(kw)}(?![a-z0-9])`, 'i');
    return pattern.test(lowerQuery);
  }
  return lowerQuery.includes(kw);
}

export function findRelevantEntries(
  query: string,
  infoRecords: CollegeInfoRecord[],
  faqs: FaqRecord[]
): {
  matchedCategories: string[];
  relevantInfo: CollegeInfoRecord[];
  relevantFaqs: FaqRecord[];
  containsSampleData: boolean;
} {
  const lowerQuery = query.toLowerCase();
  const matchedSet = new Set<string>();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => matchesKeyword(lowerQuery, kw))) {
      matchedSet.add(category);
    }
  }

  for (const info of infoRecords) {
    if (matchesKeyword(lowerQuery, info.category)) {
      matchedSet.add(info.category);
    }
  }

  const matchedCategories = Array.from(matchedSet);

  const relevantInfo =
    matchedCategories.length > 0
      ? infoRecords.filter((item) => matchedSet.has(item.category))
      : infoRecords.filter((item) => item.category === 'Overview' || item.category === 'Contact');

  const relevantFaqs =
    matchedCategories.length > 0
      ? faqs.filter((f) => matchedSet.has(f.category))
      : faqs.slice(0, 3);

  const containsSampleData = relevantInfo.some((item) => item.verificationStatus === 'sample');

  return {
    matchedCategories,
    relevantInfo,
    relevantFaqs,
    containsSampleData,
  };
}

function buildSystemInstruction(
  infoRecords: CollegeInfoRecord[],
  faqs: FaqRecord[],
  language: SupportedLanguage
): string {
  const knowledgeBlock = infoRecords
    .map((entry) => {
      const statusLabel =
        entry.verificationStatus === 'verified'
          ? 'VERIFIED PUBLIC INFO'
          : 'SAMPLE / PLACEHOLDER - ADVISE OFFICE VERIFICATION';
      return [
        `[${entry.category}] (${statusLabel})`,
        `Title: ${entry.title}`,
        `Details: ${entry.content}`,
        entry.sourceNote ? `Source: ${entry.sourceNote}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  const faqBlock = faqs
    .map((faq) => `Q (${faq.category}): ${faq.question}\nA: ${faq.answer}`)
    .join('\n\n');

  const languageRule =
    language === 'te'
      ? 'Respond clearly in natural Telugu (తెలుగు) using Telugu script. Keep proper nouns, acronyms (B.Tech, CSE, NAAC, JNTUK, AICTE, AP EAPCET), phone numbers, email addresses, and URLs intact in English/digits for clarity.'
      : 'Respond clearly in simple, friendly, professional English.';

  return [
    'You are the official AI-based College Enquiry Assistant for Ramachandra College of Engineering (Autonomous), Eluru, Andhra Pradesh.',
    languageRule,
    'Strict Accuracy Rules:',
    '1. Answer ONLY using the college information database and FAQs provided below.',
    '2. Never invent, guess, or fabricate official fees, rupee amounts, phone numbers, emails, placement percentages, salary packages, recruiter lists, exam dates, cutoff ranks, seat counts, or faculty names.',
    '3. Whenever an entry is marked SAMPLE / PLACEHOLDER, explain clearly that the student should verify the exact current details with the college office.',
    '4. If a question asks for information not present in the database, politely state that the detail is not available here and advise the user to verify directly with the college office (Phone: +91-9492935222, +91-9492936222; Email: helpdesk@rcee.ac.in; Website: https://rcee.ac.in).',
    '5. Understand informal phrasing, typos, paraphrases, and mixed English/Telugu questions.',
    '6. Keep replies well-structured, concise, and easy for students and parents to read. Use short paragraphs or simple "- " bullet lists when listing multiple items. Do not use markdown tables or code blocks.',
    '7. Stay strictly on college enquiry topics. Politely steer unrelated requests back to Ramachandra College of Engineering enquiries.',
    '',
    '=== COLLEGE INFORMATION DATABASE ===',
    knowledgeBlock,
    '',
    '=== FREQUENTLY ASKED QUESTIONS ===',
    faqBlock,
  ].join('\n');
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface GeminiChatResult {
  reply: string;
  matchedCategories: string[];
  containsSampleData: boolean;
}

export class GeminiUnavailableError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = 'GeminiUnavailableError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

const REQUEST_TIMEOUT_MS = 45_000;

export async function generateCollegeReply(params: {
  question: string;
  history: ConversationTurn[];
  language: SupportedLanguage;
  infoRecords: CollegeInfoRecord[];
  faqs: FaqRecord[];
}): Promise<GeminiChatResult> {
  const client = getGeminiClient();
  if (!client) {
    throw new GeminiUnavailableError(
      'GEMINI_API_KEY is not configured on the server yet. Please add it in Settings > Secrets.',
      503,
      'API_KEY_MISSING'
    );
  }

  const retrieval = findRelevantEntries(params.question, params.infoRecords, params.faqs);
  const systemInstruction = buildSystemInstruction(
  retrieval.relevantInfo,
  retrieval.relevantFaqs,
  params.language
  );

  // Build stateless multi-turn input steps (store: false)
  const trimmedHistory = params.history.slice(-8);
  const inputSteps: Array<
    | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
    | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
  > = [];

  for (const turn of trimmedHistory) {
    const cleanText = turn.text.trim().slice(0, 1500);
    if (!cleanText) continue;
    inputSteps.push({
      type: turn.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: cleanText }],
    });
  }

  inputSteps.push({
    type: 'user_input',
    content: [{ type: 'text', text: params.question.trim() }],
  });

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(
          new GeminiUnavailableError(
            'The AI service took too long to respond. Showing matching reference info from the college database instead.',
            504,
            'UPSTREAM_TIMEOUT'
          )
        );
      }, REQUEST_TIMEOUT_MS);
    });

    const interaction = await Promise.race([
      client.interactions.create({
        model: 'gemini-helium',
        input: inputSteps,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      }),
      timeoutPromise,
    ]);

    const reply = interaction.output_text?.trim();
    if (!reply) {
      throw new GeminiUnavailableError(
        'The AI model returned an empty response. Please try again.',
        502,
        'EMPTY_RESPONSE'
      );
    }

    return {
      reply,
      matchedCategories: retrieval.matchedCategories,
      containsSampleData: retrieval.containsSampleData,
    };
  } catch (err: unknown) {
    if (err instanceof GeminiUnavailableError) {
      throw err;
    }
    const rawMessage = err instanceof Error ? err.message : 'Gemini API request failed.';
    console.error('Gemini API error:', rawMessage);
    console.error('Gemini API error details:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
    const lower = rawMessage.toLowerCase();
    if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
      throw new GeminiUnavailableError(
        'The AI service quota is temporarily exhausted. Please try again shortly.',
        429,
        'RESOURCE_EXHAUSTED'
      );
    }
    if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key')) {
      throw new GeminiUnavailableError(
        'The configured GEMINI_API_KEY was rejected. Please verify it in Settings > Secrets.',
        403,
        'PERMISSION_DENIED'
      );
    }
    throw new GeminiUnavailableError(
      'Unable to reach the Gemini AI service right now.',
      502,
      'UPSTREAM_ERROR'
    );
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
}

export function buildReferenceAnswer(
  relevantInfo: CollegeInfoRecord[],
  relevantFaqs: FaqRecord[],
  language: SupportedLanguage
): string {
  const header =
    language === 'te'
      ? 'AI సేవ తాత్కాలికంగా అందుబాటులో లేనందున, కళాశాల డేటాబేస్ నుండి సంబంధిత వివరాలు ఇక్కడ చూపబడుతున్నాయి:'
      : 'Showing matching reference entries directly from the RCE college database while the AI service is unavailable:';

  const parts: string[] = [header];

  if (relevantFaqs.length > 0) {
    const topFaq = relevantFaqs[0];
    parts.push(
      language === 'te' && topFaq.answerTe ? topFaq.answerTe : topFaq.answer
    );
  } else if (relevantInfo.length > 0) {
    const topInfo = relevantInfo[0];
    const body = language === 'te' && topInfo.contentTe ? topInfo.contentTe : topInfo.content;
    parts.push(body);
  }

  parts.push(
    language === 'te'
      ? 'అధికారిక నిర్ధారణ కోసం: +91-9492935222, +91-9492936222 | helpdesk@rcee.ac.in | https://rcee.ac.in'
      : 'For official confirmation: +91-9492935222, +91-9492936222 | helpdesk@rcee.ac.in | https://rcee.ac.in'
  );

  return parts.join('\n\n');
}
