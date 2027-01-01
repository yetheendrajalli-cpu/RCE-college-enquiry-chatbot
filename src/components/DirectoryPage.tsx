import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  Search,
} from 'lucide-react';
import { fetchCollegeInfo } from '../lib/api';
import { CATEGORY_LABELS_TE, UI_COPY } from '../lib/i18n';
import { COLLEGE_CATEGORIES } from '../types/college';
import type { CollegeCategory, CollegeInfoRecord, SupportedLanguage } from '../types/college';

interface DirectoryPageProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  initialCategory: CollegeCategory | 'All';
  onAskAbout: (question: string) => void;
}

export function DirectoryPage({
  language,
  onLanguageChange,
  initialCategory,
  onAskAbout,
}: DirectoryPageProps) {
  const [category, setCategory] = useState<CollegeCategory | 'All'>(initialCategory);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<CollegeInfoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const t = UI_COPY[language];

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchCollegeInfo(category, search);
        if (!cancelled) setItems(data);
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load college directory.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [category, search]);

  const filterTabs: Array<CollegeCategory | 'All'> = ['All', ...COLLEGE_CATEGORIES];

  return (
    <div className="bg-[#F6F8FB] min-h-[calc(100vh-4rem)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-[Outfit] text-3xl font-bold text-[#0B2240]">
              {language === 'te' ? 'కళాశాల సమాచార డైరెక్టరీ' : 'College Information Directory'}
            </h1>
            <p className="text-base text-slate-600">
              {language === 'te'
                ? 'ధృవీకరించబడిన కళాశాల సమాచారం మరియు నమూనా మార్గదర్శకాలను ఇక్కడ శోధించండి.'
                : 'Search structured records powering the enquiry chatbot. Entries clearly indicate verified public facts versus sample notices requiring office confirmation.'}
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
            role="group"
            aria-label="Directory language"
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

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by category">
            {filterTabs.map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B2240] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0B2240]'
                  }`}
                >
                  {language === 'te' ? CATEGORY_LABELS_TE[tab] : tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-48 bg-white border border-slate-200 rounded-xl p-6 animate-pulse space-y-4"
              >
                <div className="h-3 w-28 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-5/6 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-800">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
            <p className="font-[Outfit] text-lg font-semibold text-[#0B2240]">
              {language === 'te' ? 'సమాచారం కనుగొనబడలేదు' : 'No matching records found'}
            </p>
            <p className="text-sm text-slate-500">
              {language === 'te'
                ? 'దయచేసి వేరే పదాలతో శోధించండి లేదా చాట్‌బాట్‌ను అడగండి.'
                : 'Try clearing your search filter or ask our enquiry chatbot directly.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="px-4 py-2 text-sm font-semibold text-[#0B2240] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item) => {
              const isVerified = item.verificationStatus === 'verified';
              const displayTitle =
                language === 'te' && item.titleTe ? item.titleTe : item.title;
              const displayBody =
                language === 'te' && item.contentTe ? item.contentTe : item.content;

              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0E85B5]">
                        {language === 'te'
                          ? CATEGORY_LABELS_TE[item.category]
                          : item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isVerified ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isVerified ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        )}
                        {isVerified ? t.verifiedLabel : t.sampleLabel}
                      </span>
                    </div>

                    <h2 className="font-[Outfit] text-xl font-semibold text-[#0B2240] leading-snug">
                      {displayTitle}
                    </h2>

                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {displayBody}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400 truncate max-w-[65%]">
                      {item.sourceNote || 'RCE Knowledge Base'}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAbout(
                          language === 'te'
                            ? `${displayTitle} గురించి మరింత వివరించండి`
                            : `Tell me more about ${item.title}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2240] hover:text-[#0E85B5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t.askAssistant}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
