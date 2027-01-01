import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { UI_COPY } from '../lib/i18n';
import type { AppRoute } from './Navbar';
import type { SupportedLanguage } from '../types/college';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  language: SupportedLanguage;
}

export function Footer({ onNavigate, language }: FooterProps) {
  const t = UI_COPY[language];

  return (
    <footer className="bg-[#0B2240] text-slate-200 border-t border-[#1D4475]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/12">
          {/* College Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-4">
              <CollegeLogo size="md" className="ring-white/25" />
              <div>
                <p className="font-[Outfit] text-lg font-semibold text-white leading-snug">
                  Ramachandra College of Engineering
                </p>
                <p className="text-xs text-slate-300 mt-0.5 tracking-wide">
                  Autonomous · Eluru, Andhra Pradesh
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              {language === 'te'
                ? 'విద్యార్థులు, తల్లిదండ్రులు మరియు సందర్శకులకు కళాశాల వివరాలను సులభంగా అందించే AI ఆధారిత విచారణ పోర్టల్.'
                : 'AI-Based College Enquiry Chatbot portal designed to help students, parents, and visitors find reliable guidance on programs, admissions, placements, and campus facilities.'}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              {language === 'te' ? 'నావిగేషన్' : 'Navigation'}
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              {(
                [
                  ['home', t.nav.home],
                  ['chat', t.nav.chat],
                  ['directory', t.nav.directory],
                  ['faq', t.nav.faq],
                  ['admin', t.nav.admin],
                ] as Array<[AppRoute, string]>
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              {language === 'te' ? 'సంప్రదింపు వివరాలు' : 'Campus Contact'}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C97A16] shrink-0 mt-0.5" />
                <span>
                  NH-16 Bypass Road, Vatluru (V), Eluru, Eluru District, Andhra Pradesh – 534007
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C97A16] shrink-0" />
                <span className="tabular-nums">+91-9492935222, +91-9492936222</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C97A16] shrink-0" />
                <a
                  href="mailto:helpdesk@rcee.ac.in"
                  className="hover:text-white transition-colors"
                >
                  helpdesk@rcee.ac.in
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <ExternalLink className="w-4 h-4 text-[#C97A16] shrink-0" />
                <a
                  href="https://rcee.ac.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  rcee.ac.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Ramachandra College of Engineering, Eluru. AI-Based College Enquiry Chatbot (B.Tech CSE Final-Year Project).
          </p>
          <p>
            Official details should always be confirmed with the college administration office.
          </p>
        </div>
      </div>
    </footer>
  );
}
