import React, { useEffect, useState } from 'react';
import {
  MessageCircle,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  type VideoProject,
  createWhatsAppUrl,
} from '../data/portfolioData';
import { ArtworkVisual } from './ArtworkVisual';

interface VideoModalProps {
  video: VideoProject | null;
  ownerName?: string;
  whatsappNumber?: string;
  onClose: () => void;
  onEdit?: (video: VideoProject) => void;
}

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  video,
  ownerName = 'MOH SAIFURROHMAN',
  whatsappNumber,
  onClose,
  onEdit,
}) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setPlaying(false);
    setProgress(0);
  }, [video?.id]);

  useEffect(() => {
    if (!video) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        setPlaying((prev) => !prev);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [video, onClose]);

  useEffect(() => {
    if (!video || !playing) return;

    const stepMs = 100;
    const increment = stepMs / (video.durationSeconds * 1000);

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 1) {
          setPlaying(false);
          return 1;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [video, playing]);

  if (!video) return null;

  const currentSec = progress * video.durationSeconds;

  let accum = 0;
  const chapterStarts = video.chapters.map((chapter) => {
    const start = accum;
    accum += chapter.ratio;
    return { ...chapter, start };
  });

  const activeChapter =
    [...chapterStarts].reverse().find((c) => progress >= c.start) ||
    chapterStarts[0];

  const waUrl = createWhatsAppUrl(
    `Halo ${ownerName}, saya tertarik dengan karya video "${video.title}" dan ingin menanyakan layanan video editing.`,
    whatsappNumber
  );

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-panel-in relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#0D0D10] text-zinc-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 px-5 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-400">
            <span className="font-mono tabular-nums">{video.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{video.format}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{video.year}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(video)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau video"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto">
          {/* Player visual dengan simulasi timeline interaktif */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
            <div
              className={`h-full w-full transition-transform duration-1000 ease-out ${
                playing ? 'scale-[1.04]' : 'scale-100'
              }`}
            >
              <ArtworkVisual
                image={video.image}
                imageAlt={video.imageAlt}
                artboard={video.artboard}
                title={video.title}
                eager
              />
            </div>

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => {
                if (progress >= 1) setProgress(0);
                setPlaying((prev) => !prev);
              }}
              aria-label={playing ? 'Jeda pratinjau timeline' : 'Putar pratinjau timeline'}
              className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm transition-transform duration-200 hover:scale-105">
                {playing ? (
                  <Pause className="h-6 w-6" aria-hidden="true" />
                ) : progress >= 1 ? (
                  <RotateCcw className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6" aria-hidden="true" />
                )}
              </span>
            </button>

            {/* Kontrol timeline bawah */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <div className="mb-2 flex items-center justify-between text-xs text-zinc-200">
                <span className="truncate font-medium">
                  Pratinjau Urutan · {activeChapter.label}
                </span>
                <span className="font-mono tabular-nums text-zinc-300">
                  {formatTime(currentSec)} / {video.duration}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (progress >= 1) setProgress(0);
                    setPlaying((prev) => !prev);
                  }}
                  aria-label={playing ? 'Jeda' : 'Putar'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/15 text-white transition-colors hover:bg-white/25"
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(progress * 1000)}
                  onChange={(e) => setProgress(Number(e.target.value) / 1000)}
                  aria-label="Geser posisi waktu video"
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-white"
                />
              </div>
            </div>
          </div>

          {/* Segmen bab timeline */}
          <div className="grid grid-cols-2 border-b border-zinc-800 sm:grid-cols-4">
            {chapterStarts.map((chapter) => {
              const isActive = activeChapter.label === chapter.label;
              return (
                <button
                  key={chapter.label}
                  type="button"
                  onClick={() => {
                    setProgress(chapter.start);
                    setPlaying(true);
                  }}
                  className={`flex flex-col items-start gap-1 border-r border-b border-zinc-800/80 px-4 py-3 text-left transition-colors last:border-r-0 sm:border-b-0 ${
                    isActive
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                  }`}
                >
                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                    {chapter.time}
                  </span>
                  <span className="truncate text-xs font-medium">{chapter.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ringkasan pascaproduksi */}
          <div className="p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h2
                  id="video-modal-title"
                  className="font-display text-2xl font-bold tracking-tight text-white"
                >
                  {video.title}
                </h2>
                <p className="mt-1.5 text-xs text-zinc-400">
                  {video.client} · {video.role} · {video.specs}
                </p>
              </div>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2 text-xs font-medium text-zinc-950 whitespace-nowrap transition-colors hover:bg-[#22C55E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pesan Video Serupa</span>
              </a>
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300">
              {video.summary}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-zinc-800 pt-6 sm:grid-cols-3">
              <div>
                <h3 className="text-xs font-semibold text-zinc-100">Editing &amp; Ritme</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {video.breakdown.editing}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-zinc-100">Color Grading</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {video.breakdown.colorGrading}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-zinc-100">Sound Design</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {video.breakdown.soundDesign}
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs text-zinc-500">
              Perangkat pascaproduksi: {video.software.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
