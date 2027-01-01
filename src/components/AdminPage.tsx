import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  HelpCircle,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import {
  ApiError,
  clearAdminLogs,
  createFaqEntry,
  createInfoEntry,
  deleteFaqEntry,
  deleteInfoEntry,
  fetchAdminAuthStatus,
  fetchAdminStats,
  fetchCollegeInfo,
  fetchFaqs,
  loginAdmin,
  logoutAdmin,
  setupFirstAdmin,
  updateFaqEntry,
  updateInfoEntry,
} from '../lib/api';
import type { FaqPayload, InfoPayload } from '../lib/api';
import { COLLEGE_CATEGORIES } from '../types/college';
import type {
  AdminAuthStatus,
  AdminStats,
  CollegeCategory,
  CollegeInfoRecord,
  FaqRecord,
  VerificationStatus,
} from '../types/college';

interface AdminPageProps {
  token: string | null;
  adminUsername: string | null;
  onAuthenticated: (token: string, username: string) => void;
  onLoggedOut: () => void;
}

type AdminTab = 'overview' | 'info' | 'faqs' | 'logs';

interface ConfirmState {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

const EMPTY_INFO_FORM: InfoPayload = {
  category: 'Overview',
  title: '',
  titleTe: '',
  content: '',
  contentTe: '',
  verificationStatus: 'sample',
  sourceNote: '',
};

const EMPTY_FAQ_FORM: FaqPayload = {
  category: 'Admissions',
  question: '',
  questionTe: '',
  answer: '',
  answerTe: '',
  displayOrder: 0,
};

export function AdminPage({
  token,
  adminUsername,
  onAuthenticated,
  onLoggedOut,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [usernameInput, setUsernameInput] = useState('admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [infoList, setInfoList] = useState<CollegeInfoRecord[]>([]);
  const [faqList, setFaqList] = useState<FaqRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [infoSearch, setInfoSearch] = useState('');

  // Modal state for College Info
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [editingInfoId, setEditingInfoId] = useState<number | null>(null);
  const [infoForm, setInfoForm] = useState<InfoPayload>(EMPTY_INFO_FORM);
  const [infoModalError, setInfoModalError] = useState<string | null>(null);
  const [savingInfo, setSavingInfo] = useState(false);

  // Modal state for FAQs
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<number | null>(null);
  const [faqForm, setFaqForm] = useState<FaqPayload>(EMPTY_FAQ_FORM);
  const [faqModalError, setFaqModalError] = useState<string | null>(null);
  const [savingFaq, setSavingFaq] = useState(false);

  // Custom confirm dialog (avoids window.confirm)
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmState && !confirmLoading) setConfirmState(null);
        else if (infoModalOpen && !savingInfo) setInfoModalOpen(false);
        else if (faqModalOpen && !savingFaq) setFaqModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, confirmLoading, infoModalOpen, savingInfo, faqModalOpen, savingFaq]);

  const checkStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const status = await fetchAdminAuthStatus(token);
      setAuthStatus(status);
      if (!status.authenticated && token) {
        onLoggedOut();
      }
    } catch {
      setAuthError('Unable to check admin authentication status.');
    } finally {
      setAuthLoading(false);
    }
  }, [token, onLoggedOut]);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  const handleAuthExpiry = useCallback(
    (err: unknown): boolean => {
      if (err instanceof ApiError && err.status === 401) {
        onLoggedOut();
        setStats(null);
        setAuthStatus((prev) =>
          prev ? { ...prev, authenticated: false, username: undefined } : prev
        );
        setAuthError('Your admin session expired. Please sign in again.');
        return true;
      }
      return false;
    },
    [onLoggedOut]
  );

  const loadDashboardData = useCallback(
    async (activeToken: string) => {
      setDataLoading(true);
      setActionError(null);
      try {
        const [statsRes, infoRes, faqRes] = await Promise.all([
          fetchAdminStats(activeToken),
          fetchCollegeInfo(),
          fetchFaqs(),
        ]);
        setStats(statsRes);
        setInfoList(infoRes);
        setFaqList(faqRes);
      } catch (err: unknown) {
        if (!handleAuthExpiry(err)) {
          setActionError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
        }
      } finally {
        setDataLoading(false);
      }
    },
    [handleAuthExpiry]
  );

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      void loadDashboardData(token);
    }
  }, [token, authStatus?.authenticated, loadDashboardData]);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => {
      setActionNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authStatus?.setupRequired) {
      if (passwordInput.length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const result = authStatus?.setupRequired
        ? await setupFirstAdmin(usernameInput, passwordInput)
        : await loginAdmin(usernameInput, passwordInput);
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthenticated(result.token, result.username);
      setAuthStatus({
        setupRequired: false,
        envPasscodeConfigured: authStatus?.envPasscodeConfigured ?? false,
        authenticated: true,
        username: result.username,
      });
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await logoutAdmin(token);
      } catch {
        // Clear local state regardless
      }
    }
    onLoggedOut();
    setStats(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false, username: undefined } : prev));
  };

  const openAddInfo = () => {
    setEditingInfoId(null);
    setInfoForm(EMPTY_INFO_FORM);
    setInfoModalError(null);
    setActionError(null);
    setInfoModalOpen(true);
  };

  const openEditInfo = (item: CollegeInfoRecord) => {
    setEditingInfoId(item.id);
    setInfoForm({
      category: item.category,
      title: item.title,
      titleTe: item.titleTe,
      content: item.content,
      contentTe: item.contentTe,
      verificationStatus: item.verificationStatus,
      sourceNote: item.sourceNote,
    });
    setInfoModalError(null);
    setActionError(null);
    setInfoModalOpen(true);
  };

  const handleSaveInfo = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingInfo(true);
    setInfoModalError(null);
    setActionError(null);
    try {
      if (editingInfoId !== null) {
        await updateInfoEntry(token, editingInfoId, infoForm);
        showNotice('College information entry updated.');
      } else {
        await createInfoEntry(token, infoForm);
        showNotice('New college information entry added.');
      }
      setInfoModalOpen(false);
      await loadDashboardData(token);
    } catch (err: unknown) {
      if (handleAuthExpiry(err)) {
        setInfoModalOpen(false);
      } else {
        setInfoModalError(err instanceof Error ? err.message : 'Could not save entry.');
      }
    } finally {
      setSavingInfo(false);
    }
  };

  const openAddFaq = () => {
    setEditingFaqId(null);
    setFaqForm({ ...EMPTY_FAQ_FORM, displayOrder: faqList.length + 1 });
    setFaqModalError(null);
    setActionError(null);
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: FaqRecord) => {
    setEditingFaqId(faq.id);
    setFaqForm({
      category: faq.category,
      question: faq.question,
      questionTe: faq.questionTe,
      answer: faq.answer,
      answerTe: faq.answerTe,
      displayOrder: faq.displayOrder,
    });
    setFaqModalError(null);
    setActionError(null);
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingFaq(true);
    setFaqModalError(null);
    setActionError(null);
    try {
      if (editingFaqId !== null) {
        await updateFaqEntry(token, editingFaqId, faqForm);
        showNotice('FAQ updated.');
      } else {
        await createFaqEntry(token, faqForm);
        showNotice('New FAQ added.');
      }
      setFaqModalOpen(false);
      await loadDashboardData(token);
    } catch (err: unknown) {
      if (handleAuthExpiry(err)) {
        setFaqModalOpen(false);
      } else {
        setFaqModalError(err instanceof Error ? err.message : 'Could not save FAQ.');
      }
    } finally {
      setSavingFaq(false);
    }
  };

  const filteredInfo = infoList.filter((item) => {
    const q = infoSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q)
    );
  });

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F6F8FB] flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Checking admin session...</div>
      </div>
    );
  }

  // Unauthenticated / First-run Setup View
  if (!token || !authStatus?.authenticated) {
    const isSetup = Boolean(authStatus?.setupRequired);

    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F6F8FB] py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <CollegeLogo size="lg" />
            <div className="space-y-1">
              <h1 className="font-[Outfit] text-2xl font-bold text-[#0B2240]">
                {isSetup ? 'Initial Admin Setup' : 'Admin Portal Sign In'}
              </h1>
              <p className="text-sm text-slate-600">
                {isSetup
                  ? 'Create the administrator account to manage Ramachandra College knowledge entries and FAQs.'
                  : 'Sign in to manage college information, FAQs, and enquiry analytics.'}
              </p>
            </div>
          </div>

          {isSetup && (
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-3.5 text-xs text-sky-900 leading-relaxed flex gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 text-sky-700 mt-0.5" />
              <span>
                First-run setup is active because no admin account has been configured yet. Once submitted, this setup form locks permanently.
              </span>
            </div>
          )}

          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800 flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-username" className="block text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isSetup ? 'At least 8 characters' : 'Enter admin password'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none"
              />
            </div>

            {isSetup && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-sm font-medium text-slate-700"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#0B2240] focus:ring-2 focus:ring-[#0B2240]/15 outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {authSubmitting
                  ? 'Processing...'
                  : isSetup
                  ? 'Create Admin Account'
                  : 'Sign In'}
              </span>
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400">
            Session tokens are kept strictly in memory and cleared on sign out or refresh.
          </p>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard Workspace
  const maxCategoryCount =
    stats && stats.topCategories.length > 0
      ? Math.max(...stats.topCategories.map((c) => c.count), 1)
      : 1;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F8FB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <CollegeLogo size="sm" />
              <div className="min-w-0">
                <p className="font-[Outfit] text-sm font-bold text-[#0B2240] truncate">
                  Admin Dashboard
                </p>
                <p className="text-xs text-slate-500 truncate">
                  Signed in as {adminUsername || authStatus.username}
                </p>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Admin sections">
              {(
                [
                  ['overview', 'Overview', BarChart3],
                  ['info', 'College Info', BookOpen],
                  ['faqs', 'Manage FAQs', HelpCircle],
                  ['logs', 'Enquiry Logs', Database],
                ] as Array<[AdminTab, string, typeof BarChart3]>
              ).map(([id, label, Icon]) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setActionError(null);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B2240] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-9 space-y-6">
            {actionNotice && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{actionNotice}</span>
              </div>
            )}

            {actionError && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* OVERVIEW TAB */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-[Outfit] text-2xl font-bold text-[#0B2240]">
                    Dashboard Overview
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Live summary of the RCE SQLite knowledge base and student enquiries.
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Knowledge Entries',
                      value: stats?.totalInfoEntries ?? 0,
                      sub: `${stats?.verifiedEntries ?? 0} verified · ${stats?.sampleEntries ?? 0} sample`,
                    },
                    {
                      label: 'Active FAQs',
                      value: stats?.totalFaqs ?? 0,
                      sub: 'Bilingual ready',
                    },
                    {
                      label: 'Total Enquiries',
                      value: stats?.totalEnquiries ?? 0,
                      sub: `${stats?.geminiEnquiries ?? 0} AI · ${stats?.fallbackEnquiries ?? 0} ref`,
                    },
                    {
                      label: 'Language Split',
                      value: `${stats?.enquiriesByLanguage.en ?? 0}/${stats?.enquiriesByLanguage.te ?? 0}`,
                      sub: 'English / Telugu',
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5"
                    >
                      <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                      <p className="font-[Outfit] text-3xl font-bold text-[#0B2240] tabular-nums">
                        {kpi.value}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Top Categories Bar Chart */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="font-[Outfit] text-lg font-semibold text-[#0B2240]">
                      Most Enquired Categories
                    </h2>
                    {!stats || stats.topCategories.length === 0 ? (
                      <p className="text-sm text-slate-500 py-8 text-center">
                        No enquiry data recorded yet. Send a question in the Chatbot to see live category counts here.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {stats.topCategories.map((row) => (
                          <div key={row.category} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-medium">
                              <span className="text-slate-700">{row.category}</span>
                              <span className="text-slate-500 tabular-nums">{row.count}</span>
                            </div>
                            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#0E85B5] rounded-full transition-all duration-300"
                                style={{
                                  width: `${Math.max(8, (row.count / maxCategoryCount) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="font-[Outfit] text-lg font-semibold text-[#0B2240]">
                      Knowledge Management
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Every entry added or updated here is saved immediately in SQLite and automatically supplied to the Gemini AI chatbot on subsequent student questions.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <button
                        type="button"
                        onClick={openAddInfo}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add College Info</span>
                      </button>
                      <button
                        type="button"
                        onClick={openAddFaq}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B2240] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add FAQ</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* COLLEGE INFO MANAGER TAB */}
            {tab === 'info' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-[Outfit] text-2xl font-bold text-[#0B2240]">
                      College Information Database
                    </h1>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Add, edit, or delete verified and placeholder institutional entries.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddInfo}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 self-start"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Entry</span>
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={infoSearch}
                    onChange={(e) => setInfoSearch(e.target.value)}
                    placeholder="Search entries by title, category, or text..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:border-[#0B2240] outline-none"
                  />
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Title</th>
                          <th className="px-4 py-3">Verification</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dataLoading ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                              Loading entries...
                            </td>
                          </tr>
                        ) : filteredInfo.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                              No matching college information entries found.
                            </td>
                          </tr>
                        ) : (
                          filteredInfo.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3 font-medium text-[#0E85B5] whitespace-nowrap">
                                {item.category}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#0B2240]">{item.title}</p>
                                <p className="text-xs text-slate-500 line-clamp-1 max-w-md mt-0.5">
                                  {item.content}
                                </p>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-xs">
                                <span
                                  className={`font-medium ${
                                    item.verificationStatus === 'verified'
                                      ? 'text-emerald-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  {item.verificationStatus === 'verified'
                                    ? 'Verified'
                                    : 'Sample / Verify'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditInfo(item)}
                                    className="p-2 text-slate-600 hover:text-[#0B2240] hover:bg-slate-100 rounded-md cursor-pointer"
                                    aria-label={`Edit ${item.title}`}
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmState({
                                        title: 'Delete Information Entry',
                                        description: `Are you sure you want to permanently remove "${item.title}"?`,
                                        onConfirm: async () => {
                                          await deleteInfoEntry(token, item.id);
                                          showNotice('Entry deleted.');
                                          await loadDashboardData(token);
                                        },
                                      })
                                    }
                                    className="p-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                                    aria-label={`Delete ${item.title}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* FAQ MANAGER TAB */}
            {tab === 'faqs' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-[Outfit] text-2xl font-bold text-[#0B2240]">
                      Manage Frequently Asked Questions
                    </h1>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Control the bilingual FAQs displayed to visitors and referenced by the chatbot.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddFaq}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 self-start"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add FAQ</span>
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {faqList.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No FAQs added yet.
                    </div>
                  ) : (
                    faqList.map((faq) => (
                      <div
                        key={faq.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <p className="text-xs font-medium text-slate-500">
                            <span className="text-[#0E85B5] font-semibold">{faq.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="tabular-nums">Order {faq.displayOrder}</span>
                          </p>
                          <h3 className="font-[Outfit] text-base font-semibold text-[#0B2240]">
                            {faq.question}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditFaq(faq)}
                            className="p-2 text-slate-600 hover:text-[#0B2240] hover:bg-slate-100 rounded-md cursor-pointer"
                            aria-label={`Edit FAQ ${faq.question}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({
                                title: 'Delete FAQ',
                                description: `Delete the question "${faq.question}"?`,
                                onConfirm: async () => {
                                  await deleteFaqEntry(token, faq.id);
                                  showNotice('FAQ deleted.');
                                  await loadDashboardData(token);
                                },
                              })
                            }
                            className="p-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                            aria-label={`Delete FAQ ${faq.question}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ENQUIRY LOGS TAB */}
            {tab === 'logs' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-[Outfit] text-2xl font-bold text-[#0B2240]">
                      Recent Enquiry Statistics & Logs
                    </h1>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Anonymized recent student questions recorded in SQLite (latest 50 entries).
                    </p>
                  </div>
                  {stats && stats.recentEnquiries.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          title: 'Clear Enquiry Logs',
                          description:
                            'Are you sure you want to delete all recorded enquiry logs? This cannot be undone.',
                          onConfirm: async () => {
                            const count = await clearAdminLogs(token);
                            showNotice(`Cleared ${count} enquiry log entries.`);
                            await loadDashboardData(token);
                          },
                        })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer transition-colors self-start"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Clear Logs</span>
                    </button>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Question</th>
                          <th className="px-4 py-3">Categories</th>
                          <th className="px-4 py-3">Language</th>
                          <th className="px-4 py-3">Mode</th>
                          <th className="px-4 py-3 text-right">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {!stats || stats.recentEnquiries.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                              No student enquiries have been logged yet.
                            </td>
                          </tr>
                        ) : (
                          stats.recentEnquiries.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3 text-slate-800 max-w-sm">
                                {log.question}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600">
                                {log.matchedCategories.length > 0
                                  ? log.matchedCategories.join(', ')
                                  : 'General'}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                {log.language === 'te' ? 'Telugu' : 'English'}
                              </td>
                              <td className="px-4 py-3 text-xs whitespace-nowrap">
                                <span
                                  className={
                                    log.responseMode === 'gemini'
                                      ? 'text-emerald-700 font-medium'
                                      : 'text-amber-700 font-medium'
                                  }
                                >
                                  {log.responseMode === 'gemini' ? 'Gemini AI' : 'DB Fallback'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-500 text-right tabular-nums whitespace-nowrap">
                                {log.createdAt}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit College Info Modal */}
      {infoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h2 className="font-[Outfit] text-xl font-bold text-[#0B2240]">
                {editingInfoId !== null ? 'Edit College Information' : 'Add College Information'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModalOpen(false)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {infoModalError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{infoModalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveInfo} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="info-category" className="text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    id="info-category"
                    value={infoForm.category}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        category: e.target.value as CollegeCategory,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {COLLEGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="info-verification"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Verification Status
                  </label>
                  <select
                    id="info-verification"
                    value={infoForm.verificationStatus}
                    onChange={(e) =>
                      setInfoForm((prev) => ({
                        ...prev,
                        verificationStatus: e.target.value as VerificationStatus,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="verified">Verified Public Info</option>
                    <option value="sample">Sample / Verify with Office</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="info-title" className="text-xs font-semibold text-slate-700">
                  Title (English)
                </label>
                <input
                  id="info-title"
                  type="text"
                  required
                  value={infoForm.title}
                  onChange={(e) => setInfoForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Title (Telugu — Optional)
                </label>
                <input
                  type="text"
                  value={infoForm.titleTe}
                  onChange={(e) => setInfoForm((prev) => ({ ...prev, titleTe: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Content (English)</label>
                <textarea
                  rows={4}
                  required
                  value={infoForm.content}
                  onChange={(e) => setInfoForm((prev) => ({ ...prev, content: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Content (Telugu — Optional)
                </label>
                <textarea
                  rows={3}
                  value={infoForm.contentTe}
                  onChange={(e) => setInfoForm((prev) => ({ ...prev, contentTe: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Source Note (Optional)
                </label>
                <input
                  type="text"
                  value={infoForm.sourceNote}
                  onChange={(e) =>
                    setInfoForm((prev) => ({ ...prev, sourceNote: e.target.value }))
                  }
                  placeholder="e.g., Official circular 2026 or rcee.ac.in"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setInfoModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingInfo}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] disabled:bg-slate-400 rounded-lg cursor-pointer"
                >
                  {savingInfo ? 'Saving...' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit FAQ Modal */}
      {faqModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h2 className="font-[Outfit] text-xl font-bold text-[#0B2240]">
                {editingFaqId !== null ? 'Edit FAQ' : 'Add FAQ'}
              </h2>
              <button
                type="button"
                onClick={() => setFaqModalOpen(false)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {faqModalError && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-xs text-red-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{faqModalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveFaq} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="faq-category" className="text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    id="faq-category"
                    value={faqForm.category}
                    onChange={(e) =>
                      setFaqForm((prev) => ({
                        ...prev,
                        category: e.target.value as CollegeCategory,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {COLLEGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="faq-order" className="text-xs font-semibold text-slate-700">
                    Display Order
                  </label>
                  <input
                    id="faq-order"
                    type="number"
                    min={0}
                    max={999}
                    value={faqForm.displayOrder}
                    onChange={(e) =>
                      setFaqForm((prev) => ({
                        ...prev,
                        displayOrder: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="faq-question" className="text-xs font-semibold text-slate-700">
                  Question (English)
                </label>
                <input
                  id="faq-question"
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm((prev) => ({ ...prev, question: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Question (Telugu — Optional)
                </label>
                <input
                  type="text"
                  value={faqForm.questionTe}
                  onChange={(e) =>
                    setFaqForm((prev) => ({ ...prev, questionTe: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Answer (English)</label>
                <textarea
                  rows={4}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm((prev) => ({ ...prev, answer: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Answer (Telugu — Optional)
                </label>
                <textarea
                  rows={3}
                  value={faqForm.answerTe}
                  onChange={(e) => setFaqForm((prev) => ({ ...prev, answerTe: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFaq}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] disabled:bg-slate-400 rounded-lg cursor-pointer"
                >
                  {savingFaq ? 'Saving...' : 'Save FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="font-[Outfit] text-lg font-bold text-[#0B2240]">
              {confirmState.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{confirmState.description}</p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={confirmLoading}
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmLoading}
                onClick={async () => {
                  const action = confirmState.onConfirm;
                  setConfirmLoading(true);
                  try {
                    await action();
                    setConfirmState(null);
                  } catch (err: unknown) {
                    setConfirmState(null);
                    if (!handleAuthExpiry(err)) {
                      setActionError(err instanceof Error ? err.message : 'Action failed.');
                    }
                  } finally {
                    setConfirmLoading(false);
                  }
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 disabled:bg-red-400 rounded-lg cursor-pointer"
              >
                {confirmLoading ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
