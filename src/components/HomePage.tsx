import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  GraduationCap,
  Home as HomeIcon,
  Landmark,
  MessageSquare,
  Microscope,
  Phone,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { CATEGORY_LABELS_TE, SUGGESTED_QUESTIONS, UI_COPY } from '../lib/i18n';
import type { CollegeCategory, SupportedLanguage } from '../types/college';

interface HomePageProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onStartChat: (prefillQuestion?: string) => void;
  onOpenDirectory: (category: CollegeCategory | 'All') => void;
}

const INFO_HIGHLIGHTS: Array<{
  category: CollegeCategory;
  titleEn: string;
  titleTe: string;
  descEn: string;
  descTe: string;
  metaEn: string;
  metaTe: string;
  icon: typeof GraduationCap;
}> = [
  {
    category: 'Admissions',
    titleEn: 'Admissions & Entry Pathways',
    titleTe: 'ప్రవేశాలు మరియు అర్హతలు',
    descEn:
      'Guidance on B.Tech, M.Tech, MBA, and BBA entry pathways including AP EAPCET, AP ECET, AP PGECET, and AP ICET counselling.',
    descTe:
      'AP EAPCET, AP ECET, AP PGECET మరియు AP ICET కౌన్సెలింగ్ ద్వారా B.Tech, M.Tech, MBA, BBA ప్రవేశాల మార్గదర్శకం.',
    metaEn: 'Admissions · Verify Dates',
    metaTe: 'ప్రవేశాలు · తేదీలు నిర్ధారించండి',
    icon: GraduationCap,
  },
  {
    category: 'Courses',
    titleEn: 'Courses & Specializations',
    titleTe: 'కోర్సులు మరియు స్పెషలైజేషన్లు',
    descEn:
      'Explore CSE, AI & ML, AI & DS, IoT, Cyber Security, ECE, EEE, Mechanical, Civil, M.Tech, MBA, and BBA programs.',
    descTe:
      'CSE, AI & ML, AI & DS, IoT, సైబర్ సెక్యూరిటీ, ECE, EEE, మెకానికల్, సివిల్, M.Tech, MBA మరియు BBA కోర్సులు.',
    metaEn: 'UG & PG · Public Listing',
    metaTe: 'UG & PG · అధికారిక జాబితా',
    icon: BookOpen,
  },
  {
    category: 'Placements',
    titleEn: 'Training & Placements',
    titleTe: 'శిక్షణ మరియు ప్లేస్‌మెంట్స్',
    descEn:
      'Learn about the Training & Placement Cell, aptitude preparation, skill readiness, and how to request official batch reports.',
    descTe:
      'ట్రైనింగ్ & ప్లేస్‌మెంట్ సెల్, ఆప్టిట్యూడ్ శిక్షణ మరియు అధికారిక నివేదికల వివరాలను తెలుసుకోండి.',
    metaEn: 'Career Cell · Office Verified',
    metaTe: 'కెరీర్ సెల్ · కార్యాలయ ధృవీకరణ',
    icon: Briefcase,
  },
  {
    category: 'Contact',
    titleEn: 'Campus & Contact Desk',
    titleTe: 'క్యాంపస్ మరియు సంప్రదింపు',
    descEn:
      'Find the NH-16 Bypass Road Vatluru campus address, official helpdesk phone numbers, email, and website links.',
    descTe:
      'వట్లూరు NH-16 బైపాస్ రోడ్ క్యాంపస్ చిరునామా, ఫోన్ నంబర్లు, ఇమెయిల్ మరియు వెబ్‌సైట్ వివరాలు.',
    metaEn: 'Verified Public Info',
    metaTe: 'ధృవీకరించిన సమాచారం',
    icon: Phone,
  },
];

const POPULAR_CATEGORIES: Array<{
  category: CollegeCategory;
  labelEn: string;
  questionEn: string;
  questionTe: string;
  icon: typeof Building2;
}> = [
  {
    category: 'Courses',
    labelEn: 'Courses',
    questionEn: 'What courses are available?',
    questionTe: 'కళాశాలలో ఏ కోర్సులు అందుబాటులో ఉన్నాయి?',
    icon: BookOpen,
  },
  {
    category: 'Admissions',
    labelEn: 'Admissions',
    questionEn: 'How can I apply for admission?',
    questionTe: 'ప్రవేశానికి నేను ఎలా దరఖాస్తు చేయాలి?',
    icon: GraduationCap,
  },
  {
    category: 'Fees',
    labelEn: 'Fee Structure',
    questionEn: 'What is the fee structure?',
    questionTe: 'ఫీజు వివరాలు ఏమిటి?',
    icon: Wallet,
  },
  {
    category: 'Departments',
    labelEn: 'Departments',
    questionEn: 'What departments are available?',
    questionTe: 'కళాశాలలో ఏ విభాగాలు ఉన్నాయి?',
    icon: Building2,
  },
  {
    category: 'Placements',
    labelEn: 'Placements',
    questionEn: 'Does the college provide placement assistance?',
    questionTe: 'కళాశాల ప్లేస్‌మెంట్ సహాయం అందిస్తుందా?',
    icon: Briefcase,
  },
  {
    category: 'Scholarships',
    labelEn: 'Scholarships',
    questionEn: 'What scholarship options are available?',
    questionTe: 'స్కాలర్‌షిప్ వివరాలు ఏమిటి?',
    icon: Landmark,
  },
  {
    category: 'Laboratories',
    labelEn: 'Laboratories',
    questionEn: 'What laboratories are available?',
    questionTe: 'కళాశాలలో ఎలాంటి ల్యాబ్‌లు ఉన్నాయి?',
    icon: Microscope,
  },
  {
    category: 'Hostel',
    labelEn: 'Hostel',
    questionEn: 'Tell me about hostel facilities.',
    questionTe: 'హాస్టల్ సౌకర్యాల గురించి చెప్పండి.',
    icon: HomeIcon,
  },
  {
    category: 'Transportation',
    labelEn: 'Transport',
    questionEn: 'Is college bus transportation available?',
    questionTe: 'కళాశాల బస్సు రవాణా సౌకర్యం ఉందా?',
    icon: Bus,
  },
  {
    category: 'Examinations',
    labelEn: 'Examinations',
    questionEn: 'How do autonomous examinations work?',
    questionTe: 'స్వయం ప్రతిపత్తి పరీక్షల విధానం ఎలా ఉంటుంది?',
    icon: ShieldCheck,
  },
];

export function HomePage({
  language,
  onLanguageChange,
  onStartChat,
  onOpenDirectory,
}: HomePageProps) {
  const t = UI_COPY[language];
  const quickQuestions = SUGGESTED_QUESTIONS[language].slice(0, 4);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#F4F7FB] via-white to-white border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          {/* Language Segmented Control placed cleanly above hero headline */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <p className="text-sm font-medium text-[#1D4475] tracking-normal">
              {t.locationLine}
            </p>
            <div
              className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
              role="group"
              aria-label="Select display language"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === 'te'
                    ? 'bg-white text-[#0B2240] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B2240]'
                }`}
              >
                తెలుగు
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6 animate-fade-up">
              <div className="space-y-4">
                <h1 className="font-[Outfit] font-bold tracking-tight text-[#0B2240] text-[clamp(2.15rem,4vw,3.5rem)] leading-[1.12] max-w-2xl">
                  {t.hero.heading}
                </h1>
                <p className="font-[Outfit] text-xl sm:text-2xl font-medium text-[#C97A16]">
                  {t.hero.subtitle}
                </p>
                <p className="text-base text-slate-600 leading-relaxed max-w-[62ch]">
                  {t.hero.intro}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onStartChat()}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDirectory('All')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B2240] hover:text-[#0E85B5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.hero.secondaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Identity & Quick Enquiry Panel */}
            <div className="lg:col-span-5 flex flex-col animate-fade-up">
              <div className="h-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col items-center text-center justify-between gap-6">
                <div className="flex flex-col items-center gap-4">
                  <CollegeLogo size="xl" className="ring-2 ring-[#0B2240]/10 shadow-md" />
                  <div className="space-y-1">
                    <h2 className="font-[Outfit] text-xl font-bold text-[#0B2240]">
                      {t.collegeFullName}
                    </h2>
                    <p className="text-xs font-medium text-slate-500">
                      NAAC A+ · AICTE Approved · JNTUK Affiliated
                    </p>
                  </div>
                </div>

                <div className="w-full pt-5 border-t border-slate-100 text-left space-y-2.5">
                  <p className="text-xs font-semibold text-slate-500">
                    {language === 'te' ? 'త్వరిత ప్రశ్నలు' : 'Try asking right now'}
                  </p>
                  <div className="space-y-2">
                    {quickQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => onStartChat(question)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm text-slate-700 bg-[#F6F8FB] hover:bg-[#0B2240] hover:text-white rounded-lg transition-colors cursor-pointer group"
                      >
                        <span className="truncate">{question}</span>
                        <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-white transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Institutional Snapshot Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {t.stats.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="font-[Outfit] text-2xl sm:text-3xl font-bold text-[#0B2240] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* College Information Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-10 space-y-2">
          <h2 className="font-[Outfit] text-2xl sm:text-3xl font-bold text-[#0B2240]">
            {t.infoSectionTitle}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">{t.infoSectionDesc}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {INFO_HIGHLIGHTS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.category}
                type="button"
                onClick={() => onOpenDirectory(card.category)}
                className="text-left bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 card-lift hover:border-[#0B2240]/30 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-lg bg-[#0B2240]/6 text-[#0B2240] flex items-center justify-center group-hover:bg-[#0B2240] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500">
                      {language === 'te' ? card.metaTe : card.metaEn}
                    </p>
                    <h3 className="font-[Outfit] text-lg font-semibold text-[#0B2240] leading-snug">
                      {language === 'te' ? card.titleTe : card.titleEn}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {language === 'te' ? card.descTe : card.descEn}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E85B5] group-hover:text-[#0B2240] transition-colors">
                  <span>{language === 'te' ? 'వివరాలు చూడండి' : 'Explore details'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Enquiry Categories */}
      <section className="bg-[#F6F8FB] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-[Outfit] text-2xl sm:text-3xl font-bold text-[#0B2240]">
                {t.categoriesTitle}
              </h2>
              <p className="text-base text-slate-600">{t.categoriesDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onStartChat()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2240] hover:text-[#0E85B5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{language === 'te' ? 'పూర్తి చాట్ తెరవండి' : 'Open full assistant'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {POPULAR_CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    onStartChat(language === 'te' ? item.questionTe : item.questionEn)
                  }
                  className="bg-white border border-slate-200 rounded-xl p-4 text-left flex items-center gap-3.5 card-lift hover:border-[#0E85B5] cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#F6F8FB] text-[#0E85B5] flex items-center justify-center shrink-0 group-hover:bg-[#0E85B5] group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-[#0B2240] truncate">
                    {language === 'te'
                      ? CATEGORY_LABELS_TE[item.category]
                      : item.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
