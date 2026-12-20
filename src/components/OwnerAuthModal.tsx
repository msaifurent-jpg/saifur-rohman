import React, { useEffect, useState } from 'react';
import { Lock, LogIn, ShieldAlert, X } from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isVerifiedOwner } from '../firebase';
import { ACCENT_THEMES, type AccentTheme } from '../data/portfolioData';

interface OwnerAuthModalProps {
  isOpen: boolean;
  accentTheme?: AccentTheme;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const OwnerAuthModal: React.FC<OwnerAuthModalProps> = ({
  isOpen,
  accentTheme = 'emerald',
  onClose,
  onAuthenticated,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const accent = ACCENT_THEMES[accentTheme];

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg('');
      setLoading(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      if (!isVerifiedOwner(credential.user)) {
        await signOut(auth);
        setErrorMsg(
          'Akun Google ini tidak memiliki izin akses. Fitur edit dan Dashboard Admin hanya tersedia untuk pemilik portofolio.'
        );
        return;
      }
      onAuthenticated();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Jendela login diblokir browser. Izinkan pop-up lalu coba lagi.');
      } else {
        setErrorMsg('Gagal masuk dengan Google. Silakan coba beberapa saat lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      onClick={onClose}
    >
      <div
        className="animate-panel-in relative w-full max-w-sm rounded-2xl border border-white/80 bg-white p-6 text-zinc-950 shadow-2xl dark:border-zinc-800 dark:bg-[#111921] dark:text-zinc-50"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela masuk pemilik"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2
          id="owner-auth-title"
          className="mt-4 font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          Akses Pemilik
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Masuk dengan akun Google pemilik untuk membuka pengaturan dan memperbarui isi
          halaman portofolio ini.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-[#111921] ${accent.buttonBg} ${accent.buttonHover} ${accent.ring}`}
        >
          <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loading ? 'Memverifikasi akun...' : 'Masuk dengan Google'}</span>
        </button>

        <p className="mt-3 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
          Pengunjung dan klien hanya dapat melihat tampilan portofolio.
        </p>
      </div>
    </div>
  );
};
