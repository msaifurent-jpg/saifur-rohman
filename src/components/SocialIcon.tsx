import React from 'react';
import { Globe } from 'lucide-react';

interface SocialIconProps {
  label: string;
  href?: string;
  className?: string;
}

export function getSocialHoverClass(label: string, href = ''): string {
  const key = `${label} ${href}`.toLowerCase();
  if (key.includes('instagram')) {
    return 'hover:border-[#E1306C]/40 hover:bg-[#E1306C]/10 hover:text-[#E1306C] dark:hover:text-[#F472B6]';
  }
  if (key.includes('behance')) {
    return 'hover:border-[#1769FF]/40 hover:bg-[#1769FF]/10 hover:text-[#1769FF] dark:hover:text-[#60A5FA]';
  }
  if (key.includes('linkedin')) {
    return 'hover:border-[#0A66C2]/40 hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] dark:hover:text-[#60A5FA]';
  }
  if (key.includes('vimeo')) {
    return 'hover:border-[#1AB7EA]/40 hover:bg-[#1AB7EA]/10 hover:text-[#0284C7] dark:hover:text-[#38BDF8]';
  }
  if (key.includes('youtube') || key.includes('youtu.be')) {
    return 'hover:border-[#FF0000]/40 hover:bg-[#FF0000]/10 hover:text-[#DC2626] dark:hover:text-[#F87171]';
  }
  if (key.includes('tiktok')) {
    return 'hover:border-zinc-900/35 hover:bg-zinc-900/10 hover:text-zinc-950 dark:hover:border-white/30 dark:hover:bg-white/10 dark:hover:text-white';
  }
  if (key.includes('facebook') || key.includes('fb.com')) {
    return 'hover:border-[#1877F2]/40 hover:bg-[#1877F2]/10 hover:text-[#1877F2] dark:hover:text-[#60A5FA]';
  }
  if (key.includes('twitter') || key.includes('x.com') || key.trim() === 'x') {
    return 'hover:border-zinc-900/35 hover:bg-zinc-900/10 hover:text-zinc-950 dark:hover:border-white/30 dark:hover:bg-white/10 dark:hover:text-white';
  }
  if (key.includes('github')) {
    return 'hover:border-zinc-900/35 hover:bg-zinc-900/10 hover:text-zinc-950 dark:hover:border-white/30 dark:hover:bg-white/10 dark:hover:text-white';
  }
  if (key.includes('dribbble')) {
    return 'hover:border-[#EA4C89]/40 hover:bg-[#EA4C89]/10 hover:text-[#EA4C89] dark:hover:text-[#F472B6]';
  }
  if (key.includes('whatsapp') || key.includes('wa.me')) {
    return 'hover:border-[#15803D]/40 hover:bg-[#15803D]/10 hover:text-[#15803D] dark:hover:text-[#4ADE80]';
  }
  return 'hover:border-zinc-400 hover:bg-white hover:text-zinc-950 dark:hover:border-white/30 dark:hover:bg-white/10 dark:hover:text-white';
}

export const SocialIcon: React.FC<SocialIconProps> = ({
  label,
  href = '',
  className = 'h-[18px] w-[18px]',
}) => {
  const key = `${label} ${href}`.toLowerCase();

  if (key.includes('instagram')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.6" cy="6.4" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes('behance')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M9.6 11.4c1-.5 1.5-1.4 1.5-2.5 0-2.1-1.6-3.1-3.9-3.1H2.3v12.4h5.1c2.5 0 4.3-1.2 4.3-3.7 0-1.6-.8-2.7-2.1-3.1ZM4.7 7.8h2.2c1.1 0 1.8.4 1.8 1.4 0 .9-.7 1.4-1.7 1.4H4.7V7.8Zm2.4 8.3H4.7v-3.5h2.5c1.3 0 2 .5 2 1.8 0 1.2-.8 1.7-2.1 1.7Zm12.4-9.6h-4.7V8h4.7V6.5Zm-2.3 2.5c-2.6 0-4.4 1.9-4.4 4.7 0 2.9 1.7 4.7 4.5 4.7 2.1 0 3.6-1 4.1-2.8h-2.2c-.3.7-1 1-1.8 1-1.4 0-2.2-.8-2.3-2.3h6.5c.1-3.1-1.4-5.3-4.4-5.3Zm-2 3.7c.1-1.2.9-1.9 2-1.9 1.2 0 1.9.7 2 1.9h-4Z" />
      </svg>
    );
  }

  if (key.includes('linkedin')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M6.9 8.9a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6ZM5.3 10.4h3.2v8.8H5.3v-8.8Zm5.1 0h3.1v1.2h.04c.43-.8 1.49-1.64 3.06-1.64 3.27 0 3.88 2.1 3.88 4.83v4.41h-3.22v-3.91c0-.93-.02-2.13-1.33-2.13-1.34 0-1.54 1.02-1.54 2.06v3.98h-3.19v-8.8Z" />
      </svg>
    );
  }

  if (key.includes('vimeo')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M21.4 7.7c-.1 2.1-1.6 5-4.4 8.6-2.9 3.8-5.4 5.7-7.4 5.7-1.3 0-2.3-1.2-3.2-3.5l-1.7-6.3c-.6-2.3-1.3-3.5-2.1-3.5-.2 0-.7.3-1.7 1L0 8.5c1.1-.9 2.1-1.9 3.2-2.8 1.4-1.2 2.5-1.9 3.2-2 1.7-.2 2.7 1 3.1 3.4.4 2.6.7 4.2.9 4.8.5 2.2 1 3.3 1.6 3.3.5 0 1.2-.7 2.1-2.2.9-1.5 1.4-2.6 1.5-3.4.1-1.3-.4-1.9-1.5-1.9-.5 0-1.1.1-1.7.4 1.1-3.7 3.3-5.5 6.4-5.4 2.3.1 3.4 1.6 3.3 4.5Z" />
      </svg>
    );
  }

  if (key.includes('youtube') || key.includes('youtu.be')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M21.6 7.2a2.6 2.6 0 0 0-1.83-1.84C18.15 4.9 12 4.9 12 4.9s-6.15 0-7.77.46A2.6 2.6 0 0 0 2.4 7.2C2 8.83 2 12 2 12s0 3.17.4 4.8a2.6 2.6 0 0 0 1.83 1.84c1.62.46 7.77.46 7.77.46s6.15 0 7.77-.46a2.6 2.6 0 0 0 1.83-1.84c.4-1.63.4-4.8.4-4.8s0-3.17-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
      </svg>
    );
  }

  if (key.includes('tiktok')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19.3 8.2a4.9 4.9 0 0 1-3.1-1.1v6.2a5.5 5.5 0 1 1-4.8-5.45v2.8a2.75 2.75 0 1 0 2 2.65V3.5h2.8a4.9 4.9 0 0 0 3.1 2.9v1.8Z" />
      </svg>
    );
  }

  if (key.includes('facebook') || key.includes('fb.com')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M13.5 21v-7.9h2.65l.4-3.1H13.5V8c0-.9.25-1.5 1.53-1.5h1.64V3.73A21 21 0 0 0 14.3 3.6c-2.36 0-3.98 1.44-3.98 4.08V10H7.65v3.1h2.67V21h3.18Z" />
      </svg>
    );
  }

  if (key.includes('twitter') || key.includes('x.com') || key.trim() === 'x') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18.2 3.5h2.9l-6.33 7.23 7.45 9.77h-5.84l-4.57-5.98-5.23 5.98H3.67l6.77-7.74L3.3 3.5h5.98l4.13 5.46L18.2 3.5Zm-1.02 15.27h1.6L8.4 5.14H6.68l10.5 13.63Z" />
      </svg>
    );
  }

  if (key.includes('github')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2.3a9.7 9.7 0 0 0-3.07 18.9c.49.1.66-.2.66-.46v-1.6c-2.7.59-3.27-1.3-3.27-1.3-.44-1.12-1.08-1.42-1.08-1.42-.88-.6.07-.59.07-.59.98.07 1.49 1 1.49 1 .86 1.48 2.27 1.05 2.82.8.09-.62.34-1.05.62-1.29-2.16-.25-4.43-1.08-4.43-4.8 0-1.06.38-1.93 1-2.6-.1-.25-.44-1.24.1-2.58 0 0 .81-.26 2.66 1a9.2 9.2 0 0 1 4.86 0c1.85-1.26 2.66-1 2.66-1 .54 1.34.2 2.33.1 2.58.62.67 1 1.54 1 2.6 0 3.73-2.27 4.55-4.44 4.79.35.3.66.89.66 1.8v2.67c0 .26.17.56.67.46A9.7 9.7 0 0 0 12 2.3Z" />
      </svg>
    );
  }

  if (key.includes('dribbble')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" />
        <path d="M8.6 3.5c3.2 4.1 5.6 9.5 6.8 17.1" />
        <path d="M3 10.6c5.3.1 10.5-.9 15.6-3.9" />
        <path d="M5.6 18.8c2.6-3.7 6.8-5.7 15.4-4.9" />
      </svg>
    );
  }

  if (key.includes('whatsapp') || key.includes('wa.me')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.2a8.5 8.5 0 1 1 15.7-4.5Z" />
        <path d="M9.3 8.8c.2-.3.5-.3.7-.3h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.8 1.2 1.6 2 2 .2.1.4.1.5 0l.6-.5c.2-.2.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3-.2.6-.5.8-.5.3-1.2.4-2.1.1-2.5-.8-4.7-3-5.5-5.5-.3-.9-.2-1.6.1-2.1Z" />
      </svg>
    );
  }

  return <Globe className={className} aria-hidden="true" />;
};
