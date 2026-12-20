import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { ArtboardVariant } from '../data/portfolioData';

interface ArtworkVisualProps {
  image?: string;
  imageAlt?: string;
  artboard?: ArtboardVariant;
  title: string;
  className?: string;
  eager?: boolean;
}

export const ArtworkVisual: React.FC<ArtworkVisualProps> = ({
  image,
  imageAlt,
  artboard,
  title,
  className = '',
  eager = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (image && !hasError) {
    return (
      <img
        src={image}
        alt={imageAlt || title}
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (artboard) {
    return <ArtboardGraphic variant={artboard} title={title} />;
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-100 p-6 text-center text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400"
      role="img"
      aria-label={imageAlt || title}
    >
      <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
      <span className="text-sm font-medium">{title}</span>
    </div>
  );
};

const ArtboardGraphic: React.FC<{ variant: ArtboardVariant; title: string }> = ({
  variant,
  title,
}) => {
  switch (variant) {
    case 'swiss-type-system':
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#ECEBE6] p-7 text-[#121212] sm:p-9"
          role="img"
          aria-label={title}
        >
          <div className="grid grid-cols-12 gap-3 border-b border-black/15 pb-4 text-[11px] font-mono tracking-tight">
            <span className="col-span-4">Karsa Monograph</span>
            <span className="col-span-4 text-center">Grid 12 Kolom</span>
            <span className="col-span-4 text-right tabular-nums">Hal. 01—240</span>
          </div>
          <div className="my-auto grid grid-cols-12 items-end gap-4 py-6">
            <div className="col-span-7">
              <div className="font-display text-5xl font-bold leading-[0.88] tracking-tighter sm:text-6xl">
                Aa
              </div>
              <div className="mt-3 text-xs leading-relaxed text-black/70">
                Struktur tipografi, proporsi margin, dan ritme halaman cetak.
              </div>
            </div>
            <div className="col-span-5 grid grid-cols-2 gap-2">
              <div className="h-16 bg-[#121212]" />
              <div className="h-16 bg-[#2563EB]" />
              <div className="col-span-2 h-8 border border-black/25 bg-white/50" />
            </div>
          </div>
          <div className="grid grid-cols-12 gap-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-2 rounded-[1px] bg-black/12"
              />
            ))}
          </div>
        </div>
      );

    case 'saas-analytics-ui':
      return (
        <div
          className="flex h-full w-full items-center justify-center overflow-hidden bg-[#13151A] p-6 sm:p-8"
          role="img"
          aria-label={title}
        >
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#1B1E25] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-medium text-white/90">Kalana Ringkasan Cabang</span>
              <span className="font-mono text-[10px] text-white/50 tabular-nums">Des 2026</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { k: 'Pendapatan', v: 'Rp 412 jt' },
                { k: 'Transaksi', v: '3.284' },
                { k: 'Retensi', v: '92,4%' },
              ].map((m) => (
                <div key={m.k} className="rounded-lg bg-white/[0.04] p-2.5">
                  <div className="text-[10px] text-white/50">{m.k}</div>
                  <div className="mt-1 font-mono text-xs font-medium text-white tabular-nums">
                    {m.v}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex h-24 items-end gap-1.5 rounded-lg bg-white/[0.03] px-3 pt-4 pb-2">
              {[38, 52, 44, 68, 61, 79, 73, 91, 84, 96, 88, 76].map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t-[2px] ${
                    i === 9 ? 'bg-[#3B82F6]' : 'bg-white/20'
                  }`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      );

    case 'wellness-mobile-ui':
      return (
        <div
          className="flex h-full w-full items-center justify-center gap-4 overflow-hidden bg-[#E9ECEB] p-6 dark:bg-[#191C1B]"
          role="img"
          aria-label={title}
        >
          <div className="w-36 rounded-[24px] border border-black/10 bg-white p-3.5 text-[#141716] shadow-lg sm:w-40">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/10" />
            <div className="text-[10px] text-black/50">Sesi Pagi</div>
            <div className="mt-0.5 font-display text-sm font-semibold">Tarik Napas</div>
            <div className="my-5 flex items-center justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#2F5D50]/25 bg-[#2F5D50]/10">
                <div className="h-10 w-10 rounded-full bg-[#2F5D50]" />
              </div>
            </div>
            <div className="text-center font-mono text-xs text-black/70 tabular-nums">04:00</div>
          </div>
          <div className="hidden w-36 translate-y-4 rounded-[24px] border border-white/10 bg-[#181B1A] p-3.5 text-white shadow-xl sm:block sm:w-40">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/15" />
            <div className="text-[10px] text-white/50">Minggu Ini</div>
            <div className="mt-0.5 font-display text-sm font-semibold">Ritme Tenang</div>
            <div className="mt-4 space-y-2.5">
              {['Senin · 6 mnt', 'Selasa · 8 mnt', 'Rabu · 5 mnt'].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between border-b border-white/10 pb-1.5 text-[10px] text-white/75"
                >
                  <span>{row}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7FA99B]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'botanical-risograph':
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F1ECE1]"
          role="img"
          aria-label={title}
        >
          <svg
            viewBox="0 0 400 300"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <rect width="400" height="300" fill="#F1ECE1" />
            <circle cx="290" cy="78" r="46" fill="#C97C5D" fillOpacity="0.82" />
            <path d="M0 245 Q110 195 215 235 T400 215 V300 H0 Z" fill="#2F4A42" />
            <path
              d="M120 260 C120 175 155 110 205 62 C215 128 200 195 165 260 Z"
              fill="#3F665B"
            />
            <path
              d="M158 265 C152 205 120 160 66 132 C82 184 114 232 152 265 Z"
              fill="#557D70"
            />
            <path
              d="M180 265 C208 214 252 170 318 152 C292 204 246 242 192 265 Z"
              fill="#1E332D"
            />
            <path
              d="M162 272 C168 188 186 124 205 62"
              stroke="#F1ECE1"
              strokeWidth="2.5"
              fill="none"
            />
            <path
              d="M168 206 C192 184 226 172 260 164"
              stroke="#F1ECE1"
              strokeWidth="1.5"
              fill="none"
              strokeOpacity="0.7"
            />
            <path
              d="M164 218 C138 194 112 176 82 162"
              stroke="#F1ECE1"
              strokeWidth="1.5"
              fill="none"
              strokeOpacity="0.7"
            />
          </svg>
        </div>
      );

    case 'nocturne-architecture':
      return (
        <div
          className="relative h-full w-full overflow-hidden bg-[#141926]"
          role="img"
          aria-label={title}
        >
          <svg
            viewBox="0 0 400 300"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
          >
            <rect width="400" height="300" fill="#141926" />
            <circle cx="88" cy="70" r="26" fill="#E6CFA8" fillOpacity="0.9" />
            <rect x="0" y="210" width="400" height="90" fill="#0B0F18" />
            <rect x="135" y="68" width="110" height="190" fill="#232D42" />
            <rect x="245" y="112" width="105" height="146" fill="#1A2233" />
            <rect x="40" y="138" width="95" height="120" fill="#1C2536" />
            <rect x="160" y="96" width="22" height="30" fill="#E6B875" />
            <rect x="198" y="96" width="22" height="30" fill="#32415E" />
            <rect x="160" y="144" width="22" height="30" fill="#32415E" />
            <rect x="198" y="144" width="22" height="30" fill="#E6B875" />
            <rect x="272" y="142" width="24" height="22" fill="#E6B875" fillOpacity="0.85" />
            <rect x="308" y="142" width="16" height="22" fill="#2B3750" />
            <rect x="64" y="168" width="18" height="24" fill="#2B3750" />
            <rect x="94" y="168" width="18" height="24" fill="#E6B875" fillOpacity="0.7" />
            <path d="M135 68 L245 112 L245 124 L135 80 Z" fill="#0F141F" />
          </svg>
        </div>
      );

    case 'video-launch-film':
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0D1117] p-5 text-white"
          role="img"
          aria-label={title}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-white/50 tabular-nums">
            <span>23.976 FPS</span>
            <span>00:41:12</span>
          </div>
          <div className="my-auto flex items-center justify-center gap-4">
            <div className="h-20 w-14 rounded-lg border border-white/15 bg-white/5" />
            <div className="flex h-28 w-20 flex-col justify-between rounded-xl border border-[#3B82F6]/60 bg-[#172033] p-2.5 shadow-lg">
              <div className="h-2 w-10 rounded-full bg-white/70" />
              <div className="h-8 rounded bg-[#3B82F6]/30" />
              <div className="h-2 w-full rounded-full bg-white/20" />
            </div>
            <div className="h-20 w-14 rounded-lg border border-white/15 bg-white/5" />
          </div>
          <div className="flex items-end gap-1 pt-2">
            {[22, 34, 58, 42, 72, 85, 50, 38, 66, 92, 48, 30, 54, 44, 68, 36].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-[1px] ${
                  i >= 5 && i <= 9 ? 'bg-[#3B82F6]' : 'bg-white/20'
                }`}
                style={{ height: `${Math.max(4, h * 0.22)}px` }}
              />
            ))}
          </div>
        </div>
      );

    case 'video-doc-cut':
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1D1814] p-5 text-[#EFE7DB]"
          role="img"
          aria-label={title}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-[#EFE7DB]/55 tabular-nums">
            <span>REEL 03</span>
            <span>02:18:04</span>
          </div>
          <div className="my-auto grid grid-cols-3 gap-2">
            <div className="h-24 rounded-sm bg-[#3B2E24]" />
            <div className="h-24 rounded-sm bg-[#6E5038] ring-1 ring-[#EFE7DB]/40" />
            <div className="h-24 rounded-sm bg-[#4A382A]" />
          </div>
          <div className="space-y-1.5">
            <div className="flex gap-1">
              <div className="h-1.5 w-[28%] rounded-[1px] bg-[#C99B6B]" />
              <div className="h-1.5 w-[42%] rounded-[1px] bg-[#EFE7DB]/45" />
              <div className="h-1.5 w-[30%] rounded-[1px] bg-[#8C6A4A]" />
            </div>
            <div className="flex gap-1">
              <div className="h-1 w-[55%] rounded-[1px] bg-[#EFE7DB]/25" />
              <div className="h-1 w-[45%] rounded-[1px] bg-[#C99B6B]/60" />
            </div>
          </div>
        </div>
      );

    case 'video-music-reel':
      return (
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#111114] p-5 text-white"
          role="img"
          aria-label={title}
        >
          <div className="flex items-center justify-between font-mono text-[10px] text-white/50 tabular-nums">
            <span>9:16 CUT</span>
            <span>00:29:08</span>
          </div>
          <div className="my-auto flex items-center justify-center gap-3">
            <div className="h-28 w-16 rounded-md bg-gradient-to-b from-zinc-700 to-zinc-900 p-2">
              <div className="h-full border border-white/15" />
            </div>
            <div className="h-32 w-20 rounded-md bg-white p-2 text-black shadow-lg">
              <div className="flex h-full flex-col justify-between border border-black/15 p-1.5">
                <span className="font-mono text-[8px]">01</span>
                <span className="font-display text-[11px] font-bold leading-none">
                  Ruang &amp; Gaya
                </span>
              </div>
            </div>
            <div className="h-28 w-16 rounded-md bg-gradient-to-b from-zinc-600 to-zinc-800 p-2">
              <div className="h-full border border-white/15" />
            </div>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-[58%] bg-white" />
          </div>
        </div>
      );

    case 'sosmed-content-grid':
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#DDEEE8] via-[#E3ECF7] to-[#E8E4F4] p-5"
          role="img"
          aria-label={title}
        >
          <div className="grid w-full max-w-[300px] grid-cols-3 gap-2.5">
            <div className="flex aspect-[4/5] flex-col justify-between rounded-lg bg-[#1F3A34] p-2.5 text-white shadow-sm">
              <span className="font-mono text-[8px] opacity-70">01</span>
              <span className="font-display text-[11px] font-bold leading-tight">
                Promo Akhir Pekan
              </span>
            </div>
            <div className="flex aspect-[4/5] flex-col justify-between rounded-lg bg-white p-2.5 text-[#142026] shadow-sm">
              <span className="font-mono text-[8px] text-zinc-400">02</span>
              <div className="space-y-1">
                <div className="h-6 w-6 rounded-full bg-[#D99B72]/60" />
                <div className="h-1.5 w-full rounded bg-zinc-200" />
                <div className="h-1.5 w-2/3 rounded bg-zinc-200" />
              </div>
            </div>
            <div className="flex aspect-[4/5] flex-col justify-between rounded-lg bg-[#C9855D] p-2.5 text-white shadow-sm">
              <span className="font-mono text-[8px] opacity-75">03</span>
              <span className="font-display text-[11px] font-bold leading-tight">
                Menu Baru
              </span>
            </div>
          </div>
        </div>
      );

    case 'desk-calendar-design':
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#E6EEF6] to-[#DCE8E4] p-5"
          role="img"
          aria-label={title}
        >
          <div className="w-56 rounded-lg border border-black/10 bg-white shadow-md">
            <div className="flex justify-center gap-3 rounded-t-lg bg-[#243746] px-4 py-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/80" />
              ))}
            </div>
            <div className="p-3.5 text-[#1C2A35]">
              <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                <span className="font-display text-sm font-bold">Januari</span>
                <span className="font-mono text-[10px] text-zinc-400 tabular-nums">2027</span>
              </div>
              <div className="mt-2.5 grid grid-cols-7 gap-1 text-center font-mono text-[8px] tabular-nums text-zinc-500">
                {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((d, idx) => (
                  <span key={`${d}-${idx}`} className="font-semibold text-zinc-400">
                    {d}
                  </span>
                ))}
                {Array.from({ length: 21 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`rounded py-0.5 ${
                      idx === 10
                        ? 'bg-[#2B6CB0] font-semibold text-white'
                        : idx % 7 === 6
                          ? 'text-[#C53030]'
                          : ''
                    }`}
                  >
                    {idx + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    case 'jersey-apparel-design':
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#1C2D3D] via-[#243E54] to-[#1A3336] p-5"
          role="img"
          aria-label={title}
        >
          <svg viewBox="0 0 240 180" className="h-full max-h-[175px] w-auto">
            <path
              d="M78 26 L100 18 Q120 34 140 18 L162 26 L194 56 L174 82 L156 68 L156 160 L84 160 L84 68 L66 82 L46 56 Z"
              fill="#F3F7F9"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="2"
            />
            <path d="M84 96 L156 80 L156 96 L84 112 Z" fill="#1F6F78" />
            <path d="M84 118 L156 102 L156 108 L84 124 Z" fill="#E07A5F" />
            <text
              x="120"
              y="68"
              textAnchor="middle"
              fill="#1C2D3D"
              fontSize="11"
              fontWeight="700"
              fontFamily="sans-serif"
              letterSpacing="1.5"
            >
              PAGI
            </text>
            <text
              x="120"
              y="142"
              textAnchor="middle"
              fill="#1C2D3D"
              fontSize="20"
              fontWeight="800"
              fontFamily="monospace"
            >
              07
            </text>
          </svg>
        </div>
      );

    case 'sticker-branding-sheet':
      return (
        <div
          className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F3EFE8] via-[#ECF2EE] to-[#E6EDF5] p-5"
          role="img"
          aria-label={title}
        >
          <div className="grid grid-cols-3 items-center gap-3.5">
            <div className="flex h-16 w-16 -rotate-6 items-center justify-center rounded-full border-4 border-white bg-[#1D4E45] text-center font-display text-[10px] font-bold leading-tight text-white shadow-md">
              SEGAR
              <br />
              ALAMI
            </div>
            <div className="flex h-14 w-20 rotate-3 items-center justify-center rounded-xl border-4 border-white bg-[#E39368] text-center font-display text-[10px] font-bold text-white shadow-md">
              Dapur
              <br />
              Lestari
            </div>
            <div className="flex h-16 w-16 rotate-6 items-center justify-center rounded-2xl border-4 border-white bg-[#2B4C7E] text-center font-mono text-[9px] font-semibold text-white shadow-md">
              100%
              <br />
              LOKAL
            </div>
            <div className="col-span-2 flex h-10 -rotate-2 items-center justify-center rounded-full border-4 border-white bg-[#1E2A33] font-mono text-[9px] tracking-wider text-white shadow-md">
              TERIMA KASIH
            </div>
            <div className="flex h-12 w-12 rotate-3 items-center justify-center rounded-full border-4 border-white bg-[#78B4A0] font-display text-xs font-bold text-white shadow-md">
              DL
            </div>
          </div>
        </div>
      );
  }
};
