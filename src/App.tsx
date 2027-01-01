import { useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import type { AppRoute } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ChatbotPage } from './components/ChatbotPage';
import { DirectoryPage } from './components/DirectoryPage';
import { FaqPage } from './components/FaqPage';
import { AdminPage } from './components/AdminPage';
import { UI_COPY } from './lib/i18n';
import type { ChatMessage, CollegeCategory, SupportedLanguage } from './types/college';

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [directoryCategory, setDirectoryCategory] = useState<CollegeCategory | 'All'>('All');
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);

  // Admin session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  const sessionId = useMemo(() => generateSessionId(), []);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: UI_COPY.en.welcomeMessage,
      timestamp: new Date().toISOString(),
    },
  ]);

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? { ...m, text: UI_COPY[nextLang].welcomeMessage } : m
      )
    );
  };

  const navigateTo = (route: AppRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChat = (prefillQuestion?: string) => {
    if (prefillQuestion) {
      setPendingQuestion(prefillQuestion);
    }
    navigateTo('chat');
  };

  const handleOpenDirectory = (category: CollegeCategory | 'All') => {
    setDirectoryCategory(category);
    navigateTo('directory');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        activeRoute={activeRoute}
        onNavigate={navigateTo}
        language={language}
      />

      <main className="flex-1">
        {activeRoute === 'home' && (
          <HomePage
            language={language}
            onLanguageChange={handleLanguageChange}
            onStartChat={handleStartChat}
            onOpenDirectory={handleOpenDirectory}
          />
        )}

        {activeRoute === 'chat' && (
          <ChatbotPage
            language={language}
            onLanguageChange={handleLanguageChange}
            messages={messages}
            onMessagesChange={setMessages}
            pendingQuestion={pendingQuestion}
            onConsumePendingQuestion={() => setPendingQuestion(null)}
            sessionId={sessionId}
          />
        )}

        {activeRoute === 'directory' && (
          <DirectoryPage
            language={language}
            onLanguageChange={handleLanguageChange}
            initialCategory={directoryCategory}
            onAskAbout={handleStartChat}
          />
        )}

        {activeRoute === 'faq' && (
          <FaqPage
            language={language}
            onLanguageChange={handleLanguageChange}
            onAskAbout={handleStartChat}
          />
        )}

        {activeRoute === 'admin' && (
          <AdminPage
            token={adminToken}
            adminUsername={adminUsername}
            onAuthenticated={(tok, user) => {
              setAdminToken(tok);
              setAdminUsername(user);
            }}
            onLoggedOut={() => {
              setAdminToken(null);
              setAdminUsername(null);
            }}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} language={language} />
    </div>
  );
}
