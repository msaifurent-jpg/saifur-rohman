import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_BIODATA,
  DEFAULT_SETTINGS,
  GRAPHIC_SUBCATEGORIES,
  type PortfolioProject,
  type SiteSettings,
  type UserBiodata,
  type VideoProject,
} from '../data/portfolioData';
import { OperationType, db, handleFirestoreError } from '../firebase';

const MAX_IMAGE_LEN = 450000;

function clampStr(value: string | undefined, fallback: string, maxLen: number): string {
  const trimmed = (value ?? '').trim();
  const base = trimmed.length > 0 ? trimmed : fallback;
  return base.slice(0, maxLen);
}

function clampOptionalStr(value: string | undefined, maxLen: number): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function clampStringList(list: string[] | undefined, maxItems = 20, maxLen = 120): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => String(item).trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `item-${Date.now()}`;
}

export function buildBiodataPayload(biodata: UserBiodata) {
  return {
    fullName: clampStr(biodata.fullName, DEFAULT_BIODATA.fullName, 120),
    role: clampStr(biodata.role, DEFAULT_BIODATA.role, 160),
    location: clampStr(biodata.location, DEFAULT_BIODATA.location, 120),
    availability: clampStr(biodata.availability, DEFAULT_BIODATA.availability, 120),
    experience: clampStr(biodata.experience, DEFAULT_BIODATA.experience, 120),
    education: clampStr(biodata.education, DEFAULT_BIODATA.education, 160),
    languages: clampStr(biodata.languages, DEFAULT_BIODATA.languages, 120),
    email: clampStr(biodata.email, DEFAULT_BIODATA.email, 160),
    whatsappNumber: clampStr(biodata.whatsappNumber, DEFAULT_BIODATA.whatsappNumber, 30),
    bio: clampStr(biodata.bio, DEFAULT_BIODATA.bio, 1200),
    photo:
      biodata.photo && biodata.photo.length <= MAX_IMAGE_LEN
        ? biodata.photo
        : DEFAULT_BIODATA.photo,
    updatedAt: serverTimestamp(),
  };
}

export function buildSettingsPayload(settings: SiteSettings) {
  const validAccent =
    settings.accentTheme === 'emerald' ||
    settings.accentTheme === 'cobalt' ||
    settings.accentTheme === 'zinc'
      ? settings.accentTheme
      : DEFAULT_SETTINGS.accentTheme;

  const validBg =
    settings.backgroundPreset === 'mist' ||
    settings.backgroundPreset === 'sunset' ||
    settings.backgroundPreset === 'cloud'
      ? settings.backgroundPreset
      : DEFAULT_SETTINGS.backgroundPreset;

  const cleanedSocials = Array.isArray(settings.socials)
    ? settings.socials
        .slice(0, 12)
        .map((s) => ({
          label: clampStr(s.label, 'Link', 40),
          href: clampStr(s.href, 'https://', 300),
        }))
    : DEFAULT_SETTINGS.socials;

  const cleanedSubs = clampStringList(settings.graphicSubCategories, 20, 80);

  return {
    portfolioTitle: clampStr(settings.portfolioTitle, DEFAULT_SETTINGS.portfolioTitle, 120),
    portfolioSubtitle: clampStr(
      settings.portfolioSubtitle,
      DEFAULT_SETTINGS.portfolioSubtitle,
      400
    ),
    contactTitle: clampStr(settings.contactTitle, DEFAULT_SETTINGS.contactTitle, 120),
    contactSubtitle: clampStr(settings.contactSubtitle, DEFAULT_SETTINGS.contactSubtitle, 400),
    footerCopyright: clampStr(settings.footerCopyright, DEFAULT_SETTINGS.footerCopyright, 60),
    accentTheme: validAccent,
    backgroundPreset: validBg,
    showCategoryCounts: Boolean(settings.showCategoryCounts),
    socials: cleanedSocials,
    graphicSubCategories: cleanedSubs.length > 0 ? cleanedSubs : GRAPHIC_SUBCATEGORIES,
    updatedAt: serverTimestamp(),
  };
}

export function buildProjectPayload(project: PortfolioProject, sortOrder: number) {
  const safeId = sanitizeId(project.id);
  const payload: Record<string, unknown> = {
    id: safeId,
    index: clampStr(project.index, String(sortOrder + 1).padStart(2, '0'), 10),
    title: clampStr(project.title, 'Karya Tanpa Judul', 160),
    category: project.category === 'Video Editing' ? 'Video Editing' : 'Desain Grafis',
    year: clampStr(project.year, String(new Date().getFullYear()), 10),
    client: clampStr(project.client, 'Klien Pribadi', 120),
    role: clampStr(project.role, 'Desainer', 120),
    duration: clampStr(project.duration, '2 Minggu', 60),
    aspect: project.aspect === 'portrait' ? 'portrait' : 'landscape',
    summary: clampStr(project.summary, 'Deskripsi singkat proyek.', 800),
    challenge: clampStr(project.challenge, '-', 1200),
    outcome: clampStr(project.outcome, '-', 1200),
    deliverables: clampStringList(project.deliverables, 20, 120),
    tools: clampStringList(project.tools, 20, 80),
    sortOrder,
    updatedAt: serverTimestamp(),
  };

  if (project.subCategory) {
    const sub = clampOptionalStr(project.subCategory, 80);
    if (sub) payload.subCategory = sub;
  }
  if (typeof project.featured === 'boolean') {
    payload.featured = project.featured;
  }
  if (project.image && project.image.length <= MAX_IMAGE_LEN) {
    payload.image = project.image;
  }
  const alt = clampOptionalStr(project.imageAlt, 300);
  if (alt) payload.imageAlt = alt;
  const artboard = clampOptionalStr(project.artboard, 60);
  if (artboard) payload.artboard = artboard;

  return { safeId, payload };
}

export function buildVideoPayload(video: VideoProject, sortOrder: number) {
  const safeId = sanitizeId(video.id);
  const safeDurationSeconds = Math.min(
    86400,
    Math.max(1, Number.isFinite(video.durationSeconds) ? Math.round(video.durationSeconds) : 60)
  );

  const chapters = Array.isArray(video.chapters)
    ? video.chapters.slice(0, 20).map((c) => ({
        label: clampStr(c.label, 'Bab', 80),
        time: clampStr(c.time, '00:00', 20),
        ratio: Math.min(1, Math.max(0.01, Number.isFinite(c.ratio) ? c.ratio : 0.25)),
      }))
    : [];

  const payload: Record<string, unknown> = {
    id: safeId,
    index: clampStr(video.index, String(sortOrder + 1).padStart(2, '0'), 10),
    title: clampStr(video.title, 'Video Tanpa Judul', 160),
    format: clampStr(video.format, 'Commercial · 16:9', 80),
    year: clampStr(video.year, String(new Date().getFullYear()), 10),
    client: clampStr(video.client, 'Klien Pribadi', 120),
    duration: clampStr(video.duration, '01:00', 20),
    durationSeconds: safeDurationSeconds,
    role: clampStr(video.role, 'Video Editor', 120),
    summary: clampStr(video.summary, 'Deskripsi singkat video.', 800),
    breakdown: {
      editing: clampStr(
        video.breakdown?.editing,
        'Pemotongan ritmik rapi mengikuti narasi utama.',
        600
      ),
      colorGrading: clampStr(
        video.breakdown?.colorGrading,
        'Koreksi warna seimbang dan natural.',
        600
      ),
      soundDesign: clampStr(
        video.breakdown?.soundDesign,
        'Penyeimbangan audio bersih dan jernih.',
        600
      ),
    },
    specs: clampStr(video.specs, '4K · 24fps', 120),
    software: clampStringList(video.software, 20, 80),
    chapters,
    sortOrder,
    updatedAt: serverTimestamp(),
  };

  if (video.image && video.image.length <= MAX_IMAGE_LEN) {
    payload.image = video.image;
  }
  const alt = clampOptionalStr(video.imageAlt, 300);
  if (alt) payload.imageAlt = alt;
  const artboard = clampOptionalStr(video.artboard, 60);
  if (artboard) payload.artboard = artboard;

  return { safeId, payload };
}

export interface CloudPortfolioSnapshot {
  hasRemoteData: boolean;
  biodata: UserBiodata | null;
  settings: SiteSettings | null;
  projects: PortfolioProject[];
  videos: VideoProject[];
}

export async function fetchPublicPortfolio(): Promise<CloudPortfolioSnapshot> {
  try {
    const [bioSnap, settingsSnap, projectsSnap, videosSnap] = await Promise.all([
      getDoc(doc(db, 'siteContent', 'biodata')),
      getDoc(doc(db, 'siteContent', 'settings')),
      getDocs(
        query(
          collection(db, 'projects'),
          where('category', 'in', ['Desain Grafis', 'Video Editing']),
          limit(100)
        )
      ),
      getDocs(
        query(collection(db, 'videos'), where('durationSeconds', '>=', 1), limit(100))
      ),
    ]);

    const biodata = bioSnap.exists()
      ? ({ ...DEFAULT_BIODATA, ...(bioSnap.data() as Partial<UserBiodata>) } as UserBiodata)
      : null;

    const settingsRaw = settingsSnap.exists()
      ? (settingsSnap.data() as Partial<SiteSettings>)
      : null;
    const settings = settingsRaw
      ? ({
          ...DEFAULT_SETTINGS,
          ...settingsRaw,
          graphicSubCategories:
            Array.isArray(settingsRaw.graphicSubCategories) &&
            settingsRaw.graphicSubCategories.length > 0
              ? settingsRaw.graphicSubCategories
              : GRAPHIC_SUBCATEGORIES,
        } as SiteSettings)
      : null;

    const projects = projectsSnap.docs
      .map((d) => {
        const raw = d.data() as PortfolioProject & { sortOrder?: number };
        return { raw, order: typeof raw.sortOrder === 'number' ? raw.sortOrder : 9999 };
      })
      .sort((a, b) => a.order - b.order)
      .map((item) => item.raw);

    const videos = videosSnap.docs
      .map((d) => {
        const raw = d.data() as VideoProject & { sortOrder?: number };
        return { raw, order: typeof raw.sortOrder === 'number' ? raw.sortOrder : 9999 };
      })
      .sort((a, b) => a.order - b.order)
      .map((item) => item.raw);

    const hasRemoteData = Boolean(biodata || settings || projects.length > 0 || videos.length > 0);
    return { hasRemoteData, biodata, settings, projects, videos };
  } catch (error) {
    console.warn('Gagal memuat data cloud, menggunakan tampilan awal sementara.', error);
    return {
      hasRemoteData: false,
      biodata: null,
      settings: null,
      projects: [],
      videos: [],
    };
  }
}

export async function saveBiodataToCloud(biodata: UserBiodata): Promise<void> {
  const path = 'siteContent/biodata';
  try {
    await setDoc(doc(db, 'siteContent', 'biodata'), buildBiodataPayload(biodata));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSettingsToCloud(settings: SiteSettings): Promise<void> {
  const path = 'siteContent/settings';
  try {
    await setDoc(doc(db, 'siteContent', 'settings'), buildSettingsPayload(settings));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProjectToCloud(
  project: PortfolioProject,
  sortOrder: number
): Promise<void> {
  const { safeId, payload } = buildProjectPayload(project, sortOrder);
  const path = `projects/${safeId}`;
  try {
    await setDoc(doc(db, 'projects', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProjectFromCloud(projectId: string): Promise<void> {
  const safeId = sanitizeId(projectId);
  const path = `projects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'projects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveVideoToCloud(
  video: VideoProject,
  sortOrder: number
): Promise<void> {
  const { safeId, payload } = buildVideoPayload(video, sortOrder);
  const path = `videos/${safeId}`;
  try {
    await setDoc(doc(db, 'videos', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVideoFromCloud(videoId: string): Promise<void> {
  const safeId = sanitizeId(videoId);
  const path = `videos/${safeId}`;
  try {
    await deleteDoc(doc(db, 'videos', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function publishAllToCloud(data: {
  biodata: UserBiodata;
  settings: SiteSettings;
  projects: PortfolioProject[];
  videos: VideoProject[];
}): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteContent', 'biodata'), buildBiodataPayload(data.biodata));
    batch.set(doc(db, 'siteContent', 'settings'), buildSettingsPayload(data.settings));

    data.projects.forEach((project, idx) => {
      const { safeId, payload } = buildProjectPayload(project, idx);
      batch.set(doc(db, 'projects', safeId), payload);
    });

    data.videos.forEach((video, idx) => {
      const { safeId, payload } = buildVideoPayload(video, idx);
      batch.set(doc(db, 'videos', safeId), payload);
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-publish');
  }
}
