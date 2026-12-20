import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import {
  ACCENT_THEMES,
  createWhatsAppUrl,
  type AccentTheme,
} from '../data/portfolioData';

interface HeaderProps {
  name: string;
  whatsappNumber: string;
  accentTheme?: AccentTheme;
  isOwner: boolean;
  isAdminOpen: boolean;
  onOpenAdmin: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const SECTION_LINKS = [
  { label: 'Profil', id: 'profil' },
  { label: 'Portofolio', id: 'portofolio' },
  { label: 'Kontak', id: 'kontak' },
];

export const Header: React.FC<HeaderProps> = ({
  name,
  whatsappNumber,
  accentTheme = 'emerald',
  isOwner,
  isAdminOpen,
  onOpenAdmin,
  onNavigateSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const accent = ACCENT_THEMES[accentTheme];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const waUrl = createWhatsAppUrl(
    `Halo ${name}, saya melihat profil portofolio Anda dan ingin berdiskusi tentang proyek.`,
    whatsappNumber
  );

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  const handleAdminClick = () => {
    setMobileOpen(false);
    onOpenAdmin();
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'border-b border-slate-200/70 bg-white/72 backdrop-blur-md dark:border-slate-700/50 dark:bg-[#0D161E]/75'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-6 lg:gap-8">
        {/* Zona 1: Nama */}
        <button
          type="button"
          onClick={() => handleLinkClick('profil')}
          className="max-w-[200px] truncate text-left font-display text-base font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:text-lg dark:text-zinc-50 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
        >
          {name}
        </button>

        {/* Zona 2: Navigasi Profil, Portofolio, Kontak, Dashboard Admin */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 lg:gap-7 dark:text-zinc-400"
        >
          {SECTION_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-current after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </button>
          ))}
          {isOwner && (
            <button
              type="button"
              onClick={handleAdminClick}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-current after:transition-all after:duration-200 ${
                isAdminOpen
                  ? 'font-semibold text-zinc-950 after:w-full dark:text-zinc-50'
                  : 'hover:text-zinc-950 after:w-0 hover:after:w-full dark:hover:text-zinc-50'
              }`}
            >
              Dashboard Admin
            </button>
          )}
        </nav>

        {/* Zona 3: Tombol utama WhatsApp */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden sm:inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 ${accent.buttonBg} ${accent.buttonHover} ${accent.ring}`}
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Chat WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 md:hidden dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-slate-200/70 bg-white/85 px-6 py-4 backdrop-blur-md md:hidden dark:border-slate-700/50 dark:bg-[#0E1821]/90"
        >
          <div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="flex min-h-[44px] w-full items-center text-left text-base font-medium text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
              >
                {link.label}
              </button>
            ))}
            {isOwner && (
              <button
                type="button"
                onClick={handleAdminClick}
                className={`flex min-h-[44px] w-full items-center text-left text-base transition-colors ${
                  isAdminOpen
                    ? 'font-semibold text-zinc-950 dark:text-white'
                    : 'font-medium text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white'
                }`}
              >
                Dashboard Admin
              </button>
            )}
            <div className="pt-4">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${accent.buttonBg} ${accent.buttonHover}`}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat WhatsApp</span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
