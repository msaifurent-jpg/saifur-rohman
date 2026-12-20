import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Camera,
  Check,
  MessageCircle,
  Pencil,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  DEFAULT_BIODATA,
  createWhatsAppUrl,
  formatWhatsAppDisplay,
  type AccentTheme,
  type SocialLink,
  type UserBiodata,
} from '../data/portfolioData';
import { SocialIcon, getSocialHoverClass } from './SocialIcon';
import { ThemeToggle } from './ThemeToggle';

interface ProfileSectionProps {
  biodata: UserBiodata;
  socials?: SocialLink[];
  accentTheme?: AccentTheme;
  isOwner: boolean;
  onUpdate: (next: UserBiodata) => void;
  onResetAll: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

function resizeImageToDataUrl(file: File, maxSize = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia di browser ini.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  biodata,
  socials = [],
  accentTheme = 'emerald',
  isOwner,
  onUpdate,
  onResetAll,
  isDark,
  onToggleTheme,
}) => {
  const accent = ACCENT_THEMES[accentTheme];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserBiodata>(biodata);
  const [photoError, setPhotoError] = useState<string>('');
  const [photoImgFailed, setPhotoImgFailed] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string>('');

  useEffect(() => {
    setDraft(biodata);
    setPhotoImgFailed(false);
  }, [biodata]);

  useEffect(() => {
    if (!isOwner && isEditing) {
      setIsEditing(false);
    }
  }, [isOwner, isEditing]);

  const showSavedFeedback = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2600);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Pilih file gambar berformat JPG, PNG, atau WebP.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Ukuran foto terlalu besar (maksimal 10 MB).');
      return;
    }

    try {
      setPhotoError('');
      const resizedDataUrl = await resizeImageToDataUrl(file);
      onUpdate({ ...biodata, photo: resizedDataUrl });
      showSavedFeedback('Foto profil diperbarui.');
    } catch {
      setPhotoError('Foto gagal dimuat. Silakan coba gambar lain.');
    }
  };

  const handleResetPhoto = () => {
    setPhotoError('');
    onUpdate({ ...biodata, photo: DEFAULT_BIODATA.photo });
    showSavedFeedback('Foto dikembalikan ke default.');
  };

  const handleSaveBiodata = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: UserBiodata = {
      ...biodata,
      fullName: draft.fullName.trim() || DEFAULT_BIODATA.fullName,
      role: draft.role.trim() || DEFAULT_BIODATA.role,
      location: draft.location.trim() || DEFAULT_BIODATA.location,
      availability: draft.availability.trim() || DEFAULT_BIODATA.availability,
      experience: draft.experience.trim() || DEFAULT_BIODATA.experience,
      education: draft.education.trim() || DEFAULT_BIODATA.education,
      languages: draft.languages.trim() || DEFAULT_BIODATA.languages,
      email: draft.email.trim() || DEFAULT_BIODATA.email,
      whatsappNumber: draft.whatsappNumber.trim() || DEFAULT_BIODATA.whatsappNumber,
      bio: draft.bio.trim() || DEFAULT_BIODATA.bio,
    };
    onUpdate(cleaned);
    setIsEditing(false);
    showSavedFeedback('Biodata berhasil disimpan.');
  };

  const hasCustomPhoto = biodata.photo !== DEFAULT_BIODATA.photo;
  const waUrl = createWhatsAppUrl(
    `Halo ${biodata.fullName}, saya melihat profil dan biodata Anda di halaman portofolio.`,
    biodata.whatsappNumber
  );

  const biodataRows = [
    { label: 'Lokasi', value: biodata.location },
    { label: 'Pengalaman', value: biodata.experience },
    { label: 'Pendidikan', value: biodata.education },
    { label: 'Bahasa', value: biodata.languages },
    { label: 'Email', value: biodata.email },
    { label: 'WhatsApp', value: formatWhatsAppDisplay(biodata.whatsappNumber) },
  ];

  return (
    <section
      id="profil"
      className="mx-auto max-w-5xl scroll-mt-20 px-6 pt-10 pb-16 sm:pt-14 sm:pb-20"
    >
      <div className="rounded-2xl border border-white/85 bg-white/78 p-6 shadow-[0_12px_40px_-20px_rgba(30,64,84,0.18)] backdrop-blur-md sm:p-8 lg:p-10 dark:border-white/10 dark:bg-[#121D27]/78 dark:shadow-[0_16px_44px_-20px_rgba(0,0,0,0.5)]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
          {/* Kolom Kiri: Foto Profil yang Bisa Diubah */}
          <div className="flex flex-col md:col-span-4">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              {!photoImgFailed && biodata.photo ? (
                <img
                  src={biodata.photo}
                  alt={`Foto profil ${biodata.fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-400">
                  <User className="h-12 w-12" aria-hidden="true" />
                  <span className="text-xs font-medium">{biodata.fullName}</span>
                </div>
              )}
            </div>

            {isOwner && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                  aria-label="Unggah foto profil baru"
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-medium text-zinc-900 whitespace-nowrap transition-colors duration-150 hover:border-zinc-950 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
                  >
                    <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Ganti Foto</span>
                  </button>

                  {hasCustomPhoto && (
                    <button
                      type="button"
                      onClick={handleResetPhoto}
                      aria-label="Kembalikan foto default"
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Format JPG, PNG, atau WebP. Foto otomatis tersimpan untuk pengunjung.
                </p>

                {photoError && (
                  <p
                    role="alert"
                    className="mt-2 text-center text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {photoError}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Kolom Kanan: Biodata Lengkap & Form Edit Sederhana */}
          <div className="flex flex-col justify-between md:col-span-8">
            {!isEditing ? (
              <>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Profil &amp; Biodata Lengkap · {biodata.availability}
                    </p>
                    {isOwner && (
                      <div className="flex items-center gap-2">
                        {savedNotice && (
                          <span
                            role="status"
                            className={`inline-flex items-center gap-1 text-xs font-medium ${accent.textAccent}`}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{savedNotice}</span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(biodata);
                            setIsEditing(true);
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100"
                        >
                          <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Edit Biodata</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                    {biodata.fullName}
                  </h1>

                  <p className="mt-1.5 text-sm font-medium text-zinc-600 sm:text-base dark:text-zinc-400">
                    {biodata.role}
                  </p>

                  <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-zinc-700 dark:text-zinc-300">
                    {biodata.bio}
                  </p>

                  {/* Daftar Biodata Lengkap yang Mudah Dibaca */}
                  <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 border-y border-zinc-200 py-5 sm:grid-cols-2 dark:border-zinc-800">
                    {biodataRows.map((row) => (
                      <div key={row.label} className="min-w-0">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          {row.label}
                        </dt>
                        <dd className="mt-0.5 truncate text-sm font-medium text-zinc-950 tabular-nums dark:text-zinc-100">
                          {row.value}
                        </dd>
                      </div>
                    ))}

                    {socials.length > 0 && (
                      <div className="min-w-0 sm:col-span-2">
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Media Sosial
                        </dt>
                        <dd className="mt-2 flex flex-wrap items-center gap-2.5">
                          {socials.map((social, idx) => (
                            <a
                              key={`${social.label}-${idx}`}
                              href={social.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={social.label}
                              title={social.label}
                              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/75 text-zinc-700 transition-[transform,color,background-color,border-color] duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-white/15 dark:bg-[#172532]/80 dark:text-zinc-200 dark:focus-visible:ring-zinc-100 ${getSocialHoverClass(social.label, social.href)}`}
                            >
                              <SocialIcon label={social.label} href={social.href} />
                            </a>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Tombol Aksi Utama yang Jelas */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#portofolio"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-900"
                  >
                    <span>Lihat Portofolio</span>
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 ${accent.buttonBg} ${accent.buttonHover} ${accent.ring}`}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Hubungi WhatsApp</span>
                  </a>

                  <ThemeToggle
                    isDark={isDark}
                    onToggle={onToggleTheme}
                    className="min-h-[44px]"
                  />
                </div>
              </>
            ) : (
              /* Form Edit Biodata Sederhana */
              <form onSubmit={handleSaveBiodata} className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                    <div>
                      <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                        Edit Biodata Saya
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        Perubahan akan langsung tampil di halaman ini dan tersimpan di browser Anda.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      aria-label="Tutup form edit biodata"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      id="bio-name"
                      label="Nama Lengkap"
                      value={draft.fullName}
                      onChange={(value) => setDraft({ ...draft, fullName: value })}
                    />
                    <Field
                      id="bio-role"
                      label="Profesi / Keahlian"
                      value={draft.role}
                      onChange={(value) => setDraft({ ...draft, role: value })}
                    />
                    <Field
                      id="bio-location"
                      label="Kota / Domisili"
                      value={draft.location}
                      onChange={(value) => setDraft({ ...draft, location: value })}
                    />
                    <Field
                      id="bio-availability"
                      label="Status Ketersediaan"
                      value={draft.availability}
                      onChange={(value) => setDraft({ ...draft, availability: value })}
                    />
                    <Field
                      id="bio-experience"
                      label="Pengalaman"
                      value={draft.experience}
                      onChange={(value) => setDraft({ ...draft, experience: value })}
                    />
                    <Field
                      id="bio-education"
                      label="Pendidikan"
                      value={draft.education}
                      onChange={(value) => setDraft({ ...draft, education: value })}
                    />
                    <Field
                      id="bio-languages"
                      label="Bahasa"
                      value={draft.languages}
                      onChange={(value) => setDraft({ ...draft, languages: value })}
                    />
                    <Field
                      id="bio-email"
                      label="Email"
                      type="email"
                      value={draft.email}
                      onChange={(value) => setDraft({ ...draft, email: value })}
                    />
                    <Field
                      id="bio-wa"
                      label="Nomor WhatsApp"
                      value={draft.whatsappNumber}
                      placeholder="Contoh: 089512761251 atau 6289512761251"
                      onChange={(value) => setDraft({ ...draft, whatsappNumber: value })}
                      className="sm:col-span-2"
                    />
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="bio-summary"
                        className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        Tentang Saya
                      </label>
                      <textarea
                        id="bio-summary"
                        rows={3}
                        value={draft.bio}
                        onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                        className="mt-1.5 w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400 dark:focus:bg-zinc-950"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setIsEditing(false);
                      showSavedFeedback('Semua data dikembalikan ke default.');
                    }}
                    className="text-xs font-medium text-zinc-500 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    Kembalikan default
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="min-h-[42px] rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-zinc-950 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Simpan Biodata</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}

const Field: React.FC<FieldProps> = ({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className = '',
}) => (
  <div className={className}>
    <label
      htmlFor={id}
      className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
    >
      {label}
    </label>
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:bg-zinc-950"
    />
  </div>
);
