import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Pencil,
  X,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  type AccentTheme,
  type PortfolioProject,
  createWhatsAppUrl,
} from '../data/portfolioData';
import { ArtworkVisual } from './ArtworkVisual';

interface ProjectLightboxProps {
  project: PortfolioProject | null;
  projects: PortfolioProject[];
  ownerName?: string;
  whatsappNumber?: string;
  accentTheme?: AccentTheme;
  onClose: () => void;
  onSelect: (project: PortfolioProject) => void;
  onEdit?: (project: PortfolioProject) => void;
}

export const ProjectLightbox: React.FC<ProjectLightboxProps> = ({
  project,
  projects,
  ownerName = 'MOH SAIFURROHMAN',
  whatsappNumber,
  accentTheme = 'emerald',
  onClose,
  onSelect,
  onEdit,
}) => {
  const accent = ACCENT_THEMES[accentTheme];
  useEffect(() => {
    if (!project) return;

    const currentIndex = projects.findIndex((p) => p.id === project.id);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && projects.length > 1) {
        const next = projects[(currentIndex + 1) % projects.length];
        onSelect(next);
      } else if (e.key === 'ArrowLeft' && projects.length > 1) {
        const prev =
          projects[(currentIndex - 1 + projects.length) % projects.length];
        onSelect(prev);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, projects, onClose, onSelect]);

  if (!project) return null;

  const currentIndex = projects.findIndex((p) => p.id === project.id);
  const prevProject =
    projects.length > 1
      ? projects[(currentIndex - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    projects.length > 1 ? projects[(currentIndex + 1) % projects.length] : null;

  const waUrl = createWhatsAppUrl(
    `Halo ${ownerName}, saya melihat proyek "${project.title}" (${project.category}) di portofolio Anda dan ingin berdiskusi tentang proyek serupa.`,
    whatsappNumber
  );

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="animate-panel-in relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow-2xl dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar modal */}
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-3.5 sm:px-7 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {project.subCategory ? `${project.category} · ${project.subCategory}` : project.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(project)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            {prevProject && nextProject && (
              <>
                <button
                  type="button"
                  onClick={() => onSelect(prevProject)}
                  aria-label="Proyek sebelumnya"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(nextProject)}
                  aria-label="Proyek berikutnya"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup tampilan proyek"
              className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Konten modal */}
        <div className="overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Media */}
            <div className="bg-zinc-100 lg:col-span-7 dark:bg-zinc-950">
              <div className="aspect-[4/3] w-full lg:h-full lg:min-h-[460px]">
                <ArtworkVisual
                  image={project.image}
                  imageAlt={project.imageAlt}
                  artboard={project.artboard}
                  title={project.title}
                  eager
                />
              </div>
            </div>

            {/* Detail studi kasus */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
              <div>
                <h2
                  id="lightbox-title"
                  className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
                >
                  {project.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {project.summary}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-zinc-200 py-5 text-xs dark:border-zinc-800">
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Klien</dt>
                    <dd className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
                      {project.client}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Peran</dt>
                    <dd className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
                      {project.role}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Durasi</dt>
                    <dd className="mt-1 font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                      {project.duration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Perangkat</dt>
                    <dd className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
                      {project.tools.join(', ')}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 space-y-5 text-sm leading-relaxed">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Tantangan
                    </h3>
                    <p className="mt-1.5 text-zinc-600 dark:text-zinc-400">
                      {project.challenge}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Hasil
                    </h3>
                    <p className="mt-1.5 text-zinc-600 dark:text-zinc-400">
                      {project.outcome}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Cakupan Karya
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {project.deliverables.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 ${accent.buttonBg} ${accent.buttonHover} ${accent.ring}`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Diskusikan Proyek Serupa via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
