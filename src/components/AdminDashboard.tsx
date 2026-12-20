import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CloudUpload,
  Database,
  Download,
  Film,
  FolderCog,
  Image as ImageIcon,
  Layers,
  LogOut,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
  DEFAULT_BIODATA,
  GRAPHIC_SUBCATEGORIES,
  type AccentTheme,
  type BackgroundPreset,
  type GraphicSubCategory,
  type PortfolioProject,
  type SiteSettings,
  type UserBiodata,
  type VideoProject,
} from '../data/portfolioData';
import { ArtworkVisual } from './ArtworkVisual';
import { SubCategoryManager } from './SubCategoryManager';
import { ThemeToggle } from './ThemeToggle';

export type AdminTab = 'profil' | 'tampilan' | 'karya' | 'video' | 'cadangan';

type DesignCategory = PortfolioProject['category'];

interface AdminDashboardProps {
  biodata: UserBiodata;
  settings: SiteSettings;
  projects: PortfolioProject[];
  videos: VideoProject[];
  isDark: boolean;
  ownerEmail?: string | null;
  hasRemoteData?: boolean;
  isPublishing?: boolean;
  initialTab?: AdminTab;
  initialEditProjectId?: string | 'new' | null;
  initialEditVideoId?: string | 'new' | null;
  initialSubCategory?: GraphicSubCategory;
  onToggleTheme: () => void;
  onUpdateBiodata: (next: UserBiodata) => void;
  onUpdateSettings: (next: SiteSettings) => void;
  onUpdateProjects: (next: PortfolioProject[]) => void;
  onUpdateVideos: (next: VideoProject[]) => void;
  onAddSubCategory: (name: string) => void;
  onRenameSubCategory: (oldName: string, newName: string) => void;
  onDeleteSubCategory: (name: string) => void;
  onPublishAll?: () => Promise<void>;
  onSignOut?: () => void;
  onResetAll: () => void;
  onImportAll: (payload: {
    biodata: UserBiodata;
    settings: SiteSettings;
    projects: PortfolioProject[];
    videos: VideoProject[];
  }) => void;
  onBackToSite: () => void;
}

const DESIGN_CATEGORIES: DesignCategory[] = [
  'Desain Grafis',
];

const ADMIN_TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'profil', label: 'Profil & Biodata', icon: <User className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { id: 'tampilan', label: 'Tampilan & Teks', icon: <Palette className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { id: 'karya', label: 'Karya Portofolio', icon: <Layers className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { id: 'video', label: 'Karya Video', icon: <Film className="h-4 w-4 shrink-0" aria-hidden="true" /> },
  { id: 'cadangan', label: 'Cadangan & Reset', icon: <Database className="h-4 w-4 shrink-0" aria-hidden="true" /> },
];

function compressImage(file: File, maxSize = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map((p) => Number(p.trim()));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(10, parts[0] * 60 + parts[1]);
  }
  return 60;
}

function reindex<T extends { index: string }>(items: T[]): T[] {
  return items.map((item, i) => ({
    ...item,
    index: String(i + 1).padStart(2, '0'),
  }));
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  biodata,
  settings,
  projects,
  videos,
  isDark,
  ownerEmail,
  hasRemoteData = true,
  isPublishing = false,
  initialTab = 'profil',
  initialEditProjectId = null,
  initialEditVideoId = null,
  initialSubCategory,
  onToggleTheme,
  onUpdateBiodata,
  onUpdateSettings,
  onUpdateProjects,
  onUpdateVideos,
  onAddSubCategory,
  onRenameSubCategory,
  onDeleteSubCategory,
  onPublishAll,
  onSignOut,
  onResetAll,
  onImportAll,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [toast, setToast] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [showSubManager, setShowSubManager] = useState(false);
  const [projectFilterSub, setProjectFilterSub] = useState<string>('Semua Desain');

  // Project editing state
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);

  // Video editing state
  const [editingVideo, setEditingVideo] = useState<VideoProject | null>(null);
  const [isNewVideo, setIsNewVideo] = useState(false);

  const importInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const projectImgRef = useRef<HTMLInputElement>(null);
  const videoImgRef = useRef<HTMLInputElement>(null);

  const subCategories =
    settings.graphicSubCategories && settings.graphicSubCategories.length > 0
      ? settings.graphicSubCategories
      : GRAPHIC_SUBCATEGORIES;

  const fallbackSub =
    subCategories.includes('Lain-lain')
      ? 'Lain-lain'
      : subCategories[0] || 'Lain-lain';

  const subCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'Semua Desain': projects.length,
    };
    subCategories.forEach((sub) => {
      counts[sub] = 0;
    });
    projects.forEach((p) => {
      const key = p.subCategory && counts[p.subCategory] !== undefined ? p.subCategory : fallbackSub;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [projects, subCategories, fallbackSub]);

  const visibleProjects = useMemo(() => {
    if (projectFilterSub === 'Semua Desain') return projects;
    return projects.filter(
      (p) => (p.subCategory || fallbackSub) === projectFilterSub
    );
  }, [projects, projectFilterSub, fallbackSub]);

  useEffect(() => {
    if (projectFilterSub !== 'Semua Desain' && !subCategories.includes(projectFilterSub)) {
      setProjectFilterSub('Semua Desain');
    }
  }, [subCategories, projectFilterSub]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialEditProjectId === 'new') {
      setActiveTab('karya');
      setIsNewProject(true);
      setEditingProject({
        id: `karya-${Date.now()}`,
        index: String(projects.length + 1).padStart(2, '0'),
        title: '',
        category: 'Desain Grafis',
        subCategory:
          initialSubCategory && subCategories.includes(initialSubCategory)
            ? initialSubCategory
            : subCategories[0] || 'Lain-lain',
        year: String(new Date().getFullYear()),
        client: '',
        role: 'Desainer',
        duration: '2 Minggu',
        aspect: 'landscape',
        summary: '',
        challenge: '',
        outcome: '',
        deliverables: [],
        tools: [],
        artboard: 'swiss-type-system',
      });
    } else if (initialEditProjectId) {
      const target = projects.find((p) => p.id === initialEditProjectId);
      if (target) {
        setActiveTab('karya');
        setIsNewProject(false);
        setEditingProject(target);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEditProjectId]);

  useEffect(() => {
    if (initialEditVideoId === 'new') {
      setActiveTab('video');
      setIsNewVideo(true);
      setEditingVideo({
        id: `video-${Date.now()}`,
        index: String(videos.length + 1).padStart(2, '0'),
        title: '',
        format: 'Commercial · 16:9',
        year: String(new Date().getFullYear()),
        client: '',
        duration: '01:00',
        durationSeconds: 60,
        role: 'Video Editor',
        artboard: 'video-launch-film',
        summary: '',
        breakdown: {
          editing: 'Pemotongan ritmik rapi mengikuti narasi utama.',
          colorGrading: 'Koreksi warna seimbang dan natural.',
          soundDesign: 'Penyeimbangan audio bersih dan jernih.',
        },
        specs: '4K · 24fps',
        software: ['Premiere Pro', 'DaVinci Resolve'],
        chapters: [
          { label: 'Pembuka', time: '00:00', ratio: 0.25 },
          { label: 'Inti Cerita', time: '00:15', ratio: 0.5 },
          { label: 'Penutup', time: '00:45', ratio: 0.25 },
        ],
      });
    } else if (initialEditVideoId) {
      const target = videos.find((v) => v.id === initialEditVideoId);
      if (target) {
        setActiveTab('video');
        setIsNewVideo(false);
        setEditingVideo(target);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEditVideoId]);

  const accent = ACCENT_THEMES[settings.accentTheme];

  const notify = (msg: string) => {
    setErrorMsg('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setErrorMsg('Pilih gambar JPG/PNG/WebP maksimal 10 MB.');
      return;
    }
    try {
      const dataUrl = await compressImage(file, 720);
      onUpdateBiodata({ ...biodata, photo: dataUrl });
      notify('Foto profil diperbarui.');
    } catch {
      setErrorMsg('Foto gagal diproses. Coba file lain.');
    }
  };

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingProject) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setErrorMsg('Pilih gambar JPG/PNG/WebP maksimal 10 MB.');
      return;
    }
    try {
      const dataUrl = await compressImage(file, 720);
      setEditingProject({
        ...editingProject,
        image: dataUrl,
        imageAlt: editingProject.title || 'Gambar karya portofolio',
        artboard: undefined,
      });
      notify('Gambar karya berhasil dimuat.');
    } catch {
      setErrorMsg('Gambar karya gagal diproses.');
    }
  };

  const handleVideoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingVideo) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setErrorMsg('Pilih gambar JPG/PNG/WebP maksimal 10 MB.');
      return;
    }
    try {
      const dataUrl = await compressImage(file, 720);
      setEditingVideo({
        ...editingVideo,
        image: dataUrl,
        imageAlt: editingVideo.title || 'Thumbnail video',
        artboard: undefined,
      });
      notify('Thumbnail video berhasil dimuat.');
    } catch {
      setErrorMsg('Thumbnail gagal diproses.');
    }
  };

  const startAddProject = () => {
    setIsNewProject(true);
    setEditingProject({
      id: `karya-${Date.now()}`,
      index: String(projects.length + 1).padStart(2, '0'),
      title: '',
      category: 'Desain Grafis',
      subCategory:
        projectFilterSub !== 'Semua Desain'
          ? projectFilterSub
          : subCategories[0] || 'Lain-lain',
      year: String(new Date().getFullYear()),
      client: '',
      role: 'Desainer',
      duration: '2 Minggu',
      aspect: 'landscape',
      summary: '',
      challenge: '',
      outcome: '',
      deliverables: [],
      tools: [],
      artboard: 'swiss-type-system',
    });
  };

  const quickMoveProjectSubCategory = (projectId: string, nextSub: GraphicSubCategory) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target || target.subCategory === nextSub) return;
    onUpdateProjects(
      projects.map((p) => (p.id === projectId ? { ...p, subCategory: nextSub } : p))
    );
    notify(`"${target.title}" dipindahkan ke ${nextSub}.`);
  };

  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const cleaned: PortfolioProject = {
      ...editingProject,
      title: editingProject.title.trim() || 'Karya Tanpa Judul',
      client: editingProject.client.trim() || 'Klien Pribadi',
      summary: editingProject.summary.trim() || 'Deskripsi singkat proyek.',
      challenge: editingProject.challenge.trim() || '-',
      outcome: editingProject.outcome.trim() || '-',
    };
    if (isNewProject) {
      onUpdateProjects(reindex([cleaned, ...projects]));
      notify('Karya baru ditambahkan.');
    } else {
      onUpdateProjects(
        reindex(projects.map((p) => (p.id === cleaned.id ? cleaned : p)))
      );
      notify('Perubahan karya disimpan.');
    }
    setEditingProject(null);
    setIsNewProject(false);
  };

  const deleteProject = (id: string) => {
    onUpdateProjects(reindex(projects.filter((p) => p.id !== id)));
    notify('Karya berhasil dihapus.');
  };

  const startAddVideo = () => {
    setIsNewVideo(true);
    setEditingVideo({
      id: `video-${Date.now()}`,
      index: String(videos.length + 1).padStart(2, '0'),
      title: '',
      format: 'Commercial · 16:9',
      year: String(new Date().getFullYear()),
      client: '',
      duration: '01:00',
      durationSeconds: 60,
      role: 'Video Editor',
      artboard: 'video-launch-film',
      summary: '',
      breakdown: {
        editing: 'Pemotongan ritmik rapi mengikuti narasi utama.',
        colorGrading: 'Koreksi warna seimbang dan natural.',
        soundDesign: 'Penyeimbangan audio bersih dan jernih.',
      },
      specs: '4K · 24fps',
      software: ['Premiere Pro', 'DaVinci Resolve'],
      chapters: [
        { label: 'Pembuka', time: '00:00', ratio: 0.25 },
        { label: 'Inti Cerita', time: '00:15', ratio: 0.5 },
        { label: 'Penutup', time: '00:45', ratio: 0.25 },
      ],
    });
  };

  const saveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    const cleanedDuration = editingVideo.duration.trim() || '01:00';
    const cleaned: VideoProject = {
      ...editingVideo,
      title: editingVideo.title.trim() || 'Video Tanpa Judul',
      client: editingVideo.client.trim() || 'Klien Pribadi',
      duration: cleanedDuration,
      durationSeconds: parseDurationToSeconds(cleanedDuration),
      summary: editingVideo.summary.trim() || 'Deskripsi singkat video.',
    };
    if (isNewVideo) {
      onUpdateVideos(reindex([cleaned, ...videos]));
      notify('Video baru ditambahkan.');
    } else {
      onUpdateVideos(
        reindex(videos.map((v) => (v.id === cleaned.id ? cleaned : v)))
      );
      notify('Perubahan video disimpan.');
    }
    setEditingVideo(null);
    setIsNewVideo(false);
  };

  const deleteVideo = (id: string) => {
    onUpdateVideos(reindex(videos.filter((v) => v.id !== id)));
    notify('Video berhasil dihapus.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      biodata,
      settings,
      projects,
      videos,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadangan-portofolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Cadangan JSON berhasil diunduh.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.biodata || !parsed.settings || !Array.isArray(parsed.projects)) {
          setErrorMsg('Struktur file JSON tidak sesuai format cadangan.');
          return;
        }
        onImportAll({
          biodata: { ...DEFAULT_BIODATA, ...parsed.biodata },
          settings: { ...settings, ...parsed.settings },
          projects: parsed.projects,
          videos: Array.isArray(parsed.videos) ? parsed.videos : videos,
        });
        notify('Data berhasil dipulihkan dari file JSON.');
      } catch {
        setErrorMsg('Gagal membaca file JSON. Pastikan file tidak rusak.');
      }
    };
    reader.readAsText(file);
  };

  const handleAddSocial = () => {
    onUpdateSettings({
      ...settings,
      socials: [...settings.socials, { label: 'Link Baru', href: 'https://' }],
    });
  };

  const handleUpdateSocial = (index: number, key: 'label' | 'href', value: string) => {
    const next = settings.socials.map((s, i) => (i === index ? { ...s, [key]: value } : s));
    onUpdateSettings({ ...settings, socials: next });
  };

  const handleRemoveSocial = (index: number) => {
    onUpdateSettings({
      ...settings,
      socials: settings.socials.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10 sm:py-12">
      {/* Header Dashboard Admin */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Khusus Pemilik{ownerEmail ? ` · ${ownerEmail}` : ''}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
            Dashboard Admin
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Ubah foto, biodata, teks, warna, karya portofolio, dan video. Semua perubahan
            disimpan aman dan hanya bisa diedit oleh akun pemilik Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={onBackToSite}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${accent.buttonBg} ${accent.buttonHover}`}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Lihat Landing Page</span>
          </button>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </div>

      {/* Banner publikasi awal jika database cloud masih kosong */}
      {!hasRemoteData && onPublishAll && (
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-4 sm:flex-row sm:items-center dark:border-amber-900/60 dark:bg-amber-950/35">
          <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <p className="font-semibold">Sinkronisasi Awal Diperlukan</p>
            <p className="mt-0.5 opacity-90">
              Publikasikan data profil &amp; portofolio saat ini ke server agar seluruh
              pengunjung dan klien melihat versi terbaru Anda.
            </p>
          </div>
          <button
            type="button"
            disabled={isPublishing}
            onClick={async () => {
              try {
                await onPublishAll();
                notify('Seluruh data berhasil dipublikasikan untuk pengunjung.');
              } catch {
                setErrorMsg('Gagal mempublikasikan data. Periksa koneksi lalu coba lagi.');
              }
            }}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-amber-950 disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
          >
            <CloudUpload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isPublishing ? 'Mempublikasikan...' : 'Publikasikan Sekarang'}</span>
          </button>
        </div>
      )}

      {/* Notifikasi Status */}
      {(toast || errorMsg) && (
        <div
          role={errorMsg ? 'alert' : 'status'}
          className={`mt-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            errorMsg
              ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300'
              : 'border-zinc-200 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
          }`}
        >
          {!errorMsg && <Check className={`h-4 w-4 shrink-0 ${accent.textAccent}`} aria-hidden="true" />}
          <span>{errorMsg || toast}</span>
        </div>
      )}

      {/* Layout Sidebar + Konten Editor */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Menu Tab Admin */}
        <aside className="lg:col-span-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {ADMIN_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setConfirmReset(false);
                  }}
                  className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-lg px-3.5 py-2 text-left text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Panel Aktif */}
        <div className="min-w-0 lg:col-span-9">
          <div className="rounded-2xl border border-white/85 bg-white/82 p-6 shadow-[0_12px_40px_-20px_rgba(30,64,84,0.16)] backdrop-blur-md sm:p-8 dark:border-white/10 dark:bg-[#121D27]/82">
            {/* TAB 1: PROFIL & BIODATA */}
            {activeTab === 'profil' && (
              <div className="space-y-6">
                <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    Profil &amp; Biodata Lengkap
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Semua data di sini langsung muncul pada bagian atas halaman dan tombol WhatsApp.
                  </p>
                </div>

                {/* Upload Foto */}
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                    <img
                      src={biodata.photo}
                      alt={biodata.fullName}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="space-y-2">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ganti Foto Profil</span>
                      </button>
                      {biodata.photo !== DEFAULT_BIODATA.photo && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateBiodata({ ...biodata, photo: DEFAULT_BIODATA.photo });
                            notify('Foto dikembalikan ke default.');
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset Foto</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Format JPG, PNG, atau WebP (otomatis dikompres agar ringan).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminInput
                    label="Nama Lengkap"
                    value={biodata.fullName}
                    onChange={(v) => onUpdateBiodata({ ...biodata, fullName: v })}
                  />
                  <AdminInput
                    label="Profesi / Keahlian"
                    value={biodata.role}
                    onChange={(v) => onUpdateBiodata({ ...biodata, role: v })}
                  />
                  <AdminInput
                    label="Kota / Domisili"
                    value={biodata.location}
                    onChange={(v) => onUpdateBiodata({ ...biodata, location: v })}
                  />
                  <AdminInput
                    label="Status Ketersediaan"
                    value={biodata.availability}
                    onChange={(v) => onUpdateBiodata({ ...biodata, availability: v })}
                  />
                  <AdminInput
                    label="Pengalaman"
                    value={biodata.experience}
                    onChange={(v) => onUpdateBiodata({ ...biodata, experience: v })}
                  />
                  <AdminInput
                    label="Pendidikan"
                    value={biodata.education}
                    onChange={(v) => onUpdateBiodata({ ...biodata, education: v })}
                  />
                  <AdminInput
                    label="Bahasa"
                    value={biodata.languages}
                    onChange={(v) => onUpdateBiodata({ ...biodata, languages: v })}
                  />
                  <AdminInput
                    label="Email"
                    type="email"
                    value={biodata.email}
                    onChange={(v) => onUpdateBiodata({ ...biodata, email: v })}
                  />
                  <AdminInput
                    label="Nomor WhatsApp"
                    value={biodata.whatsappNumber}
                    placeholder="Contoh: 089512761251"
                    onChange={(v) => onUpdateBiodata({ ...biodata, whatsappNumber: v })}
                    className="sm:col-span-2"
                  />
                  <AdminTextarea
                    label="Ringkasan Diri (Tentang Saya)"
                    value={biodata.bio}
                    rows={3}
                    onChange={(v) => onUpdateBiodata({ ...biodata, bio: v })}
                    className="sm:col-span-2"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: TAMPILAN & TEKS */}
            {activeTab === 'tampilan' && (
              <div className="space-y-7">
                <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    Tampilan &amp; Teks Halaman
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Sesuaikan warna aksen tombol, judul bagian, dan tautan media sosial.
                  </p>
                </div>

                {/* Pilihan Suasana Latar Belakang */}
                <div>
                  <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Suasana Warna Latar Belakang
                  </span>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {(Object.keys(BACKGROUND_PRESETS) as BackgroundPreset[]).map((key) => {
                      const preset = BACKGROUND_PRESETS[key];
                      const active = settings.backgroundPreset === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ ...settings, backgroundPreset: key });
                            notify(`Latar belakang diubah ke ${preset.label}.`);
                          }}
                          className={`flex min-h-[58px] items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                            active
                              ? 'border-zinc-950 bg-white text-zinc-950 shadow-sm dark:border-zinc-100 dark:bg-[#1A2936] dark:text-zinc-50'
                              : 'border-zinc-200/80 bg-white/50 text-zinc-700 hover:border-zinc-400 dark:border-slate-700 dark:bg-slate-900/40 dark:text-zinc-300'
                          }`}
                        >
                          <span
                            className={`h-8 w-8 shrink-0 rounded-lg border border-black/10 ${preset.swatch}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold">
                              {preset.label}
                            </div>
                            <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                              {preset.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pilihan Warna Aksen */}
                <div>
                  <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Warna Aksen Tombol Utama
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {(Object.keys(ACCENT_THEMES) as AccentTheme[]).map((key) => {
                      const theme = ACCENT_THEMES[key];
                      const active = settings.accentTheme === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            onUpdateSettings({ ...settings, accentTheme: key });
                            notify(`Warna aksen diubah ke ${theme.label}.`);
                          }}
                          className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'border-zinc-950 bg-zinc-50 text-zinc-950 dark:border-zinc-100 dark:bg-zinc-900 dark:text-zinc-50'
                              : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500'
                          }`}
                        >
                          <span className={`h-3.5 w-3.5 rounded-full ${theme.swatch}`} />
                          <span>{theme.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Toggle Angka di Tab */}
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div>
                    <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      Tampilkan Jumlah Karya pada Tab Kategori
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Contoh: “Desain Grafis 3”, “Video Editing 4”
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showCategoryCounts}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showCategoryCounts: e.target.checked })
                    }
                    className="h-4 w-4 accent-zinc-950 dark:accent-zinc-100"
                  />
                </label>

                {/* Teks Bagian */}
                <div className="grid grid-cols-1 gap-4">
                  <AdminInput
                    label="Judul Bagian Portofolio"
                    value={settings.portfolioTitle}
                    onChange={(v) => onUpdateSettings({ ...settings, portfolioTitle: v })}
                  />
                  <AdminTextarea
                    label="Deskripsi Singkat Portofolio"
                    value={settings.portfolioSubtitle}
                    rows={2}
                    onChange={(v) => onUpdateSettings({ ...settings, portfolioSubtitle: v })}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AdminInput
                      label="Judul Bagian Kontak"
                      value={settings.contactTitle}
                      onChange={(v) => onUpdateSettings({ ...settings, contactTitle: v })}
                    />
                    <AdminInput
                      label="Teks Hak Cipta Footer"
                      value={settings.footerCopyright}
                      onChange={(v) => onUpdateSettings({ ...settings, footerCopyright: v })}
                    />
                  </div>
                  <AdminTextarea
                    label="Deskripsi Singkat Kontak"
                    value={settings.contactSubtitle}
                    rows={2}
                    onChange={(v) => onUpdateSettings({ ...settings, contactSubtitle: v })}
                  />
                </div>

                {/* Kelola Link Media Sosial */}
                <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                        Tautan Media Sosial
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        Ditampilkan di bagian Kontak dan footer bawah.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSocial}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah</span>
                    </button>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {settings.socials.map((social, idx) => (
                      <div key={idx} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={social.label}
                          onChange={(e) => handleUpdateSocial(idx, 'label', e.target.value)}
                          placeholder="Nama (mis. Instagram)"
                          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none sm:w-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                        />
                        <input
                          type="url"
                          value={social.href}
                          onChange={(e) => handleUpdateSocial(idx, 'href', e.target.value)}
                          placeholder="https://..."
                          className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSocial(idx)}
                          aria-label={`Hapus tautan ${social.label}`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: KARYA PORTOFOLIO */}
            {activeTab === 'karya' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <div>
                    <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      Kelola Karya Portofolio ({projects.length})
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Kelompokkan karya Desain Grafis dengan memilih sub kategori langsung pada setiap baris.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSubManager((prev) => !prev)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        showSubManager
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <FolderCog className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Atur Sub Menu</span>
                    </button>
                    <button
                      type="button"
                      onClick={startAddProject}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap ${accent.buttonBg} ${accent.buttonHover}`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Tambah Karya</span>
                    </button>
                  </div>
                </div>

                {showSubManager && (
                  <SubCategoryManager
                    subCategories={subCategories}
                    counts={subCategoryCounts}
                    onAdd={(name) => {
                      onAddSubCategory(name);
                      notify(`Sub kategori "${name}" ditambahkan.`);
                    }}
                    onRename={(oldName, newName) => {
                      onRenameSubCategory(oldName, newName);
                      if (projectFilterSub === oldName) {
                        setProjectFilterSub(newName);
                      }
                      notify(`"${oldName}" diubah menjadi "${newName}".`);
                    }}
                    onDelete={(name) => {
                      onDeleteSubCategory(name);
                      if (projectFilterSub === name) {
                        setProjectFilterSub('Semua Desain');
                      }
                      notify(`Sub kategori "${name}" dihapus.`);
                    }}
                    onClose={() => setShowSubManager(false)}
                    compact
                  />
                )}

                {editingProject ? (
                  <form onSubmit={saveProject} className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                        {isNewProject ? 'Tambah Karya Baru' : 'Edit Karya'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingProject(null)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                        <ArtworkVisual
                          image={editingProject.image}
                          artboard={editingProject.artboard}
                          title={editingProject.title || 'Pratinjau'}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <input
                          ref={projectImgRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleProjectImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => projectImgRef.current?.click()}
                          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-zinc-300 px-3.5 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unggah Gambar Karya</span>
                        </button>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Opsional. Kosongkan jika ingin memakai tampilan grafis bawaan.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AdminInput
                        label="Judul Karya"
                        value={editingProject.title}
                        onChange={(v) => setEditingProject({ ...editingProject, title: v })}
                        className="sm:col-span-2"
                      />
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          Sub Kategori Desain Grafis
                        </label>
                        <select
                          value={editingProject.subCategory || fallbackSub}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              category: DESIGN_CATEGORIES[0],
                              subCategory: e.target.value as GraphicSubCategory,
                            })
                          }
                          className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                        >
                          {subCategories.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </select>
                      </div>
                      <AdminInput
                        label="Tahun"
                        value={editingProject.year}
                        onChange={(v) => setEditingProject({ ...editingProject, year: v })}
                      />
                      <AdminInput
                        label="Klien"
                        value={editingProject.client}
                        onChange={(v) => setEditingProject({ ...editingProject, client: v })}
                      />
                      <AdminInput
                        label="Peran"
                        value={editingProject.role}
                        onChange={(v) => setEditingProject({ ...editingProject, role: v })}
                      />
                      <AdminTextarea
                        label="Ringkasan Singkat"
                        value={editingProject.summary}
                        rows={2}
                        onChange={(v) => setEditingProject({ ...editingProject, summary: v })}
                        className="sm:col-span-2"
                      />
                      <AdminTextarea
                        label="Tantangan Proyek"
                        value={editingProject.challenge}
                        rows={2}
                        onChange={(v) => setEditingProject({ ...editingProject, challenge: v })}
                        className="sm:col-span-2"
                      />
                      <AdminTextarea
                        label="Hasil / Dampak"
                        value={editingProject.outcome}
                        rows={2}
                        onChange={(v) => setEditingProject({ ...editingProject, outcome: v })}
                        className="sm:col-span-2"
                      />
                      <AdminInput
                        label="Cakupan Karya (pisahkan dengan koma)"
                        value={editingProject.deliverables.join(', ')}
                        onChange={(v) =>
                          setEditingProject({
                            ...editingProject,
                            deliverables: v
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                      <AdminInput
                        label="Perangkat / Tools (pisahkan dengan koma)"
                        value={editingProject.tools.join(', ')}
                        onChange={(v) =>
                          setEditingProject({
                            ...editingProject,
                            tools: v
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setEditingProject(null)}
                        className="min-h-[40px] rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="min-h-[40px] rounded-lg bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                      >
                        Simpan Karya
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    {/* Filter sub kategori untuk memudahkan pengelompokan */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {['Semua Desain', ...subCategories].map((sub) => {
                        const active = projectFilterSub === sub;
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => setProjectFilterSub(sub)}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                              active
                                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                                : 'border-zinc-200 bg-white/70 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-500'
                            }`}
                          >
                            <span>{sub}</span>
                            <span
                              className={`font-mono text-[10px] tabular-nums ${
                                active ? 'text-white/75 dark:text-zinc-600' : 'text-zinc-400 dark:text-zinc-500'
                              }`}
                            >
                              {subCategoryCounts[sub] ?? 0}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {visibleProjects.map((project) => (
                        <div
                          key={project.id}
                          className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                              <ArtworkVisual
                                image={project.image}
                                artboard={project.artboard}
                                title={project.title}
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                                {project.title}
                              </h3>
                              <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                                {project.year} · {project.client}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              aria-label={`Pindahkan sub kategori ${project.title}`}
                              value={
                                project.subCategory && subCategories.includes(project.subCategory)
                                  ? project.subCategory
                                  : fallbackSub
                              }
                              onChange={(e) =>
                                quickMoveProjectSubCategory(project.id, e.target.value)
                              }
                              className="min-h-[36px] max-w-[200px] rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                            >
                              {subCategories.map((sub) => (
                                <option key={sub} value={sub}>
                                  {sub}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                setIsNewProject(false);
                                setEditingProject(project);
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProject(project.id)}
                              aria-label={`Hapus karya ${project.title}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {visibleProjects.length === 0 && (
                        <p className="py-10 text-center text-sm text-zinc-500">
                          Belum ada karya pada sub kategori ini. Klik “Tambah Karya” atau pindahkan karya lain ke sini.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: KARYA VIDEO */}
            {activeTab === 'video' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <div>
                    <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      Kelola Karya Video ({videos.length})
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Ditampilkan di tab “Semua” dan “Video Editing”.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startAddVideo}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap ${accent.buttonBg} ${accent.buttonHover}`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah Video</span>
                  </button>
                </div>

                {editingVideo ? (
                  <form onSubmit={saveVideo} className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                        {isNewVideo ? 'Tambah Video Baru' : 'Edit Video'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingVideo(null)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                        <ArtworkVisual
                          image={editingVideo.image}
                          artboard={editingVideo.artboard}
                          title={editingVideo.title || 'Pratinjau video'}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <input
                          ref={videoImgRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleVideoImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => videoImgRef.current?.click()}
                          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-zinc-300 px-3.5 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unggah Thumbnail Video</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AdminInput
                        label="Judul Video"
                        value={editingVideo.title}
                        onChange={(v) => setEditingVideo({ ...editingVideo, title: v })}
                        className="sm:col-span-2"
                      />
                      <AdminInput
                        label="Klien"
                        value={editingVideo.client}
                        onChange={(v) => setEditingVideo({ ...editingVideo, client: v })}
                      />
                      <AdminInput
                        label="Durasi (mm:ss)"
                        value={editingVideo.duration}
                        placeholder="01:30"
                        onChange={(v) => setEditingVideo({ ...editingVideo, duration: v })}
                      />
                      <AdminInput
                        label="Format"
                        value={editingVideo.format}
                        onChange={(v) => setEditingVideo({ ...editingVideo, format: v })}
                      />
                      <AdminInput
                        label="Tahun"
                        value={editingVideo.year}
                        onChange={(v) => setEditingVideo({ ...editingVideo, year: v })}
                      />
                      <AdminTextarea
                        label="Ringkasan Video"
                        value={editingVideo.summary}
                        rows={2}
                        onChange={(v) => setEditingVideo({ ...editingVideo, summary: v })}
                        className="sm:col-span-2"
                      />
                      <AdminTextarea
                        label="Catatan Editing & Ritme"
                        value={editingVideo.breakdown.editing}
                        rows={2}
                        onChange={(v) =>
                          setEditingVideo({
                            ...editingVideo,
                            breakdown: { ...editingVideo.breakdown, editing: v },
                          })
                        }
                        className="sm:col-span-2"
                      />
                      <AdminTextarea
                        label="Catatan Color Grading"
                        value={editingVideo.breakdown.colorGrading}
                        rows={2}
                        onChange={(v) =>
                          setEditingVideo({
                            ...editingVideo,
                            breakdown: { ...editingVideo.breakdown, colorGrading: v },
                          })
                        }
                        className="sm:col-span-2"
                      />
                      <AdminTextarea
                        label="Catatan Sound Design"
                        value={editingVideo.breakdown.soundDesign}
                        rows={2}
                        onChange={(v) =>
                          setEditingVideo({
                            ...editingVideo,
                            breakdown: { ...editingVideo.breakdown, soundDesign: v },
                          })
                        }
                        className="sm:col-span-2"
                      />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setEditingVideo(null)}
                        className="min-h-[40px] rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="min-h-[40px] rounded-lg bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                      >
                        Simpan Video
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {videos.map((video) => (
                      <div
                        key={video.id}
                        className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                            <ArtworkVisual
                              image={video.image}
                              artboard={video.artboard}
                              title={video.title}
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                              {video.title}
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                              {video.duration} · {video.year} · {video.client}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewVideo(false);
                              setEditingVideo(video);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteVideo(video.id)}
                            aria-label={`Hapus video ${video.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {videos.length === 0 && (
                      <p className="py-10 text-center text-sm text-zinc-500">
                        Belum ada karya video. Klik “Tambah Video” untuk mulai menambahkan.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: CADANGAN & RESET */}
            {activeTab === 'cadangan' && (
              <div className="space-y-6">
                <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
                  <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    Cadangan &amp; Reset Data
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Simpan salinan semua pengaturan Anda ke file JSON agar aman atau mudah
                    dipindahkan ke perangkat lain.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Unduh Cadangan (JSON)</span>
                  </button>

                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Pulihkan dari JSON</span>
                  </button>
                </div>

                <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    Kembalikan ke Pengaturan Awal
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Tindakan ini akan mengembalikan biodata, foto, teks, warna, serta seluruh
                    karya ke isi awal bawaan.
                  </p>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Semua Data</span>
                    </button>
                  ) : (
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setConfirmReset(false);
                          notify('Seluruh data landing page berhasil direset ke awal.');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                      >
                        <span>Ya, Reset Sekarang</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[40px] rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminInput: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}> = ({ label, value, onChange, type = 'text', placeholder, className = '' }) => (
  <div className={className}>
    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
      {label}
    </label>
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950"
    />
  </div>
);

const AdminTextarea: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  className?: string;
}> = ({ label, value, onChange, rows = 3, className = '' }) => (
  <div className={className}>
    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
      {label}
    </label>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400 dark:focus:bg-zinc-950"
    />
  </div>
);
