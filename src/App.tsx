import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  ArrowUpRight,
  Check,
  Copy,
  FolderCog,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
  DEFAULT_BIODATA,
  DEFAULT_SETTINGS,
  GRAPHIC_SUBCATEGORIES,
  PORTFOLIO_PROJECTS,
  PROJECT_CATEGORIES,
  VIDEO_PROJECTS,
  createWhatsAppUrl,
  formatWhatsAppDisplay,
  type GraphicSubCategory,
  type PortfolioProject,
  type ProjectCategory,
  type SiteSettings,
  type UserBiodata,
  type VideoProject,
} from './data/portfolioData';
import { AdminDashboard, type AdminTab } from './components/AdminDashboard';
import { ArtworkVisual } from './components/ArtworkVisual';
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { Header } from './components/Header';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { ProfileSection } from './components/ProfileSection';
import { ProjectLightbox } from './components/ProjectLightbox';
import { ScrollReveal } from './components/ScrollReveal';
import { SocialIcon, getSocialHoverClass } from './components/SocialIcon';
import { SubCategoryManager } from './components/SubCategoryManager';
import { ThemeToggle } from './components/ThemeToggle';
import { VideoModal } from './components/VideoModal';
import { auth, isVerifiedOwner } from './firebase';
import {
  deleteProjectFromCloud,
  deleteVideoFromCloud,
  fetchPublicPortfolio,
  publishAllToCloud,
  saveBiodataToCloud,
  saveProjectToCloud,
  saveSettingsToCloud,
  saveVideoToCloud,
} from './services/portfolioStore';

type GalleryEntry =
  | { kind: 'project'; data: PortfolioProject }
  | { kind: 'video'; data: VideoProject };

type SubCategoryFilter = 'Semua Desain' | GraphicSubCategory;

const SITE_STORAGE_KEY = 'portfolio-site-v1';

const DEFAULT_SUBCATEGORY_BY_ID: Record<string, GraphicSubCategory> = {
  'arc-studio-identity': 'Desain Stiker & Branding',
  'sosmed-carousel-kopi': 'Desain Content Sosmed',
  'kalender-meja-2027': 'Desain Kalender',
  'jersey-komunitas-lari': 'Desain Jersey & Kaos',
  'stiker-branding-umkm': 'Desain Stiker & Branding',
  'poster-modernis-galeri': 'Lain-lain',
  'karsa-monograf-buku': 'Lain-lain',
};

interface PersistedSiteData {
  biodata: UserBiodata;
  settings: SiteSettings;
  projects: PortfolioProject[];
  videos: VideoProject[];
  seededSubcategories?: boolean;
}

function loadSiteData(): PersistedSiteData {
  const fallback: PersistedSiteData = {
    biodata: DEFAULT_BIODATA,
    settings: DEFAULT_SETTINGS,
    projects: PORTFOLIO_PROJECTS,
    videos: VIDEO_PROJECTS,
    seededSubcategories: true,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(SITE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedSiteData>;
    let loadedProjects: PortfolioProject[] = Array.isArray(parsed.projects)
      ? parsed.projects
          .filter((p) => p.category === 'Desain Grafis')
          .map((p) => ({
            ...p,
            subCategory:
              p.subCategory || DEFAULT_SUBCATEGORY_BY_ID[p.id] || 'Lain-lain',
          }))
      : PORTFOLIO_PROJECTS;

    if (!parsed.seededSubcategories) {
      const existingIds = new Set(loadedProjects.map((p) => p.id));
      const newSamples = PORTFOLIO_PROJECTS.filter((sample) => !existingIds.has(sample.id));
      loadedProjects = [...loadedProjects, ...newSamples];
    }

    loadedProjects = loadedProjects.map((p, i) => ({
      ...p,
      index: String(i + 1).padStart(2, '0'),
    }));

    const loadedBiodata: UserBiodata = { ...DEFAULT_BIODATA, ...(parsed.biodata || {}) };
    if (loadedBiodata.role === 'Desainer Grafis, UI/UX, Ilustrator & Video Editor') {
      loadedBiodata.role = DEFAULT_BIODATA.role;
    }
    if (
      loadedBiodata.bio ===
      'Halo! Saya membantu brand, UMKM, dan tim produk membuat desain yang rapi, mudah dipahami, dan enak dilihat — mulai dari logo, tampilan aplikasi, ilustrasi, hingga editing video.'
    ) {
      loadedBiodata.bio = DEFAULT_BIODATA.bio;
    }
    const loadedSettings: SiteSettings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings || {}),
      graphicSubCategories:
        parsed.settings &&
        Array.isArray(parsed.settings.graphicSubCategories) &&
        parsed.settings.graphicSubCategories.length > 0
          ? parsed.settings.graphicSubCategories
          : GRAPHIC_SUBCATEGORIES,
    };
    return {
      biodata: loadedBiodata,
      settings: loadedSettings,
      projects: loadedProjects.length > 0 ? loadedProjects : PORTFOLIO_PROJECTS,
      videos: Array.isArray(parsed.videos) ? parsed.videos : VIDEO_PROJECTS,
      seededSubcategories: true,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialData = useMemo(() => loadSiteData(), []);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });
  const [biodata, setBiodata] = useState<UserBiodata>(initialData.biodata);
  const [settings, setSettings] = useState<SiteSettings>(initialData.settings);
  const [projects, setProjects] = useState<PortfolioProject[]>(initialData.projects);
  const [videos, setVideos] = useState<VideoProject[]>(initialData.videos);

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [hasRemoteData, setHasRemoteData] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const isOwner = useMemo(() => isVerifiedOwner(authUser), [authUser]);

  const biodataTimerRef = useRef<number | null>(null);
  const settingsTimerRef = useRef<number | null>(null);
  const projectsRef = useRef<PortfolioProject[]>(initialData.projects);
  const videosRef = useRef<VideoProject[]>(initialData.videos);

  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminLaunch, setAdminLaunch] = useState<{
    tab: AdminTab;
    projectId?: string | 'new' | null;
    videoId?: string | 'new' | null;
    subCategory?: GraphicSubCategory;
  }>({ tab: 'profil', projectId: null, videoId: null });
  const [isPortfolioEditMode, setIsPortfolioEditMode] = useState<boolean>(false);
  const [showInlineSubManager, setShowInlineSubManager] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [portfolioNotice, setPortfolioNotice] = useState<string>('');
  const noticeTimerRef = useRef<number | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('Semua');
  const [renderedCategory, setRenderedCategory] = useState<ProjectCategory>('Semua');
  const [activeSubCategory, setActiveSubCategory] =
    useState<SubCategoryFilter>('Semua Desain');
  const [renderedSubCategory, setRenderedSubCategory] =
    useState<SubCategoryFilter>('Semua Desain');
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const filterTimerRef = useRef<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoProject | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const subCategories = useMemo<GraphicSubCategory[]>(() => {
    return settings.graphicSubCategories && settings.graphicSubCategories.length > 0
      ? settings.graphicSubCategories
      : GRAPHIC_SUBCATEGORIES;
  }, [settings.graphicSubCategories]);

  const fallbackSubCategory = useMemo<GraphicSubCategory>(() => {
    return subCategories.includes('Lain-lain')
      ? 'Lain-lain'
      : subCategories[0] || 'Lain-lain';
  }, [subCategories]);

  const accent = ACCENT_THEMES[settings.accentTheme] || ACCENT_THEMES.emerald;
  const bgPreset =
    BACKGROUND_PRESETS[settings.backgroundPreset] || BACKGROUND_PRESETS.mist;

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // Abaikan
    }
  }, [isDark]);

  useEffect(() => {
    try {
      const payload: PersistedSiteData = {
        biodata,
        settings,
        projects,
        videos,
        seededSubcategories: true,
      };
      localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Abaikan jika penyimpanan lokal penuh
    }
  }, [biodata, settings, projects, videos]);

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    videosRef.current = videos;
  }, [videos]);

  // Monitor autentikasi pemilik
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!isVerifiedOwner(user)) {
        setIsAdminOpen(false);
        setIsPortfolioEditMode(false);
        setShowInlineSubManager(false);
        setPendingDeleteId(null);
      }
    });
    return unsubscribe;
  }, []);

  // Muat konten publik terbaru dari Firestore sekali saat halaman dibuka
  useEffect(() => {
    let active = true;
    fetchPublicPortfolio().then((snapshot) => {
      if (!active) return;
      if (snapshot.hasRemoteData) {
        setHasRemoteData(true);
        if (snapshot.biodata) setBiodata(snapshot.biodata);
        if (snapshot.settings) setSettings(snapshot.settings);
        if (snapshot.projects.length > 0) setProjects(snapshot.projects);
        if (snapshot.videos.length > 0) setVideos(snapshot.videos);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Buka login pemilik jika URL berakhiran #admin
  useEffect(() => {
    if (!authReady) return;
    const handleHash = () => {
      if (window.location.hash === '#admin') {
        if (isOwner) {
          setIsAdminOpen(true);
        } else {
          setIsAuthModalOpen(true);
        }
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [authReady, isOwner]);

  useEffect(() => {
    document.title = `${biodata.fullName} — Portofolio Desain Grafis & Video Editing`;
  }, [biodata.fullName]);

  useEffect(() => {
    return () => {
      if (filterTimerRef.current !== null) {
        window.clearTimeout(filterTimerRef.current);
      }
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      if (biodataTimerRef.current !== null) {
        window.clearTimeout(biodataTimerRef.current);
      }
      if (settingsTimerRef.current !== null) {
        window.clearTimeout(settingsTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      activeSubCategory !== 'Semua Desain' &&
      !subCategories.includes(activeSubCategory)
    ) {
      setActiveSubCategory('Semua Desain');
      setRenderedSubCategory('Semua Desain');
    }
  }, [subCategories, activeSubCategory]);

  const showPortfolioNotice = (msg: string) => {
    setPortfolioNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => setPortfolioNotice(''), 2600);
  };

  const handleToggleTheme = () => setIsDark((prev) => !prev);

  const persistBiodata = (next: UserBiodata) => {
    setBiodata(next);
    if (!isOwner) return;
    if (biodataTimerRef.current !== null) {
      window.clearTimeout(biodataTimerRef.current);
    }
    biodataTimerRef.current = window.setTimeout(() => {
      saveBiodataToCloud(next)
        .then(() => setHasRemoteData(true))
        .catch(() => {
          showPortfolioNotice('Gagal menyimpan biodata ke cloud. Coba lagi.');
        });
    }, 900);
  };

  const persistSettings = (next: SiteSettings) => {
    setSettings(next);
    if (!isOwner) return;
    if (settingsTimerRef.current !== null) {
      window.clearTimeout(settingsTimerRef.current);
    }
    settingsTimerRef.current = window.setTimeout(() => {
      saveSettingsToCloud(next)
        .then(() => setHasRemoteData(true))
        .catch(() => {
          showPortfolioNotice('Gagal menyimpan pengaturan ke cloud. Coba lagi.');
        });
    }, 900);
  };

  const persistProjects = (next: PortfolioProject[]) => {
    const prev = projectsRef.current;
    setProjects(next);
    if (!isOwner) return;
    const prevMap = new Map(prev.map((p) => [p.id, p]));
    const nextIds = new Set(next.map((p) => p.id));

    prev.forEach((p) => {
      if (!nextIds.has(p.id)) {
        deleteProjectFromCloud(p.id).catch(() => {
          showPortfolioNotice('Gagal menghapus karya di cloud.');
        });
      }
    });

    next.forEach((p, idx) => {
      const old = prevMap.get(p.id);
      if (!old || JSON.stringify(old) !== JSON.stringify(p)) {
        saveProjectToCloud(p, idx)
          .then(() => setHasRemoteData(true))
          .catch(() => {
            showPortfolioNotice('Gagal menyimpan perubahan karya ke cloud.');
          });
      }
    });
  };

  const persistVideos = (next: VideoProject[]) => {
    const prev = videosRef.current;
    setVideos(next);
    if (!isOwner) return;
    const prevMap = new Map(prev.map((v) => [v.id, v]));
    const nextIds = new Set(next.map((v) => v.id));

    prev.forEach((v) => {
      if (!nextIds.has(v.id)) {
        deleteVideoFromCloud(v.id).catch(() => {
          showPortfolioNotice('Gagal menghapus video di cloud.');
        });
      }
    });

    next.forEach((v, idx) => {
      const old = prevMap.get(v.id);
      if (!old || JSON.stringify(old) !== JSON.stringify(v)) {
        saveVideoToCloud(v, idx)
          .then(() => setHasRemoteData(true))
          .catch(() => {
            showPortfolioNotice('Gagal menyimpan perubahan video ke cloud.');
          });
      }
    });
  };

  const handlePublishAll = async () => {
    if (!isOwner) return;
    setIsPublishing(true);
    try {
      await publishAllToCloud({ biodata, settings, projects, videos });
      setHasRemoteData(true);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSignOutOwner = async () => {
    try {
      await signOut(auth);
    } finally {
      setIsAdminOpen(false);
      setIsPortfolioEditMode(false);
      setShowInlineSubManager(false);
      setPendingDeleteId(null);
      if (window.location.hash === '#admin') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetAll = () => {
    setBiodata(DEFAULT_BIODATA);
    setSettings(DEFAULT_SETTINGS);
    setProjects(PORTFOLIO_PROJECTS);
    setVideos(VIDEO_PROJECTS);
    try {
      localStorage.removeItem(SITE_STORAGE_KEY);
    } catch {
      // Abaikan
    }
    if (isOwner) {
      publishAllToCloud({
        biodata: DEFAULT_BIODATA,
        settings: DEFAULT_SETTINGS,
        projects: PORTFOLIO_PROJECTS,
        videos: VIDEO_PROJECTS,
      })
        .then(() => setHasRemoteData(true))
        .catch(() => {
          showPortfolioNotice('Gagal mereset data cloud.');
        });
    }
  };

  const handleImportAll = (payload: PersistedSiteData) => {
    setBiodata(payload.biodata);
    setSettings(payload.settings);
    setProjects(payload.projects);
    setVideos(payload.videos);
    if (isOwner) {
      publishAllToCloud(payload)
        .then(() => setHasRemoteData(true))
        .catch(() => {
          showPortfolioNotice('Gagal mempublikasikan data cadangan ke cloud.');
        });
    }
  };

  const handleNavigateSection = (sectionId: string) => {
    if (isAdminOpen) {
      setIsAdminOpen(false);
      if (window.location.hash === '#admin') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenAdmin = (options?: {
    tab?: AdminTab;
    projectId?: string | 'new' | null;
    videoId?: string | 'new' | null;
    subCategory?: GraphicSubCategory;
  }) => {
    if (!isOwner) {
      setSelectedProject(null);
      setSelectedVideo(null);
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedProject(null);
    setSelectedVideo(null);
    setAdminLaunch({
      tab: options?.tab ?? 'profil',
      projectId: options?.projectId ?? null,
      videoId: options?.videoId ?? null,
      subCategory: options?.subCategory,
    });
    setIsAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSubCategory = (name: string) => {
    if (!isOwner) return;
    const cleaned = name.trim();
    if (!cleaned || subCategories.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      return;
    }
    const nextSettings: SiteSettings = {
      ...settings,
      graphicSubCategories: [...(settings.graphicSubCategories || GRAPHIC_SUBCATEGORIES), cleaned],
    };
    persistSettings(nextSettings);
    showPortfolioNotice(`Sub menu "${cleaned}" ditambahkan.`);
  };

  const handleRenameSubCategory = (oldName: string, newName: string) => {
    if (!isOwner) return;
    const cleaned = newName.trim();
    if (!cleaned || cleaned === oldName) return;
    const nextSettings: SiteSettings = {
      ...settings,
      graphicSubCategories: (settings.graphicSubCategories || GRAPHIC_SUBCATEGORIES).map((s) =>
        s === oldName ? cleaned : s
      ),
    };
    const nextProjects = projects.map((p) =>
      p.subCategory === oldName ? { ...p, subCategory: cleaned } : p
    );
    persistSettings(nextSettings);
    persistProjects(nextProjects);
    if (activeSubCategory === oldName) setActiveSubCategory(cleaned);
    if (renderedSubCategory === oldName) setRenderedSubCategory(cleaned);
    showPortfolioNotice(`Sub menu diubah menjadi "${cleaned}".`);
  };

  const handleDeleteSubCategory = (name: string) => {
    if (!isOwner || subCategories.length <= 1) return;
    const remaining = subCategories.filter((s) => s !== name);
    const targetFallback = remaining.includes('Lain-lain')
      ? 'Lain-lain'
      : remaining[0];
    const nextSettings: SiteSettings = {
      ...settings,
      graphicSubCategories: remaining,
    };
    const nextProjects = projects.map((p) =>
      p.subCategory === name ? { ...p, subCategory: targetFallback } : p
    );
    persistSettings(nextSettings);
    persistProjects(nextProjects);
    if (activeSubCategory === name) {
      setActiveSubCategory('Semua Desain');
      setRenderedSubCategory('Semua Desain');
    }
    showPortfolioNotice(
      `Sub menu "${name}" dihapus. Karya dipindahkan ke ${targetFallback}.`
    );
  };

  const handleQuickMoveProjectSubCategory = (
    projectId: string,
    nextSub: GraphicSubCategory
  ) => {
    if (!isOwner) return;
    const target = projects.find((p) => p.id === projectId);
    if (!target || (target.subCategory || fallbackSubCategory) === nextSub) return;
    const nextProjects = projects.map((p) =>
      p.id === projectId ? { ...p, subCategory: nextSub } : p
    );
    persistProjects(nextProjects);
    showPortfolioNotice(`"${target.title}" dipindahkan ke ${nextSub}.`);
  };

  const handleDeleteProject = (id: string) => {
    if (!isOwner) return;
    const target = projects.find((p) => p.id === id);
    const nextProjects = projects
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, index: String(i + 1).padStart(2, '0') }));
    persistProjects(nextProjects);
    setPendingDeleteId(null);
    if (target) showPortfolioNotice(`"${target.title}" dihapus.`);
  };

  const handleDeleteVideo = (id: string) => {
    if (!isOwner) return;
    const target = videos.find((v) => v.id === id);
    const nextVideos = videos
      .filter((v) => v.id !== id)
      .map((v, i) => ({ ...v, index: String(i + 1).padStart(2, '0') }));
    persistVideos(nextVideos);
    setPendingDeleteId(null);
    if (target) showPortfolioNotice(`Video "${target.title}" dihapus.`);
  };

  const handleCategoryChange = (category: ProjectCategory) => {
    if (category === activeCategory) return;
    setActiveCategory(category);
    if (category !== 'Desain Grafis') {
      setActiveSubCategory('Semua Desain');
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
    }

    if (prefersReduced) {
      setRenderedCategory(category);
      if (category !== 'Desain Grafis') {
        setRenderedSubCategory('Semua Desain');
      }
      setIsTransitioning(false);
      return;
    }

    setIsTransitioning(true);
    filterTimerRef.current = window.setTimeout(() => {
      setRenderedCategory(category);
      if (category !== 'Desain Grafis') {
        setRenderedSubCategory('Semua Desain');
      }
      setIsTransitioning(false);
    }, 150);
  };

  const handleSubCategoryChange = (sub: SubCategoryFilter) => {
    if (sub === activeSubCategory) return;
    setActiveSubCategory(sub);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (filterTimerRef.current !== null) {
      window.clearTimeout(filterTimerRef.current);
    }

    if (prefersReduced) {
      setRenderedSubCategory(sub);
      setIsTransitioning(false);
      return;
    }

    setIsTransitioning(true);
    filterTimerRef.current = window.setTimeout(() => {
      setRenderedSubCategory(sub);
      setIsTransitioning(false);
    }, 140);
  };

  const allGalleryEntries = useMemo<GalleryEntry[]>(() => {
    const projectEntries: GalleryEntry[] = projects.map((data) => ({
      kind: 'project',
      data,
    }));
    const videoEntries: GalleryEntry[] = videos.map((data) => ({
      kind: 'video',
      data,
    }));
    return [...projectEntries, ...videoEntries];
  }, [projects, videos]);

  const displayedEntries = useMemo<GalleryEntry[]>(() => {
    if (renderedCategory === 'Semua') return allGalleryEntries;
    if (renderedCategory === 'Video Editing') {
      return allGalleryEntries.filter((entry) => entry.kind === 'video');
    }
    return allGalleryEntries.filter((entry) => {
      if (entry.kind !== 'project' || entry.data.category !== 'Desain Grafis') {
        return false;
      }
      if (renderedSubCategory === 'Semua Desain') return true;
      const itemSub = entry.data.subCategory || fallbackSubCategory;
      return itemSub === renderedSubCategory;
    });
  }, [allGalleryEntries, renderedCategory, renderedSubCategory, fallbackSubCategory]);

  const filteredProjects = useMemo<PortfolioProject[]>(() => {
    if (renderedCategory === 'Semua' || renderedCategory === 'Video Editing') {
      return projects;
    }
    return projects.filter((item) => {
      if (renderedSubCategory === 'Semua Desain') return true;
      return (item.subCategory || fallbackSubCategory) === renderedSubCategory;
    });
  }, [projects, renderedCategory, renderedSubCategory, fallbackSubCategory]);

  const subCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'Semua Desain': projects.length,
    };
    subCategories.forEach((sub) => {
      counts[sub] = 0;
    });
    projects.forEach((p) => {
      const sub =
        p.subCategory && counts[p.subCategory] !== undefined
          ? p.subCategory
          : fallbackSubCategory;
      counts[sub] = (counts[sub] || 0) + 1;
    });
    return counts;
  }, [projects, subCategories, fallbackSubCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      Semua: projects.length + videos.length,
      'Desain Grafis': 0,
      'Video Editing': videos.length,
    };
    projects.forEach((p) => {
      if (p.category === 'Desain Grafis') {
        counts['Desain Grafis'] += 1;
      }
    });
    return counts;
  }, [projects, videos]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(biodata.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const directWaUrl = createWhatsAppUrl(
    `Halo ${biodata.fullName}, saya melihat portofolio Anda dan ingin berdiskusi tentang proyek.`,
    biodata.whatsappNumber
  );

  return (
    <div
      className={`min-h-screen text-[#142026] transition-colors duration-300 dark:text-[#EEF4F7] ${bgPreset.className}`}
    >
      <Header
        name={biodata.fullName}
        whatsappNumber={biodata.whatsappNumber}
        accentTheme={settings.accentTheme}
        isOwner={isOwner}
        isAdminOpen={isOwner && isAdminOpen}
        onOpenAdmin={handleOpenAdmin}
        onNavigateSection={handleNavigateSection}
      />

      {isOwner && isAdminOpen ? (
        <main>
          <AdminDashboard
            biodata={biodata}
            settings={settings}
            projects={projects}
            videos={videos}
            isDark={isDark}
            ownerEmail={authUser?.email}
            hasRemoteData={hasRemoteData}
            isPublishing={isPublishing}
            initialTab={adminLaunch.tab}
            initialEditProjectId={adminLaunch.projectId}
            initialEditVideoId={adminLaunch.videoId}
            initialSubCategory={adminLaunch.subCategory}
            onToggleTheme={handleToggleTheme}
            onUpdateBiodata={persistBiodata}
            onUpdateSettings={persistSettings}
            onUpdateProjects={persistProjects}
            onUpdateVideos={persistVideos}
            onAddSubCategory={handleAddSubCategory}
            onRenameSubCategory={handleRenameSubCategory}
            onDeleteSubCategory={handleDeleteSubCategory}
            onPublishAll={handlePublishAll}
            onSignOut={handleSignOutOwner}
            onResetAll={handleResetAll}
            onImportAll={(payload) => {
              handleImportAll({
                ...payload,
                settings: {
                  ...DEFAULT_SETTINGS,
                  ...payload.settings,
                  graphicSubCategories:
                    Array.isArray(payload.settings.graphicSubCategories) &&
                    payload.settings.graphicSubCategories.length > 0
                      ? payload.settings.graphicSubCategories
                      : GRAPHIC_SUBCATEGORIES,
                },
              });
            }}
            onBackToSite={() => {
              const cameFromPortfolio =
                adminLaunch.tab === 'karya' || adminLaunch.tab === 'video';
              setAdminLaunch({ tab: 'profil', projectId: null, videoId: null });
              setIsAdminOpen(false);
              if (window.location.hash === '#admin') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              }
              if (cameFromPortfolio) {
                window.setTimeout(() => {
                  document.getElementById('portofolio')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        </main>
      ) : (
        <main>
          {/* 1. FOTO PROFIL & BIODATA LENGKAP */}
          <ProfileSection
            biodata={biodata}
            socials={settings.socials}
            accentTheme={settings.accentTheme}
            isOwner={isOwner}
            onUpdate={persistBiodata}
            onResetAll={handleResetAll}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
          />

          {/* 2. TAB PORTOFOLIO SAYA */}
          <section
            id="portofolio"
            className="scroll-mt-20 border-t border-slate-300/45 py-16 lg:py-20 dark:border-white/10"
          >
            <div className="mx-auto max-w-5xl px-6">
              <ScrollReveal>
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                        {settings.portfolioTitle}
                      </h2>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {settings.portfolioSubtitle}
                      </p>
                    </div>

                    {isOwner && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsPortfolioEditMode((prev) => {
                              const next = !prev;
                              if (!next) {
                                setShowInlineSubManager(false);
                                setPendingDeleteId(null);
                              }
                              return next;
                            });
                          }}
                          aria-pressed={isPortfolioEditMode}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                            isPortfolioEditMode
                              ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                              : 'border-white/85 bg-white/75 text-zinc-800 backdrop-blur-sm hover:border-zinc-400 hover:bg-white dark:border-white/15 dark:bg-[#14202B]/75 dark:text-zinc-200 dark:hover:border-white/30'
                          }`}
                        >
                          {isPortfolioEditMode ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Selesai Mengatur</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Edit Portofolio</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Baris Aksi Cepat saat Mode Edit Portofolio Aktif */}
                  {isOwner && isPortfolioEditMode && (
                    <div className="animate-soft-enter flex flex-col justify-between gap-3 rounded-xl border border-slate-300/70 bg-white/80 p-4 backdrop-blur-sm sm:flex-row sm:items-center dark:border-white/15 dark:bg-[#13202B]/85">
                      <div className="text-xs text-zinc-700 dark:text-zinc-300">
                        <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                          Mode Pengaturan Portofolio Aktif
                        </p>
                        <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                          Gunakan pilihan kategori di bawah tiap kartu untuk memindahkan karya sesuai bagiannya.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowInlineSubManager((prev) => !prev)}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            showInlineSubManager
                              ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                              : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <FolderCog className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Atur Sub Menu</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (activeCategory === 'Video Editing') {
                              handleOpenAdmin({ tab: 'video', videoId: 'new' });
                            } else {
                              handleOpenAdmin({
                                tab: 'karya',
                                projectId: 'new',
                                subCategory:
                                  activeSubCategory !== 'Semua Desain'
                                    ? activeSubCategory
                                    : undefined,
                              });
                            }
                          }}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${accent.buttonBg} ${accent.buttonHover}`}
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {activeCategory === 'Video Editing' ? 'Tambah Video' : 'Tambah Karya'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {isOwner && isPortfolioEditMode && showInlineSubManager && (
                    <div className="animate-soft-enter">
                      <SubCategoryManager
                        subCategories={subCategories}
                        counts={subCategoryCounts}
                        onAdd={handleAddSubCategory}
                        onRename={handleRenameSubCategory}
                        onDelete={handleDeleteSubCategory}
                        onClose={() => setShowInlineSubManager(false)}
                        compact
                      />
                    </div>
                  )}

                  {portfolioNotice && (
                    <div
                      role="status"
                      className="animate-soft-enter flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-zinc-800 backdrop-blur-sm dark:border-white/15 dark:bg-[#14202B]/90 dark:text-zinc-100"
                    >
                      <Check className={`h-3.5 w-3.5 shrink-0 ${accent.textAccent}`} aria-hidden="true" />
                      <span>{portfolioNotice}</span>
                    </div>
                  )}

                  {/* Tab Kategori Interaktif */}
                  <CategoryFilterBar
                    categories={PROJECT_CATEGORIES}
                    activeCategory={activeCategory}
                    counts={categoryCounts}
                    showCounts={settings.showCategoryCounts}
                    onChange={handleCategoryChange}
                  />

                  {/* Sub Menu Khusus Desain Grafis */}
                  {activeCategory === 'Desain Grafis' && (
                    <div
                      role="group"
                      aria-label="Sub kategori Desain Grafis"
                      className="animate-soft-enter flex flex-wrap items-center gap-2 pt-1"
                    >
                      {(['Semua Desain', ...subCategories] as SubCategoryFilter[]).map(
                        (sub) => {
                          const isActive = activeSubCategory === sub;
                          return (
                            <button
                              key={sub}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => handleSubCategoryChange(sub)}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                                isActive
                                  ? 'border-zinc-950 bg-zinc-950 text-white shadow-sm dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                                  : 'border-white/80 bg-white/60 text-zinc-700 backdrop-blur-sm hover:border-slate-300 hover:bg-white dark:border-white/12 dark:bg-[#14202B]/70 dark:text-zinc-300 dark:hover:border-white/25 dark:hover:bg-[#1B2B39]'
                              }`}
                            >
                              <span>{sub}</span>
                              {settings.showCategoryCounts && (
                                <span
                                  className={`font-mono text-[10px] tabular-nums ${
                                    isActive
                                      ? 'text-white/75 dark:text-zinc-600'
                                      : 'text-zinc-400 dark:text-zinc-500'
                                  }`}
                                >
                                  {subCategoryCounts[sub] ?? 0}
                                </span>
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4 border-b border-slate-300/45 pb-4 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                    <p aria-live="polite" className="tabular-nums">
                      Menampilkan {displayedEntries.length} karya
                      {renderedCategory === 'Desain Grafis' &&
                      renderedSubCategory !== 'Semua Desain'
                        ? ` · ${renderedCategory} · ${renderedSubCategory}`
                        : renderedCategory !== 'Semua'
                          ? ` · ${renderedCategory}`
                          : ' dari semua kategori'}
                    </p>
                    {(activeCategory !== 'Semua' ||
                      activeSubCategory !== 'Semua Desain') && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            activeCategory === 'Desain Grafis' &&
                            activeSubCategory !== 'Semua Desain'
                          ) {
                            handleSubCategoryChange('Semua Desain');
                          } else {
                            handleCategoryChange('Semua');
                          }
                        }}
                        className="font-medium text-zinc-700 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline dark:text-zinc-300 dark:hover:text-zinc-50"
                      >
                        {activeCategory === 'Desain Grafis' &&
                        activeSubCategory !== 'Semua Desain'
                          ? 'Semua Desain'
                          : 'Lihat semua'}
                      </button>
                    )}
                  </div>
                </div>
              </ScrollReveal>

              {/* Grid Karya */}
              <div
                className={`mt-8 grid grid-cols-1 gap-x-6 gap-y-10 transition-[opacity,transform] duration-200 ease-out sm:grid-cols-2 ${
                  renderedCategory === 'Video Editing' ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
                } ${
                  isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
                }`}
              >
                {displayedEntries.map((entry, idx) => {
                  if (entry.kind === 'video') {
                    const video = entry.data;
                    return (
                      <article
                        key={`${renderedCategory}-video-${video.id}`}
                        style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                        className="animate-gallery-in group flex flex-col"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedVideo(video)}
                          aria-label={`Putar pratinjau video ${video.title}`}
                          className="flex h-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAFAFA] dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-[#09090B]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 transition-colors duration-200 group-hover:border-zinc-400 dark:border-zinc-800 dark:group-hover:border-zinc-600">
                            <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                              <ArtworkVisual
                                image={video.image}
                                imageAlt={video.imageAlt}
                                artboard={video.artboard}
                                title={video.title}
                              />
                            </div>
                            <div
                              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-200 group-hover:bg-black/35"
                              aria-hidden="true"
                            >
                              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                                <Play className="ml-0.5 h-4 w-4" />
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="truncate">
                              Video Editing ·{' '}
                              <span className="font-mono tabular-nums">{video.duration}</span>
                            </span>
                            <span className="font-mono tabular-nums shrink-0">{video.year}</span>
                          </div>

                          <div className="mt-1 flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-zinc-600 dark:text-zinc-50 dark:group-hover:text-zinc-300">
                              {video.title}
                            </h3>
                            <ArrowUpRight
                              className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950 dark:group-hover:text-zinc-100"
                              aria-hidden="true"
                            />
                          </div>

                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {video.summary}
                          </p>
                        </button>

                        {isOwner && isPortfolioEditMode && (
                          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white/85 p-2 backdrop-blur-sm dark:border-white/15 dark:bg-[#13202B]/85">
                            <span className="truncate px-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                              Video Editing
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {pendingDeleteId === `video-${video.id}` ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteVideo(video.id)}
                                    className="inline-flex min-h-[30px] items-center rounded-md bg-red-600 px-2.5 text-[11px] font-medium text-white hover:bg-red-700"
                                  >
                                    Hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteId(null)}
                                    className="inline-flex min-h-[30px] items-center rounded-md border border-zinc-200 px-2 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAdmin({ tab: 'video', videoId: video.id })}
                                    className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-zinc-200 px-2.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                  >
                                    <Pencil className="h-3 w-3" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteId(`video-${video.id}`)}
                                    aria-label={`Hapus video ${video.title}`}
                                    className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                                  >
                                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  }

                  const project = entry.data;
                  const currentSub =
                    project.subCategory && subCategories.includes(project.subCategory)
                      ? project.subCategory
                      : fallbackSubCategory;
                  return (
                    <article
                      key={`${renderedCategory}-${project.id}`}
                      style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                      className="animate-gallery-in group flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Buka detail karya ${project.title}`}
                        className="flex h-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAFAFA] dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-[#09090B]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition-colors duration-200 group-hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:group-hover:border-zinc-600">
                          <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                            <ArtworkVisual
                              image={project.image}
                              imageAlt={project.imageAlt}
                              artboard={project.artboard}
                              title={project.title}
                            />
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="truncate">
                            {renderedCategory === 'Desain Grafis'
                              ? currentSub
                              : `Desain Grafis · ${currentSub}`}
                          </span>
                          <span className="font-mono tabular-nums shrink-0">{project.year}</span>
                        </div>

                        <div className="mt-1 flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-zinc-600 dark:text-zinc-50 dark:group-hover:text-zinc-300">
                            {project.title}
                          </h3>
                          <ArrowUpRight
                            className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-950 dark:group-hover:text-zinc-100"
                            aria-hidden="true"
                          />
                        </div>

                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {project.summary}
                        </p>
                      </button>

                      {isOwner && isPortfolioEditMode && (
                        <div className="mt-3 flex flex-col gap-2 rounded-lg border border-slate-200/90 bg-white/85 p-2.5 backdrop-blur-sm dark:border-white/15 dark:bg-[#13202B]/85">
                          <label className="block text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                            Kelompok Desain Grafis
                            <select
                              aria-label={`Kelompok untuk ${project.title}`}
                              value={currentSub}
                              onChange={(e) =>
                                handleQuickMoveProjectSubCategory(project.id, e.target.value)
                              }
                              className="mt-1 block min-h-[34px] w-full rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            >
                              {subCategories.map((sub) => (
                                <option key={sub} value={sub}>
                                  {sub}
                                </option>
                              ))}
                            </select>
                          </label>

                          <div className="flex items-center justify-end gap-1.5">
                            {pendingDeleteId === `project-${project.id}` ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProject(project.id)}
                                  className="inline-flex min-h-[30px] items-center rounded-md bg-red-600 px-2.5 text-[11px] font-medium text-white hover:bg-red-700"
                                >
                                  Ya, Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="inline-flex min-h-[30px] items-center rounded-md border border-zinc-200 px-2 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenAdmin({ tab: 'karya', projectId: project.id })
                                  }
                                  className="inline-flex min-h-[30px] flex-1 items-center justify-center gap-1 rounded-md border border-zinc-200 px-2.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                  <span>Edit Detail</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(`project-${project.id}`)}
                                  aria-label={`Hapus karya ${project.title}`}
                                  className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {displayedEntries.length === 0 && (
                <div className="mt-10 rounded-xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-[#111113]">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {isOwner ? (
                      <>
                        Belum ada karya pada kategori ini. Tambahkan melalui{' '}
                        <button
                          type="button"
                          onClick={() => {
                            if (activeCategory === 'Video Editing') {
                              handleOpenAdmin({ tab: 'video', videoId: 'new' });
                            } else {
                              handleOpenAdmin({
                                tab: 'karya',
                                projectId: 'new',
                                subCategory:
                                  activeSubCategory !== 'Semua Desain'
                                    ? activeSubCategory
                                    : undefined,
                              });
                            }
                          }}
                          className="font-semibold text-zinc-950 underline underline-offset-4 dark:text-zinc-50"
                        >
                          Dashboard Admin
                        </button>
                        .
                      </>
                    ) : (
                      'Belum ada karya yang ditampilkan pada kategori ini.'
                    )}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 3. KONTAK RINGKAS */}
          <section
            id="kontak"
            className="scroll-mt-20 border-t border-slate-300/45 bg-white/45 py-14 backdrop-blur-sm dark:border-white/10 dark:bg-[#0D1720]/55"
          >
            <div className="mx-auto max-w-5xl px-6">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {settings.contactTitle}
                  </h2>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {settings.contactSubtitle}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{biodata.location}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className={`h-3.5 w-3.5 ${accent.textAccent}`} aria-hidden="true" />
                          <span>Email disalin</span>
                        </>
                      ) : (
                        <>
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{biodata.email}</span>
                          <Copy className="h-3 w-3 opacity-60" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0D0D10] ${accent.buttonBg} ${accent.buttonHover} ${accent.ring}`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    WhatsApp {formatWhatsAppDisplay(biodata.whatsappNumber)}
                  </span>
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* FOOTER RINGKAS */}
      <footer className="border-t border-slate-300/45 bg-white/55 py-8 backdrop-blur-sm dark:border-white/10 dark:bg-[#0B141C]/65">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-5 px-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              {biodata.fullName}
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{biodata.location}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">{settings.footerCopyright}</span>
            <button
              type="button"
              onClick={() => {
                if (isOwner) {
                  handleOpenAdmin({ tab: 'profil' });
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              aria-label="Akses pemilik"
              title="Akses pemilik"
              className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400/70 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500/70 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {settings.socials.map((social, idx) => (
              <a
                key={`${social.label}-${idx}`}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200/80 bg-white/75 text-zinc-700 transition-[transform,color,background-color,border-color] duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-white/15 dark:bg-[#172532]/80 dark:text-zinc-200 dark:focus-visible:ring-zinc-100 ${getSocialHoverClass(social.label, social.href)}`}
              >
                <SocialIcon label={social.label} href={social.href} className="h-4 w-4" />
              </a>
            ))}
            <ThemeToggle
              isDark={isDark}
              onToggle={handleToggleTheme}
              className="ml-1 min-h-[36px] py-1.5"
            />
          </div>
        </div>
      </footer>

      {/* Modal Detail Karya */}
      <ProjectLightbox
        project={selectedProject}
        projects={filteredProjects}
        ownerName={biodata.fullName}
        whatsappNumber={biodata.whatsappNumber}
        accentTheme={settings.accentTheme}
        onClose={() => setSelectedProject(null)}
        onSelect={(project) => setSelectedProject(project)}
        onEdit={
          isOwner
            ? (project) => handleOpenAdmin({ tab: 'karya', projectId: project.id })
            : undefined
        }
      />

      {/* Modal Pratinjau Video */}
      <VideoModal
        video={selectedVideo}
        ownerName={biodata.fullName}
        whatsappNumber={biodata.whatsappNumber}
        onClose={() => setSelectedVideo(null)}
        onEdit={
          isOwner
            ? (video) => handleOpenAdmin({ tab: 'video', videoId: video.id })
            : undefined
        }
      />

      {/* Modal Login Pemilik (tersembunyi dari pengunjung umum) */}
      <OwnerAuthModal
        isOpen={isAuthModalOpen}
        accentTheme={settings.accentTheme}
        onClose={() => {
          setIsAuthModalOpen(false);
          if (window.location.hash === '#admin') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        onAuthenticated={() => {
          setIsAuthModalOpen(false);
          setIsAdminOpen(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
