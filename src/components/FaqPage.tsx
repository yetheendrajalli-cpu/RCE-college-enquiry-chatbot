import { useEffect, useState } from 'react';
import { ChevronDown, MessageSquare, Search } from 'lucide-react';
import { fetchFaqs } from '../lib/api';
import { CATEGORY_LABELS_TE, UI_COPY } from '../lib/i18n';
import type { FaqRecord, SupportedLanguage } from '../types/college';

interface FaqPageProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onAskAbout: (question: string) => void;
}

export function FaqPage({ language, onLanguageChange, onAskAbout }: FaqPageProps) {
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = UI_COPY[language];

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchFaqs(undefined, search);
        if (!cancelled) {
          setFaqs(data);
          if (data.length > 0 && openId === null) {
            setOpenId(data[0].id);
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load FAQs.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="bg-[#F6F8FB] min-h-[calc(100vh-4rem)] py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-[Outfit] text-3xl font-bold text-[#0B2240]">
              {language === 'te' ? 'తరచుగా అడిగే ప్రశ్నలు' : 'Frequently Asked Questions'}
            </h1>
            <p className="text-base text-slate-600">
              {language === 'te'
                ? 'విద్యార్థులు మరియు తల్లిదండ్రులు తరచుగా అడిగే సాధారణ ప్రశ్నలకు సమాధానాలు.'
                : 'Quick answers managed by the RCE portal administrator.'}
            </p>
          </div>
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
            role="group"
            aria-label="FAQ language"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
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
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                language === 'te'
                  ? 'bg-white text-[#0B2240] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B2240]'
              }`}
            >
              తెలుగు
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.faqSearchPlaceholder}
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-slate-200 rounded-xl focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none shadow-xs"
          />
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-16 bg-white border border-slate-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-800">
            {error}
          </div>
        ) : faqs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
            <p className="font-[Outfit] text-lg font-semibold text-[#0B2240]">
              {language === 'te' ? 'ప్రశ్నలు కనుగొనబడలేదు' : 'No matching FAQs found'}
            </p>
            <p className="text-sm text-slate-500">
              {language === 'te'
                ? 'మీ ప్రశ్నను నేరుగా చాట్‌బాట్‌లో అడగండి.'
                : 'Try another search term or ask the AI chatbot directly.'}
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden shadow-xs">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              const qText =
                language === 'te' && faq.questionTe ? faq.questionTe : faq.question;
              const aText =
                language === 'te' && faq.answerTe ? faq.answerTe : faq.answer;

              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#0E85B5]">
                        {language === 'te'
                          ? CATEGORY_LABELS_TE[faq.category]
                          : faq.category}
                      </p>
                      <h2 className="font-[Outfit] text-base sm:text-lg font-semibold text-[#0B2240]">
                        {qText}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0B2240]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {aText}
                      </p>
                      <button
                        type="button"
                        onClick={() => onAskAbout(qText)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2240] hover:text-[#0E85B5] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>
                          {language === 'te'
                            ? 'చాట్‌బాట్‌లో అదనపు ప్రశ్న అడగండి'
                            : 'Ask follow-up in Chat'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
