export type ProjectCategory =
  | 'Semua'
  | 'Desain Grafis'
  | 'Video Editing';

export type GraphicSubCategory = string;

export type ArtboardVariant =
  | 'swiss-type-system'
  | 'saas-analytics-ui'
  | 'wellness-mobile-ui'
  | 'botanical-risograph'
  | 'nocturne-architecture'
  | 'video-launch-film'
  | 'video-doc-cut'
  | 'video-music-reel'
  | 'sosmed-content-grid'
  | 'desk-calendar-design'
  | 'jersey-apparel-design'
  | 'sticker-branding-sheet';

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'Semua'>;
  subCategory?: GraphicSubCategory;
  year: string;
  client: string;
  role: string;
  duration: string;
  aspect: 'landscape' | 'portrait';
  featured?: boolean;
  image?: string;
  imageAlt?: string;
  artboard?: ArtboardVariant;
  summary: string;
  challenge: string;
  outcome: string;
  deliverables: string[];
  tools: string[];
}

export interface VideoProject {
  id: string;
  index: string;
  title: string;
  format: string;
  year: string;
  client: string;
  duration: string;
  durationSeconds: number;
  role: string;
  image?: string;
  imageAlt?: string;
  artboard?: ArtboardVariant;
  summary: string;
  breakdown: {
    editing: string;
    colorGrading: string;
    soundDesign: string;
  };
  specs: string;
  software: string[];
  chapters: { label: string; time: string; ratio: number }[];
}

export interface ClientTestimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  projectType: string;
  result: string;
}

export interface UserBiodata {
  fullName: string;
  role: string;
  location: string;
  availability: string;
  experience: string;
  education: string;
  languages: string;
  email: string;
  whatsappNumber: string;
  bio: string;
  photo: string;
}

export const DEFAULT_BIODATA: UserBiodata = {
  fullName: 'MOH SAIFURROHMAN',
  role: 'Desainer Grafis & Video Editor',
  location: 'Jakarta, Indonesia',
  availability: 'Terbuka untuk proyek baru',
  experience: '5+ Tahun (2021–Sekarang)',
  education: 'S1 Desain Komunikasi Visual',
  languages: 'Bahasa Indonesia & Inggris',
  email: 'halo@saifurrohman.id',
  whatsappNumber: '6289512761251',
  bio: 'Halo! Saya membantu brand, UMKM, dan kreator membuat desain grafis yang rapi serta video editing yang enak ditonton — mulai dari identitas visual, poster, tata letak cetak, hingga film pendek dan konten kampanye.',
  photo: '/src/assets/images/avatar_designer_portrait_1797737073702.jpg',
};

export interface SocialLink {
  label: string;
  href: string;
}

export type AccentTheme = 'emerald' | 'cobalt' | 'zinc';
export type BackgroundPreset = 'mist' | 'sunset' | 'cloud';

export interface SiteSettings {
  portfolioTitle: string;
  portfolioSubtitle: string;
  contactTitle: string;
  contactSubtitle: string;
  footerCopyright: string;
  accentTheme: AccentTheme;
  backgroundPreset: BackgroundPreset;
  showCategoryCounts: boolean;
  socials: SocialLink[];
  graphicSubCategories: GraphicSubCategory[];
}

export const BACKGROUND_PRESETS: Record<
  BackgroundPreset,
  {
    label: string;
    description: string;
    className: string;
    swatch: string;
  }
> = {
  mist: {
    label: 'Embun Pagi',
    description: 'Mint & biru langit lembut',
    className: 'bg-soft-mist',
    swatch: 'bg-gradient-to-br from-[#B5E5D5] via-[#C6DFF6] to-[#D6D3F5]',
  },
  sunset: {
    label: 'Senja Pastel',
    description: 'Peach hangat & lavender tenang',
    className: 'bg-soft-sunset',
    swatch: 'bg-gradient-to-br from-[#F7D1C2] via-[#E3D5F5] to-[#F7E6C4]',
  },
  cloud: {
    label: 'Awan Sejuk',
    description: 'Biru lembut & aqua pucat',
    className: 'bg-soft-cloud',
    swatch: 'bg-gradient-to-br from-[#C4DCF8] via-[#CED8F4] to-[#C2E5EA]',
  },
};

export const ACCENT_THEMES: Record<
  AccentTheme,
  {
    label: string;
    buttonBg: string;
    buttonHover: string;
    swatch: string;
    textAccent: string;
    ring: string;
  }
> = {
  emerald: {
    label: 'Hijau Segar',
    buttonBg: 'bg-[#15803D] text-white dark:bg-[#16A34A] dark:text-zinc-950',
    buttonHover: 'hover:bg-[#166534] dark:hover:bg-[#22C55E]',
    swatch: 'bg-[#15803D]',
    textAccent: 'text-[#15803D] dark:text-[#4ADE80]',
    ring: 'focus-visible:ring-[#15803D] dark:focus-visible:ring-[#22C55E]',
  },
  cobalt: {
    label: 'Biru Modern',
    buttonBg: 'bg-[#2563EB] text-white dark:bg-[#3B82F6] dark:text-zinc-950',
    buttonHover: 'hover:bg-[#1D4ED8] dark:hover:bg-[#60A5FA]',
    swatch: 'bg-[#2563EB]',
    textAccent: 'text-[#2563EB] dark:text-[#60A5FA]',
    ring: 'focus-visible:ring-[#2563EB] dark:focus-visible:ring-[#3B82F6]',
  },
  zinc: {
    label: 'Monokrom',
    buttonBg: 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950',
    buttonHover: 'hover:bg-zinc-800 dark:hover:bg-white',
    swatch: 'bg-zinc-900 dark:bg-zinc-100',
    textAccent: 'text-zinc-950 dark:text-zinc-100',
    ring: 'focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100',
  },
};

export const PROFILE = {
  name: DEFAULT_BIODATA.fullName,
  city: DEFAULT_BIODATA.location,
  availability: DEFAULT_BIODATA.availability,
  email: DEFAULT_BIODATA.email,
  whatsappNumber: DEFAULT_BIODATA.whatsappNumber,
  whatsappDisplay: '+62 895-1276-1251',
  heroImage: '/src/assets/images/hero_studio_desk_1797736123792.jpg',
  heroImageAlt:
    'Meja kerja studio desain minimalis MOH SAIFURROHMAN dengan laptop dan monitor menampilkan tata letak tipografi Swiss',
  socials: [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'Behance', href: 'https://behance.net' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'Vimeo', href: 'https://vimeo.com' },
  ],
};

export const GRAPHIC_SUBCATEGORIES: GraphicSubCategory[] = [
  'Desain Content Sosmed',
  'Desain Kalender',
  'Desain Jersey & Kaos',
  'Desain Stiker & Branding',
  'Lain-lain',
];

export const DEFAULT_SETTINGS: SiteSettings = {
  portfolioTitle: 'Portofolio Saya',
  portfolioSubtitle:
    'Pilih kategori di bawah untuk menyaring hasil karya, lalu klik salah satu kartu untuk melihat penjelasan lengkap atau memutar pratinjau video.',
  contactTitle: 'Kontak',
  contactSubtitle:
    'Hubungi saya langsung melalui WhatsApp atau email untuk berdiskusi mengenai proyek desain dan video editing.',
  footerCopyright: '© 2026',
  accentTheme: 'emerald',
  backgroundPreset: 'mist',
  showCategoryCounts: true,
  socials: PROFILE.socials,
  graphicSubCategories: GRAPHIC_SUBCATEGORIES,
};

export function normalizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return DEFAULT_BIODATA.whatsappNumber;
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(raw: string): string {
  const digits = normalizeWhatsAppNumber(raw);
  if (digits.startsWith('62') && digits.length >= 10) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${digits}`;
}

export function createWhatsAppUrl(message?: string, customNumber?: string): string {
  const defaultMsg =
    'Halo, saya tertarik mendiskusikan proyek desain atau video editing dengan Anda.';
  const target = normalizeWhatsAppNumber(customNumber || PROFILE.whatsappNumber);
  return `https://wa.me/${target}?text=${encodeURIComponent(
    message || defaultMsg
  )}`;
}

export const STUDIO_METRICS = [
  { value: '68+', label: 'Proyek Desain & Video Selesai (2021–2026)' },
  { value: '42', label: 'Klien Brand, Studio & Startup Aktif' },
  { value: '14 jt+', label: 'Total Tayangan Video Kampanye' },
  { value: '4,9 / 5', label: 'Penilaian Kepuasan Klien Langsung' },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Semua',
  'Desain Grafis',
  'Video Editing',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'arc-studio-identity',
    index: '01',
    title: 'Identitas Visual ARC Studio',
    category: 'Desain Grafis',
    subCategory: 'Desain Stiker & Branding',
    year: '2026',
    client: 'ARC Architectural Design',
    role: 'Art Direction & Identitas Merek',
    duration: '5 Minggu',
    aspect: 'landscape',
    featured: true,
    image: '/src/assets/images/work_graphic_brand_1797736125932.jpg',
    imageAlt:
      'Presentasi identitas visual ARC Studio berupa kartu nama emboss, kotak kemasan putih matte, dan amplop di atas batu travertine',
    summary:
      'Sistem identitas menyeluruh untuk biro arsitektur kontemporer — dari monogram, panduan tipografi, hingga kemasan presentasi klien berbahan kertas katun.',
    challenge:
      'Klien membutuhkan citra visual yang tenang dan presisi agar selaras dengan pendekatan arsitektur tropis minimalis mereka saat mengikuti tender proyek residensial dan hotel.',
    outcome:
      'Sistem cetak dan digital baru meningkatkan konsistensi presentasi di seluruh titik sentuh dan membantu biro memenangkan 3 proyek komersial baru dalam 4 bulan pertama.',
    deliverables: [
      'Logo & Monogram',
      'Sistem Tipografi',
      'Stationery & Packaging',
      'Panduan Merek 48 Halaman',
    ],
    tools: ['Adobe Illustrator', 'InDesign', 'Photoshop'],
  },
  {
    id: 'sosmed-carousel-kopi',
    index: '02',
    title: 'Desain Konten Sosmed Kopi Karsa',
    category: 'Desain Grafis',
    subCategory: 'Desain Content Sosmed',
    year: '2026',
    client: 'Karsa Roastery',
    role: 'Social Media Designer',
    duration: '2 Minggu',
    aspect: 'landscape',
    artboard: 'sosmed-content-grid',
    summary:
      'Paket 24 template feed carousel dan story Instagram berirama rapi agar konten promo bulanan mudah diproduksi ulang oleh tim internal.',
    challenge:
      'Tampilan akun sebelumnya terasa tidak konsisten antara promo harian, edukasi seduh, dan pengumuman menu musiman.',
    outcome:
      'Rata-rata simpanan (save) postingan carousel naik 62% dan proses desain harian menjadi jauh lebih cepat.',
    deliverables: [
      '12 Template Carousel 4:5',
      '12 Template Story 9:16',
      'Panduan Warna & Font',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Canva'],
  },
  {
    id: 'kalender-meja-2027',
    index: '03',
    title: 'Kalender Meja Minimalis 2027',
    category: 'Desain Grafis',
    subCategory: 'Desain Kalender',
    year: '2026',
    client: 'Biro Karya Nusantara',
    role: 'Graphic & Print Designer',
    duration: '2 Minggu',
    aspect: 'landscape',
    artboard: 'desk-calendar-design',
    summary:
      'Desain kalender meja 12 bulan dengan grid tanggal besar yang mudah dibaca, ruang catatan harian, serta penanda hari libur nasional yang bersih.',
    challenge:
      'Klien menginginkan souvenir akhir tahun yang fungsional di meja kerja tanpa terlihat penuh dengan teks promosi perusahaan.',
    outcome:
      'Dicetak 1.000 eksemplar dengan kualitas warna akurat dan mendapatkan respon positif dari seluruh mitra klien.',
    deliverables: [
      'Layout 14 Halaman Siap Cetak',
      'Mockup Presentasi Klien',
      'File Separasi Offset CMYK',
    ],
    tools: ['Adobe InDesign', 'Illustrator'],
  },
  {
    id: 'jersey-komunitas-lari',
    index: '04',
    title: 'Jersey & Kaos Komunitas Lari',
    category: 'Desain Grafis',
    subCategory: 'Desain Jersey & Kaos',
    year: '2025',
    client: 'Pagi Berlari Club',
    role: 'Apparel Graphic Designer',
    duration: '2 Minggu',
    aspect: 'landscape',
    artboard: 'jersey-apparel-design',
    summary:
      'Desain pola jersey sublimasi bernapas dan kaos katun edisi gathering dengan tipografi tegas yang nyaman dilihat dari kejauhan.',
    challenge:
      'Menyatukan logo sponsor tanpa mengganggu estetika utama jersey agar tetap enak dipakai di luar acara lomba.',
    outcome:
      'Batch pertama 250 pcs ludes dipesan dalam 5 hari pertama pembukaan pre-order komunitas.',
    deliverables: [
      'Pola Jersey Depan & Belakang',
      'Desain Kaos Katun 2 Warna',
      'File Vector Sablon & Sublim',
    ],
    tools: ['Adobe Illustrator', 'Photoshop'],
  },
  {
    id: 'stiker-branding-umkm',
    index: '05',
    title: 'Paket Stiker Branding & Segel Kemasan',
    category: 'Desain Grafis',
    subCategory: 'Desain Stiker & Branding',
    year: '2025',
    client: 'Dapur Lestari',
    role: 'Brand & Packaging Designer',
    duration: '1 Minggu',
    aspect: 'landscape',
    artboard: 'sticker-branding-sheet',
    summary:
      'Satu set stiker die-cut label produk, stiker segel kotak pengiriman, dan kartu ucapan terima kasih siap cetak untuk UMKM kuliner.',
    challenge:
      'Menjaga ukuran font tetap tajam di area cetak kecil dan memastikan kontras warna jelas pada stiker kraft maupun vinil doff.',
    outcome:
      'Tampilan kemasan terlihat jauh lebih profesional di foto ulasan pembeli dan mempermudah pengenalan merek.',
    deliverables: [
      'Lembar Stiker Die-Cut A3',
      'Garis Potong Kiss-Cut',
      'Label Varian Rasa',
    ],
    tools: ['Adobe Illustrator', 'CorelDRAW'],
  },
  {
    id: 'poster-modernis-galeri',
    index: '06',
    title: 'Poster Pameran Bentuk & Ruang',
    category: 'Desain Grafis',
    subCategory: 'Lain-lain',
    year: '2025',
    client: 'Galeri 45',
    role: 'Desainer Grafis',
    duration: '2 Minggu',
    aspect: 'portrait',
    image: '/src/assets/images/work_graphic_poster_1797736128008.jpg',
    imageAlt:
      'Poster pameran geometris modernis berwarna hitam, krem, dan biru kobalt dalam bingkai tipis di dinding galeri',
    summary:
      'Eksplorasi komposisi geometris dan ruang negatif untuk seri poster pameran arsitektur modernis di ruang galeri.',
    challenge:
      'Menjaga keseimbangan visual antara bentuk abstrak berani dan informasi jadwal pameran agar tetap terbaca dari jarak lima meter.',
    outcome:
      'Menarik lebih dari 2.400 pengunjung selama 6 minggu pameran serta terpilih dalam kurasi tahunan poster grafis.',
    deliverables: [
      'Poster Seri B1 & A2',
      'Katalog Lipat Pameran',
      'Aset Media Sosial',
    ],
    tools: ['Adobe InDesign', 'Illustrator'],
  },
  {
    id: 'karsa-monograf-buku',
    index: '07',
    title: 'Tata Letak Monograf Karsa',
    category: 'Desain Grafis',
    subCategory: 'Lain-lain',
    year: '2024',
    client: 'Penerbit Garis Lurus',
    role: 'Editorial & Type Designer',
    duration: '6 Minggu',
    aspect: 'landscape',
    artboard: 'swiss-type-system',
    summary:
      'Desain sistem grid 12 kolom dan tata letak buku monograf 240 halaman yang mendokumentasikan karya arsitek independen Asia Tenggara.',
    challenge:
      'Menyatukan esai panjang, denah teknis, dan ratusan foto dokumentasi dengan format berbeda ke dalam satu ritme baca yang lapang.',
    outcome:
      'Cetakan pertama 1.500 eksemplar ludes terjual dalam pameran buku desain independen di Jakarta dan Singapura.',
    deliverables: [
      'Konsep Grid & Tipografi',
      'Layout 240 Halaman',
      'Pengawasan Cetak Offset',
    ],
    tools: ['Adobe InDesign', 'Illustrator'],
  },
];

export const VIDEO_PROJECTS: VideoProject[] = [
  {
    id: 'kopi-senja-film',
    index: '01',
    title: 'Ritual Pagi — Film Brand Kopi Karsa',
    format: 'Commercial Film · 16:9',
    year: '2026',
    client: 'Karsa Roastery',
    duration: '01:48',
    durationSeconds: 108,
    role: 'Lead Editor & Colorist',
    image: '/src/assets/images/work_video_showreel_1797736127958.jpg',
    imageAlt:
      'Cuplikan sinematik video editing penyeduhan kopi pour-over dengan cahaya matahari dramatis di kafe brutalist',
    summary:
      'Film pendek komersial berirama tenang yang menyoroti detail penyeduhan manual, tekstur uap kopi, dan atmosfer ruang kafe pada jam buka pagi.',
    breakdown: {
      editing:
        'Pemotongan ritmik lambat (L-cut & match-cut) untuk menjaga aliran napas penonton sepanjang durasi 108 detik.',
      colorGrading:
        'Nuansa film analog 35mm dengan bayangan hijau-biru dingin dan highlight tembaga hangat agar warna kopi tetap kaya.',
      soundDesign:
        'Desain audio berlapis dari rekaman asli tuangan air, denting keramik, dan atmosfer ruangan tanpa musik yang mengganggu.',
    },
    specs: '4K ProRes 422 · 24fps · 2.39:1',
    software: ['DaVinci Resolve Studio', 'Premiere Pro'],
    chapters: [
      { label: 'Pembuka Ruang', time: '00:00', ratio: 0.2 },
      { label: 'Gilingan & Aroma', time: '00:22', ratio: 0.24 },
      { label: 'Ritual Tuang', time: '00:48', ratio: 0.34 },
      { label: 'Penutup Brand', time: '01:25', ratio: 0.22 },
    ],
  },
  {
    id: 'peluncuran-produk-nadi',
    index: '02',
    title: 'Film Peluncuran Aplikasi Nadi 2.0',
    format: 'Product Launch · 16:9',
    year: '2026',
    client: 'PT Nadi Finansial Digital',
    duration: '01:15',
    durationSeconds: 75,
    role: 'Editor & Motion Graphics',
    artboard: 'video-launch-film',
    summary:
      'Video peluncuran produk cepat dan presisi yang menggabungkan footage langsung dengan animasi antarmuka aplikasi berirama perkusi.',
    breakdown: {
      editing:
        'Struktur 3 babak padat: masalah arus kas harian, demonstrasi fitur utama, dan ajakan unduh di 5 detik terakhir.',
      colorGrading:
        'Kontras bersih bernuansa netral dingin agar layar UI pada perangkat terlihat akurat dan tajam.',
      soundDesign:
        'Sinkronisasi efek klik mikro dan transisi whoosh lembut mengikuti tempo 112 BPM.',
    },
    specs: '4K H.265 · 60fps · 16:9 & 9:16 Cutdown',
    software: ['After Effects', 'Premiere Pro'],
    chapters: [
      { label: 'Hook Masalah', time: '00:00', ratio: 0.2 },
      { label: 'Demo UI Cepat', time: '00:15', ratio: 0.48 },
      { label: 'Testimoni Singkat', time: '00:51', ratio: 0.16 },
      { label: 'Call to Action', time: '01:03', ratio: 0.16 },
    ],
  },
  {
    id: 'dokumenter-perajin-kayu',
    index: '03',
    title: 'Tangan yang Membentuk — Dokumenter Mini',
    format: 'Documentary Short · 16:9',
    year: '2025',
    client: 'Studio Kayu Jepara',
    duration: '04:32',
    durationSeconds: 272,
    role: 'Offline/Online Editor',
    artboard: 'video-doc-cut',
    summary:
      'Potret dokumenter singkat tentang generasi ketiga perajin furnitur jati yang memadukan teknik sambungan tradisional dengan desain modern.',
    breakdown: {
      editing:
        'Merangkum 6 jam rekaman wawancara menjadi narasi intim yang bertumpu pada jeda emosional dan suara pahat.',
      colorGrading:
        'Palet tanah natural yang mempertahankan serat kayu asli dan cahaya alami bengkel sore hari.',
      soundDesign:
        'Pembersihan noise ruang kerja lalu menonjolkan kembali tekstur suara serut kayu sebagai latar naratif.',
    },
    specs: '4K UHD · 24fps · Stereo Master',
    software: ['DaVinci Resolve Studio', 'Audition'],
    chapters: [
      { label: 'Bengkel Pagi', time: '00:00', ratio: 0.18 },
      { label: 'Cerita Keluarga', time: '00:49', ratio: 0.3 },
      { label: 'Proses Sambungan', time: '02:10', ratio: 0.34 },
      { label: 'Karya Akhir', time: '03:42', ratio: 0.18 },
    ],
  },
  {
    id: 'reel-kampanye-vertikal',
    index: '04',
    title: 'Seri Reels Kampanye Ruang & Gaya',
    format: 'Social Campaign · 9:16 & 16:9',
    year: '2025',
    client: 'Kolektif Lokal Jakarta',
    duration: '00:54',
    durationSeconds: 54,
    role: 'Video Editor & Typography',
    artboard: 'video-music-reel',
    summary:
      'Paket 6 potongan video kampanye berdurasi pendek dengan tipografi kinetik bersih yang dirancang khusus untuk retensi 3 detik pertama.',
    breakdown: {
      editing:
        'J-cut agresif dan pergantian framing tiap 1,4 detik untuk menjaga perhatian di feed media sosial.',
      colorGrading:
        'Penyesuaian kontras ringan agar teks subtitle putih tetap terbaca pada layar ponsel dengan kecerahan rendah.',
      soundDesign:
        'Beat-matching ketat pada ketukan drum dan mastering loudness optimal untuk platform mobile.',
    },
    specs: '1080×1920 & 1920×1080 · 30fps',
    software: ['Premiere Pro', 'After Effects'],
    chapters: [
      { label: 'Visual Hook', time: '00:00', ratio: 0.15 },
      { label: 'Montase Koleksi', time: '00:08', ratio: 0.45 },
      { label: 'Highlight Detail', time: '00:32', ratio: 0.24 },
      { label: 'End Card', time: '00:45', ratio: 0.16 },
    ],
  },
];

export const CLIENT_TESTIMONIALS: ClientTestimonial[] = [
  {
    id: 'testi-nadia',
    quote:
      'MOH SAIFURROHMAN langsung memahami visi tenang dan presisi yang kami cari. Identitas visual baru membuat presentasi tender kami jauh lebih meyakinkan dan membantu menutup tiga kontrak komersial baru dalam satu kuartal.',
    author: 'Nadia Kusuma',
    role: 'Co-Founder & Principal Architect',
    company: 'ARC Architectural Design',
    projectType: 'Identitas Visual & Kemasan',
    result: '3 tender komersial baru dalam 4 bulan',
  },
  {
    id: 'testi-bima',
    quote:
      'Proses editing video peluncuran bersama MOH SAIFURROHMAN sangat terstruktur dan rapi. Alur cerita menjadi jauh lebih padat sehingga retensi penonton kami meningkat tajam.',
    author: 'Bima Mahendra',
    role: 'Head of Product',
    company: 'PT Nadi Finansial Digital',
    projectType: 'Video Peluncuran & Desain Kampanye',
    result: '+38% peningkatan retensi penonton',
  },
  {
    id: 'testi-citra',
    quote:
      'Sensibilitas ritme dan color grading MOH SAIFURROHMAN luar biasa. Film brand berdurasi kurang dari dua menit itu terasa seperti karya sinema pendek dan menjadi aset kampanye dengan tingkat tontonan tuntas tertinggi kami.',
    author: 'Citra Larasati',
    role: 'Marketing Director',
    company: 'Karsa Roastery',
    projectType: 'Video Editing & Color Grading',
    result: '68% completion rate di kanal digital',
  },
];
