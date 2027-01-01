import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  AlertCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { FormattedMessage } from './FormattedMessage';
import { ApiError, sendChatMessage } from '../lib/api';
import { CATEGORY_LABELS_TE, SUGGESTED_QUESTIONS, UI_COPY } from '../lib/i18n';
import type { ChatMessage, SupportedLanguage } from '../types/college';

interface ChatbotPageProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
  pendingQuestion: string | null;
  onConsumePendingQuestion: () => void;
  sessionId: string;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function makeMessageId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ChatbotPage({
  language,
  onLanguageChange,
  messages,
  onMessagesChange,
  pendingQuestion,
  onConsumePendingQuestion,
  sessionId,
}: ChatbotPageProps) {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const t = UI_COPY[language];
  const suggestions = SUGGESTED_QUESTIONS[language];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const submitQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || isSending) return;

    setInput('');

    const userMessage: ChatMessage = {
      id: makeMessageId('user'),
      role: 'user',
      text: question,
      timestamp: new Date().toISOString(),
    };

    const updatedHistory = [...messages, userMessage];
    onMessagesChange(updatedHistory);
    setIsSending(true);

    try {
      const apiHistory = messages
        .filter((m) => m.id !== 'welcome' && !m.error && m.responseMode !== 'fallback')
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      const result = await sendChatMessage({
        message: question,
        history: apiHistory,
        language,
        sessionId,
      });

      const assistantMsg: ChatMessage = {
        id: makeMessageId('bot'),
        role: 'assistant',
        text: result.reply,
        timestamp: new Date().toISOString(),
        matchedCategories: result.matchedCategories,
        responseMode: 'gemini',
        containsSampleData: result.containsSampleData,
      };
      onMessagesChange([...updatedHistory, assistantMsg]);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.payload.fallbackReply) {
        const fallbackMsg: ChatMessage = {
          id: makeMessageId('fallback'),
          role: 'assistant',
          text: err.payload.fallbackReply,
          timestamp: new Date().toISOString(),
          matchedCategories: err.payload.matchedCategories ?? [],
          responseMode: 'fallback',
          containsSampleData: err.payload.containsSampleData,
          error: err.message,
          failedQuery: question,
        };
        onMessagesChange([...updatedHistory, fallbackMsg]);
      } else {
        const errorText =
          err instanceof Error
            ? err.message
            : 'Unable to reach the enquiry assistant right now.';
        const errMsg: ChatMessage = {
          id: makeMessageId('err'),
          role: 'assistant',
          text:
            language === 'te'
              ? 'ప్రస్తుతం ప్రతిస్పందనను పొందడంలో సమస్య ఎదురైంది. దయచేసి మళ్లీ ప్రయత్నించండి లేదా కళాశాల కార్యాలయాన్ని సంప్రదించండి: +91-9492935222, helpdesk@rcee.ac.in.'
              : 'I could not reach the enquiry service right now. Please try again in a moment, or contact the college office directly at +91-9492935222 or helpdesk@rcee.ac.in.',
          timestamp: new Date().toISOString(),
          responseMode: 'fallback',
          error: errorText,
          failedQuery: question,
        };
        onMessagesChange([...updatedHistory, errMsg]);
      }
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    if (pendingQuestion && !isSending) {
      const q = pendingQuestion;
      onConsumePendingQuestion();
      void submitQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(input);
    }
  };

  const handleClearChat = () => {
    onMessagesChange([
      {
        id: 'welcome',
        role: 'assistant',
        text: UI_COPY[language].welcomeMessage,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="bg-[#F6F8FB] min-h-[calc(100vh-4rem)] py-6 lg:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar: College Identity, Language & Suggested Questions */}
          <aside className="order-2 lg:order-1 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
            <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
              <CollegeLogo size="md" />
              <div className="min-w-0">
                <h1 className="font-[Outfit] text-lg font-bold text-[#0B2240] leading-tight">
                  {language === 'te' ? 'RCE విచారణ సహాయకుడు' : 'RCE Enquiry Assistant'}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {language === 'te' ? 'ఏలూరు, ఆంధ్రప్రదేశ్' : 'Eluru, Andhra Pradesh'}
                </p>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                {language === 'te' ? 'భాషను ఎంచుకోండి' : 'Response Language'}
              </p>
              <div
                className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg"
                role="group"
                aria-label="Chatbot language"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'bg-white text-[#0B2240] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B2240]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('te')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    language === 'te'
                      ? 'bg-white text-[#0B2240] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B2240]'
                  }`}
                >
                  తెలుగు
                </button>
              </div>
            </div>

            {/* Suggested Questions */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">
                {t.suggestedHeading}
              </p>
              <div className="space-y-1.5">
                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isSending}
                    onClick={() => void submitQuestion(question)}
                    className="w-full text-left px-3.5 py-2.5 text-sm text-slate-700 bg-[#F6F8FB] hover:bg-[#0B2240] hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed leading-snug"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearChat}</span>
              </button>
              <span className="text-xs text-slate-400 tabular-nums">
                {messages.length} {messages.length === 1 ? 'msg' : 'msgs'}
              </span>
            </div>
          </aside>

          {/* Main Conversation Panel */}
          <section className="order-1 lg:order-2 lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col h-[70vh] min-h-[500px] max-h-[780px] overflow-hidden shadow-xs">
            {/* Chat Panel Header */}
            <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between gap-4 bg-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#0B2240] text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-[Outfit] text-sm font-semibold text-[#0B2240] truncate">
                    {language === 'te'
                      ? 'రామచంద్ర కాలేజ్ ఆఫ్ ఇంజనీరింగ్ చాట్'
                      : 'Ramachandra College of Engineering'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {language === 'te'
                      ? 'తెలుగు & ఇంగ్లీష్ విచారణ సహాయకుడు'
                      : 'Conversational College Enquiry · English & Telugu'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0B2240] hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.clearChat}</span>
              </button>
            </div>

            {/* Messages Thread */}
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-[#FAFBFD]"
              role="log"
              aria-live="polite"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 animate-fade-up ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className="mt-0.5 shrink-0">
                        <CollegeLogo size="sm" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] sm:max-w-[78%] space-y-1.5 ${
                        isUser ? 'items-end' : 'items-start'
                      } flex flex-col`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-3 text-sm sm:text-[15px] ${
                          isUser
                            ? 'bg-[#0B2240] text-white rounded-tr-sm'
                            : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-sm shadow-xs'
                        }`}
                      >
                        <FormattedMessage text={msg.text} inverted={isUser} />
                      </div>

                      {/* Transparent error / reference fallback notice */}
                      {msg.error && (
                        <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 max-w-full">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                          <div className="space-y-1">
                            <p>{msg.error}</p>
                            {msg.failedQuery && (
                              <button
                                type="button"
                                disabled={isSending}
                                onClick={() => void submitQuestion(msg.failedQuery!)}
                                className="inline-flex items-center gap-1 font-semibold text-amber-900 underline underline-offset-2 cursor-pointer disabled:opacity-50"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Retry with AI</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Unboxed metadata footer */}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 px-1">
                        <span className="tabular-nums">{formatTime(msg.timestamp)}</span>
                        {!isUser &&
                          msg.matchedCategories &&
                          msg.matchedCategories.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {language === 'te'
                                  ? msg.matchedCategories
                                      .map(
                                        (cat) =>
                                          CATEGORY_LABELS_TE[
                                            cat as keyof typeof CATEGORY_LABELS_TE
                                          ] || cat
                                      )
                                      .join(', ')
                                  : msg.matchedCategories.join(', ')}
                              </span>
                            </>
                          )}
                        {!isUser && msg.containsSampleData && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-medium">
                              {language === 'te'
                                ? 'కార్యాలయంలో నిర్ధారించండి'
                                : 'Verify current details with office'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isSending && (
                <div className="flex gap-3 items-start animate-fade-up">
                  <CollegeLogo size="sm" />
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-3 shadow-xs">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-2 h-2 rounded-full bg-[#0E85B5] typing-dot" />
                      <span className="w-2 h-2 rounded-full bg-[#0E85B5] typing-dot" />
                      <span className="w-2 h-2 rounded-full bg-[#0E85B5] typing-dot" />
                    </div>
                    <span className="text-xs text-slate-500">{t.typing}</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-1.5"
            >
              <div className="flex items-end gap-3">
                <label htmlFor="chat-question-input" className="sr-only">
                  Ask a college enquiry question
                </label>
                <textarea
                  id="chat-question-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={600}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t.chatPlaceholder}
                  disabled={isSending}
                  className="flex-1 resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none max-h-28 disabled:bg-slate-50"
                />
                <button
                  type="submit"
                  disabled={isSending || input.trim().length === 0}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.send}</span>
                </button>
              </div>
              {input.length >= 480 && (
                <p className="text-[11px] text-slate-500 text-right tabular-nums px-1">
                  {input.length}/600
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
