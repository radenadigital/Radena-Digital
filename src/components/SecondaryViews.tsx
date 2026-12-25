import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  ExternalLink,
  GraduationCap,
  Lock,
  LogOut,
  RotateCcw,
  Trash2,
  User,
} from 'lucide-react';
import { COURSES, FAQS, type CourseItem } from '../data/catalog';
import { UPGRADE_FULL_ACCESS_URL } from '../utils/access';
import {
  INTEREST_OPTIONS,
  LEARNING_GOAL_OPTIONS,
  ROLE_SUGGESTIONS,
  getProfileCompletion,
  isValidOptionalHttpUrl,
  resizeAvatarImage,
  type ExperienceLevel,
  type MemberProfile,
} from '../utils/profile';
import { getSafeHref } from '../utils/url';
import type { MemberUser } from './AuthModal';
import { CourseGrid, lessonKey } from './CoursesView';
import accountShowcaseImg from '../assets/images/account_member_showcase_1797512594717.jpg';

export function MyLearningView({
  courses = COURSES,
  member,
  hasFullAccess = false,
  completedLessons,
  onLogin,
  onExploreCourses,
  onExploreProducts,
  onOpenCourse,
}: {
  courses?: CourseItem[];
  member: MemberUser | null;
  hasFullAccess?: boolean;
  completedLessons: Set<string>;
  onLogin: () => void;
  onExploreCourses: () => void;
  onExploreProducts: () => void;
  onOpenCourse: (courseId: string) => void;
}) {
  const [learningImgError, setLearningImgError] = useState(false);
  const activeCourses = courses.filter((course) =>
    course.lessons.some((lesson) => completedLessons.has(lessonKey(course.id, lesson.id)))
  );

  const completedCount = courses.reduce(
    (sum, course) =>
      sum +
      course.lessons.filter((lesson) => completedLessons.has(lessonKey(course.id, lesson.id)))
        .length,
    0
  );

  return (
    <section className="grid gap-5">
      {/* Solid Cyclops Blue Hero Banner */}
      <div className="relative overflow-hidden rounded-[18px] border border-[#16448c] bg-[#0b2e66] px-4 py-4 text-white shadow-sm sm:px-8 sm:py-6">
        <div className="relative z-10 max-w-4xl">
          <span className="inline-flex items-center rounded-full border border-[#facc15]/55 bg-[#071e44]/65 px-3 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#facc15] uppercase">
            Ruang Anggota
          </span>
          <h1 className="font-display-serif mt-2.5 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]">
            Kelas Belajar <span className="text-[#facc15]">Saya.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#e2ecfa]/90 sm:text-[13px]">
            Pantau kelas yang sedang berjalan dan pelajaran yang sudah kamu selesaikan.
          </p>
          {member && (
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 sm:gap-9">
                <div>
                  <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                    {activeCourses.length}
                  </p>
                  <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                    Kelas Aktif
                  </p>
                </div>
                <div>
                  <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                    {completedCount}
                  </p>
                  <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                    Pelajaran Selesai
                  </p>
                </div>
                <div>
                  <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                    {courses.length}
                  </p>
                  <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                    Total Kelas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#facc15] px-5 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap"
              >
                Semua Kelas
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {!member ? (
        <div className="grid overflow-hidden rounded-[20px] border border-[#16448c] bg-[#0b2e66] text-white shadow-sm lg:grid-cols-[1.12fr_0.88fr] lg:items-stretch">
          <div className="flex flex-col justify-between gap-6 p-7 sm:p-10">
            <div className="grid gap-3.5">
              <p className="text-xs font-bold tracking-wide text-[#facc15]">
                Kelas &amp; Progres Belajar
              </p>
              <h2 className="font-display-serif text-2xl font-bold leading-[1.15] text-white sm:text-3xl">
                Ruang belajarmu{' '}
                <span className="text-[#facc15]">menunggu.</span>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[#e2ecfa]/90">
                Masuk dengan akun anggota untuk melihat progres kelas interaktif, menandai pelajaran
                yang sudah selesai, dan menyimpan riwayat belajarmu di Mesin Aset Digital.
              </p>
            </div>

            <div className="grid gap-3 border-t border-[#facc15]/20 pt-5 text-xs text-[#e2ecfa]/90 sm:grid-cols-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Pantau progres kelas &amp; pelajaran selesai</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Lanjutkan materi video kapan saja</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Terhubung dengan produk digital &amp; prompt AI</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#facc15] px-6 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4" />
                Masuk ke Akun
              </button>
              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#facc15]/45 bg-white/10 px-5 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                Semua Kelas
                <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] bg-[#071e44] lg:min-h-full">
            {!learningImgError ? (
              <>
                <img
                  src={accountShowcaseImg}
                  alt="Meja kerja ruang belajar digital"
                  referrerPolicy="no-referrer"
                  onError={() => setLearningImgError(true)}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#0b2e66]/45"
                />
              </>
            ) : (
              <div className="grid h-full w-full place-items-center p-8 text-center">
                <div className="grid justify-items-center gap-3">
                  <GraduationCap className="h-10 w-10 text-[#facc15]" />
                  <p className="font-display-serif text-base font-bold text-white">
                    Ruang Belajar Mesin Aset Digital
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-8">
          {/* Course Progress */}
          <div>
            <h2 className="mb-4 text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">Progres Kelas</h2>
            {activeCourses.length > 0 ? (
              <CourseGrid
                courses={activeCourses}
                completedLessons={completedLessons}
                onOpenCourse={onOpenCourse}
                member={member}
                hasFullAccess={hasFullAccess}
              />
            ) : (
              <div className="grid justify-items-center gap-3 rounded-2xl border border-[#cfe0f5] bg-white px-6 py-10 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
                <GraduationCap className="h-7 w-7 text-[#c8102e] dark:text-[#facc15]" />
                <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {courses.length === 0 ? 'Belum ada kelas tersedia' : 'Belum ada pelajaran selesai'}
                </h3>
                <p className="max-w-sm text-sm text-[#445978] dark:text-[#a3bad8]">
                  {courses.length === 0
                    ? 'Admin belum menambahkan materi kelas. Kamu dapat menjelajahi katalog produk digital terlebih dahulu.'
                    : 'Buka salah satu kelas dan tandai pelajaran pertamamu selesai untuk melihat progresnya di sini.'}
                </p>
                <button
                  type="button"
                  onClick={onExploreCourses}
                  className="mt-1 inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                >
                  Jelajahi kelas
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Katalog Produk Digital */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 sm:flex-row sm:items-center dark:border-[#21447a] dark:bg-[#0e2244]">
            <div>
              <p className="text-sm font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Jelajahi Katalog Produk Digital
              </p>
              <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8]">
                {hasFullAccess
                  ? 'Akses 9 kategori tools, eBook, eCourse Download, aset desain, dan direktori AI yang sudah terbuka untuk akunmu.'
                  : 'Akun gratis membuka 3 kategori (Portofolio, Affiliate & Referensi, dan Direktori AI). Upgrade ke Full Akses untuk membuka semua 9 kategori.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!hasFullAccess && (
                <a
                  href={UPGRADE_FULL_ACCESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#c8102e] px-4 text-xs font-extrabold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                >
                  <Crown className="h-3.5 w-3.5 text-[#facc15]" />
                  Upgrade Full Akses
                </a>
              )}
              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#d4e2f4] bg-white px-4 text-xs font-bold text-[#c8102e] hover:bg-[#fde7eb] whitespace-nowrap dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]"
              >
                Buka Produk Digital
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Pemula', 'Menengah', 'Mahir'];

export function AccountView({
  member,
  hasFullAccess = false,
  isAdmin = false,
  profile,
  completedLessonsCount,
  onSaveProfile,
  onNavigateLearning,
  onNavigateProducts,
  onLogin,
  onLogout,
}: {
  member: MemberUser | null;
  hasFullAccess?: boolean;
  isAdmin?: boolean;
  profile: MemberProfile;
  completedLessonsCount: number;
  onSaveProfile: (updates: { name: string; email: string; profile: MemberProfile }) => void;
  onNavigateLearning: () => void;
  onNavigateProducts: () => void;
  onLogin: () => void;
  onLogout: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(member?.name ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [draft, setDraft] = useState<MemberProfile>(profile);
  const [error, setError] = useState('');
  const [savedBanner, setSavedBanner] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showcaseImgError, setShowcaseImgError] = useState(false);

  useEffect(() => {
    setName(member?.name ?? '');
    setEmail(member?.email ?? '');
    setDraft(profile);
    setError('');
  }, [member, profile]);

  const initials = (name || member?.name || 'MD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const completion = getProfileCompletion(name, email, draft);

  const isDirty =
    member !== null &&
    (name.trim() !== member.name ||
      email.trim().toLowerCase() !== member.email.toLowerCase() ||
      JSON.stringify(draft) !== JSON.stringify(profile));

  function updateDraft<K extends keyof MemberProfile>(key: K, value: MemberProfile[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (savedBanner) setSavedBanner('');
    if (error) setError('');
  }

  function toggleInterest(label: string) {
    setDraft((prev) => {
      const exists = prev.interests.includes(label);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== label)
          : [...prev.interests, label],
      };
    });
    if (savedBanner) setSavedBanner('');
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingPhoto(true);
    setError('');
    setSavedBanner('');
    try {
      const dataUrl = await resizeAvatarImage(file, 240);
      setDraft((prev) => ({ ...prev, avatarDataUrl: dataUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto profil.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleReset() {
    if (!member) return;
    setName(member.name);
    setEmail(member.email);
    setDraft(profile);
    setError('');
    setSavedBanner('');
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setSavedBanner('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (draft.phone.trim()) {
      const digitsOnly = draft.phone.replace(/[^\d]/g, '');
      if (digitsOnly.length < 8 || digitsOnly.length > 16) {
        setError('Nomor WhatsApp harus berisi 8–16 digit angka.');
        return;
      }
    }
    if (!isValidOptionalHttpUrl(draft.website)) {
      setError('URL Website / Portofolio harus diawali dengan https:// atau http://.');
      return;
    }
    if (!isValidOptionalHttpUrl(draft.socialUrl)) {
      setError('Tautan media sosial harus diawali dengan https:// atau http://.');
      return;
    }

    onSaveProfile({
      name: cleanName,
      email: cleanEmail,
      profile: draft,
    });
    setSavedBanner('Profil kamu berhasil disimpan dan diperbarui.');
  }

  const avatarPreview = draft.avatarDataUrl || '';
  const safeWebsite = draft.website.trim() ? getSafeHref(draft.website) : '#';
  const safeSocial = draft.socialUrl.trim() ? getSafeHref(draft.socialUrl) : '#';

  const summaryMetaParts = [
    draft.role.trim() || 'Anggota Gratis',
    draft.city.trim(),
    member ? `Bergabung ${member.joinedAt}` : '',
  ].filter(Boolean);

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-bold tracking-wide text-[#8a6100] dark:text-[#facc15]">Pengaturan Akun</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-4xl dark:text-[#edf3fc]">
          Akun Saya
        </h1>
        <p className="mt-2 text-sm text-[#445978] dark:text-[#a3bad8]">
          Lengkapi profil pribadi, profesi, minat kategori, dan target belajarmu di Mesin Aset Digital.
        </p>
      </div>

      {member ? (
        <div className="grid gap-6">
          {/* Identity Header Card — Cyclops Blue & Gold */}
          <div className="flex flex-col gap-5 rounded-2xl border border-[#16448c] bg-[#0b2e66] p-6 text-white shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#facc15]/50 bg-[#071e44]">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={`Foto profil ${name || member.name}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-lg font-extrabold text-[#facc15]">
                    {initials || 'MD'}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-lg font-extrabold text-white">
                  {name.trim() || member.name}
                  {draft.nickname.trim() ? ` (${draft.nickname.trim()})` : ''}
                </h2>
                <p className="mt-0.5 text-sm text-[#e2ecfa]/85 break-all">
                  {email.trim() || member.email}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-[#facc15]">
                  {summaryMetaParts.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#facc15]/40 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <Camera className="h-3.5 w-3.5 text-[#facc15]" />
                {uploadingPhoto ? 'Memproses...' : avatarPreview ? 'Ganti Foto' : 'Unggah Foto'}
              </button>

              {avatarPreview && (
                <button
                  type="button"
                  onClick={() => updateDraft('avatarDataUrl', '')}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 text-xs font-bold text-[#e2ecfa] transition-colors hover:bg-rose-950/60 hover:text-rose-200 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Foto
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#facc15] px-4 text-xs font-extrabold text-[#0b1f3f] transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap shrink-0"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </div>

          {/* 2-Column Main Profile Form & Account Summary */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            {/* Profile Form */}
            <form
              onSubmit={handleSubmit}
              className="grid gap-6 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
            >
              {/* Section 1: Informasi Pribadi */}
              <div className="grid gap-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Informasi Pribadi
                  </h3>
                  <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                    Data dasar yang tampil pada akun anggota dan aktivitas belajarmu.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Nama Lengkap <span className="text-[#c8102e] dark:text-rose-300">*</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (savedBanner) setSavedBanner('');
                        if (error) setError('');
                      }}
                      placeholder="Contoh: Raka Pratama"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Nama Panggilan
                    <input
                      type="text"
                      maxLength={30}
                      value={draft.nickname}
                      onChange={(e) => updateDraft('nickname', e.target.value)}
                      placeholder="Contoh: Raka"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Email Terverifikasi <span className="text-[#c8102e] dark:text-rose-300">*</span>
                    <input
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      readOnly={Boolean(member?.authSource === 'google' || member?.authSource === 'email')}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (savedBanner) setSavedBanner('');
                        if (error) setError('');
                      }}
                      placeholder="nama@email.com"
                      className={`h-11 w-full rounded-lg border border-[#bcd1ed] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] ${
                        member?.authSource === 'google' || member?.authSource === 'email'
                          ? 'bg-[#f3ede2] text-[#445978] cursor-not-allowed dark:bg-[#091933] dark:text-[#6f86a6]'
                          : 'bg-[#eef4fc] focus:bg-white dark:bg-[#132b54] dark:focus:bg-[#0e2244]'
                      }`}
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Nomor WhatsApp
                    <input
                      type="tel"
                      maxLength={20}
                      value={draft.phone}
                      onChange={(e) => updateDraft('phone', e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none tabular-nums dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc] sm:col-span-2">
                    Kota / Domisili
                    <input
                      type="text"
                      maxLength={60}
                      value={draft.city}
                      onChange={(e) => updateDraft('city', e.target.value)}
                      placeholder="Contoh: Bandung, Jawa Barat"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>
                </div>
              </div>

              {/* Section 2: Profesi & Bio */}
              <div className="grid gap-4 border-t border-[#cfe0f5] pt-6 dark:border-[#21447a]">
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Profesi &amp; Latar Belakang
                  </h3>
                  <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                    Membantu menyesuaikan kebutuhan materi, tools, dan aset digital yang kamu gunakan.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2 sm:col-span-2">
                    <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Profesi / Peran Saat Ini
                      <input
                        type="text"
                        maxLength={60}
                        value={draft.role}
                        onChange={(e) => updateDraft('role', e.target.value)}
                        placeholder="Ketik profesi atau pilih saran di bawah"
                        className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_SUGGESTIONS.map((suggestion) => {
                        const selected =
                          draft.role.trim().toLowerCase() === suggestion.toLowerCase();
                        return (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => updateDraft('role', suggestion)}
                            className={`h-8 rounded-lg border px-2.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
                              selected
                                ? 'border-[#0b1f3f] bg-[#0b1f3f] text-[#facc15] dark:border-[#facc15]/45 dark:bg-[#c8102e]'
                                : 'border-[#cfe0f5] bg-[#eef4fc] text-[#445978] hover:border-[#d5c3a7] hover:text-[#0b1f3f] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:border-[#6e5508] dark:hover:text-[#edf3fc]'
                            }`}
                          >
                            {suggestion}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Nama Bisnis / Studio / Instansi
                    <input
                      type="text"
                      maxLength={80}
                      value={draft.company}
                      onChange={(e) => updateDraft('company', e.target.value)}
                      placeholder="Opsional, contoh: Studio Karya"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>

                  <div className="grid gap-1.5">
                    <span className="text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Tingkat Pengalaman Digital
                    </span>
                    <div className="grid grid-cols-1 gap-1.5 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] p-1 sm:grid-cols-3 dark:border-[#21447a] dark:bg-[#132b54]">
                      {EXPERIENCE_LEVELS.map((lvl) => {
                        const active = draft.experienceLevel === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => updateDraft('experienceLevel', lvl)}
                            className={`h-10 rounded-md px-2 text-xs font-bold transition-colors whitespace-nowrap sm:h-9 ${
                              active
                                ? 'bg-[#c8102e] text-white shadow-xs'
                                : 'text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                            }`}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc] sm:col-span-2">
                    <span className="flex items-center justify-between gap-2">
                      <span>Bio Singkat</span>
                      <span className="font-mono-code text-[11px] font-medium text-[#5a7191] tabular-nums dark:text-[#6f86a6]">
                        {draft.bio.length}/280
                      </span>
                    </span>
                    <textarea
                      rows={3}
                      maxLength={280}
                      value={draft.bio}
                      onChange={(e) => updateDraft('bio', e.target.value)}
                      placeholder="Ceritakan singkat fokus karyamu, bisnis, atau hal yang sedang kamu kembangkan."
                      className="w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] p-3.5 text-sm font-medium leading-relaxed text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>
                </div>
              </div>

              {/* Section 3: Kebutuhan Belajar & Minat Katalog */}
              <div className="grid gap-4 border-t border-[#cfe0f5] pt-6 dark:border-[#21447a]">
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Target Belajar &amp; Minat Kategori
                  </h3>
                  <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                    Tentukan fokus utama serta topik produk digital yang paling kamu butuhkan.
                  </p>
                </div>

                <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                  Target Utama di Mesin Aset Digital
                  <select
                    value={LEARNING_GOAL_OPTIONS.includes(draft.learningGoal) ? draft.learningGoal : draft.learningGoal ? '__custom__' : ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== '__custom__') {
                        updateDraft('learningGoal', val);
                      }
                    }}
                    className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3 text-sm font-medium text-[#0b1f3f] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                  >
                    <option value="">Pilih target belajar atau ketik di bawah</option>
                    {LEARNING_GOAL_OPTIONS.map((goal) => (
                      <option key={goal} value={goal}>
                        {goal}
                      </option>
                    ))}
                    {draft.learningGoal && !LEARNING_GOAL_OPTIONS.includes(draft.learningGoal) && (
                      <option value="__custom__">{draft.learningGoal}</option>
                    )}
                  </select>
                </label>

                <input
                  type="text"
                  maxLength={120}
                  value={draft.learningGoal}
                  onChange={(e) => updateDraft('learningGoal', e.target.value)}
                  placeholder="Atau tuliskan target belajarmu secara spesifik..."
                  aria-label="Target belajar spesifik"
                  className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                />

                <div className="grid gap-2">
                  <span className="text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Minat Kategori Produk &amp; Kelas
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map((topic) => {
                      const active = draft.interests.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleInterest(topic)}
                          aria-pressed={active}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#c8102e] bg-[#c8102e] text-white'
                              : 'border-[#cfe0f5] bg-[#eef4fc] text-[#445978] hover:border-[#d5c3a7] hover:text-[#0b1f3f] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:border-[#6e5508] dark:hover:text-[#edf3fc]'
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5 text-[#facc15]" />}
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 4: Tautan & Portofolio */}
              <div className="grid gap-4 border-t border-[#cfe0f5] pt-6 dark:border-[#21447a]">
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Tautan &amp; Portofolio
                  </h3>
                  <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                    Simpan tautan website, landing page, atau akun profesionalmu.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Website / Portofolio
                    <input
                      type="url"
                      maxLength={200}
                      value={draft.website}
                      onChange={(e) => updateDraft('website', e.target.value)}
                      placeholder="https://portofoliomu.com"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>

                  <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Instagram / LinkedIn / TikTok
                    <input
                      type="url"
                      maxLength={200}
                      value={draft.socialUrl}
                      onChange={(e) => updateDraft('socialUrl', e.target.value)}
                      placeholder="https://instagram.com/username"
                      className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3.5 text-sm font-medium text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:bg-white focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:focus:bg-[#0e2244]"
                    />
                  </label>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#f7b4be] bg-[#feecef] px-4 py-3 text-xs font-semibold text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {error}
                </div>
              )}

              {savedBanner && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-lg border border-[#c7e2cf] bg-[#eaf6ee] px-4 py-3 text-xs font-semibold text-[#246047] dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{savedBanner}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#cfe0f5] pt-5 dark:border-[#21447a]">
                <p className="text-xs text-[#445978] dark:text-[#a3bad8]">
                  {isDirty
                    ? 'Ada perubahan yang belum disimpan.'
                    : draft.updatedAt
                      ? `Terakhir diperbarui ${new Date(draft.updatedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}`
                      : 'Lengkapi data profil sesuai kebutuhanmu.'}
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={!isDirty}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] transition-colors hover:bg-[#eef4fc] hover:text-[#0b1f3f] disabled:opacity-45 whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e] dark:hover:text-[#edf3fc]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#a80d26] whitespace-nowrap shrink-0"
                  >
                    <Check className="h-4 w-4" />
                    Simpan Profil
                  </button>
                </div>
              </div>
            </form>

            {/* Right Summary Column */}
            <aside className="grid gap-5">
              {/* Profile Completion */}
              <div className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Kelengkapan Profil
                  </h3>
                  <span className="font-mono-code text-sm font-bold text-[#c8102e] tabular-nums dark:text-[#facc15]">
                    {completion.percent}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#f3eadb] dark:bg-[#17315e]">
                  <div
                    className="h-full rounded-full bg-[#c8102e] transition-all duration-200 dark:bg-[#facc15]"
                    style={{ width: `${completion.percent}%` }}
                  />
                </div>

                <p className="text-xs text-[#445978] tabular-nums dark:text-[#a3bad8]">
                  {completion.filled} dari {completion.total} informasi profil terisi.
                </p>

                {completion.missingLabels.length > 0 ? (
                  <div className="border-t border-[#cfe0f5] pt-3 dark:border-[#21447a]">
                    <p className="text-[11px] font-bold text-[#5a7191] dark:text-[#6f86a6]">Belum dilengkapi</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                      {completion.missingLabels.join(' · ')}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 border-t border-[#cfe0f5] pt-3 text-xs font-bold text-[#246047] dark:border-[#21447a] dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Profil kamu sudah lengkap.</span>
                  </div>
                )}
              </div>

              {/* Membership & Learning Summary */}
              <div className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                <h3 className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  Ringkasan Anggota
                </h3>

                <dl className="grid gap-3 border-t border-[#cfe0f5] pt-3 text-xs dark:border-[#21447a]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#445978] dark:text-[#a3bad8]">Status Keanggotaan</dt>
                    {isAdmin ? (
                      <dd className="font-bold text-[#c8102e] dark:text-[#facc15]">Admin</dd>
                    ) : hasFullAccess ? (
                      <dd className="inline-flex items-center gap-1 font-bold text-[#246047] dark:text-emerald-300">
                        <Crown className="h-3.5 w-3.5" />
                        Member Full Akses
                      </dd>
                    ) : (
                      <dd className="font-bold text-[#8a6100] dark:text-[#facc15]">Member Gratis</dd>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#445978] dark:text-[#a3bad8]">Level Pengalaman</dt>
                    <dd className="font-bold text-[#0b1f3f] dark:text-[#edf3fc]">{draft.experienceLevel}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#445978] dark:text-[#a3bad8]">Pelajaran Selesai</dt>
                    <dd className="font-bold text-[#0b1f3f] tabular-nums dark:text-[#edf3fc]">
                      {completedLessonsCount} pelajaran
                    </dd>
                  </div>
                  {draft.company.trim() && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#445978] dark:text-[#a3bad8]">Brand / Usaha</dt>
                      <dd className="truncate font-bold text-[#0b1f3f] dark:text-[#edf3fc]">{draft.company}</dd>
                    </div>
                  )}
                </dl>

                {!hasFullAccess && !isAdmin && (
                  <div className="grid gap-2.5 rounded-xl border border-[#f4d35e] bg-[#fefce8] p-3.5 dark:border-[#6e5508] dark:bg-[#17253e]">
                    <p className="text-xs font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Upgrade ke Full Akses
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                      Buka seluruh kelas premium dan 9 kategori Produk Digital tanpa batas.
                    </p>
                    <a
                      href={UPGRADE_FULL_ACCESS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#c8102e] px-3 text-xs font-extrabold text-white hover:bg-[#a80d26] whitespace-nowrap"
                    >
                      Beli Full Akses
                      <ExternalLink className="h-3.5 w-3.5 text-[#facc15]" />
                    </a>
                  </div>
                )}

                {draft.interests.length > 0 && (
                  <div className="border-t border-[#cfe0f5] pt-3 dark:border-[#21447a]">
                    <p className="text-[11px] font-bold text-[#5a7191] dark:text-[#6f86a6]">Minat Terpilih</p>
                    <p className="mt-1 text-xs leading-relaxed font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      {draft.interests.join(' · ')}
                    </p>
                  </div>
                )}

                {(safeWebsite !== '#' || safeSocial !== '#') && (
                  <div className="grid gap-1.5 border-t border-[#cfe0f5] pt-3 dark:border-[#21447a]">
                    <p className="text-[11px] font-bold text-[#5a7191] dark:text-[#6f86a6]">Tautan Aktif</p>
                    {safeWebsite !== '#' && (
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] hover:underline truncate dark:text-[#facc15]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">Website / Portofolio</span>
                      </a>
                    )}
                    {safeSocial !== '#' && (
                      <a
                        href={safeSocial}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] hover:underline truncate dark:text-[#facc15]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">Media Sosial</span>
                      </a>
                    )}
                  </div>
                )}

                <div className="grid gap-2 border-t border-[#cfe0f5] pt-3 dark:border-[#21447a]">
                  <button
                    type="button"
                    onClick={onNavigateLearning}
                    className="inline-flex h-10 w-full items-center justify-between rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3.5 text-xs font-bold text-[#0b1f3f] transition-colors hover:border-[#d5c3a7] hover:bg-[#f6eedf] whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:bg-[#17315e]"
                  >
                    <span>Kelas Belajar Saya</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#c8102e] dark:text-[#facc15]" />
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateProducts}
                    className="inline-flex h-10 w-full items-center justify-between rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3.5 text-xs font-bold text-[#0b1f3f] transition-colors hover:border-[#d5c3a7] hover:bg-[#f6eedf] whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:bg-[#17315e]"
                  >
                    <span>Jelajahi Produk Digital</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#c8102e] dark:text-[#facc15]" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <div className="grid overflow-hidden rounded-[20px] border border-[#16448c] bg-[#0b2e66] text-white shadow-sm lg:grid-cols-[1.12fr_0.88fr] lg:items-stretch">
          <div className="flex flex-col justify-between gap-6 p-7 sm:p-10">
            <div className="grid gap-3.5">
              <p className="text-xs font-bold tracking-wide text-[#facc15]">
                Ruang Anggota Mesin Aset Digital
              </p>
              <h2 className="font-display-serif text-2xl font-bold leading-[1.15] text-white sm:text-3xl">
                Kamu belum masuk ke{' '}
                <span className="text-[#facc15]">Akun Anggota.</span>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[#e2ecfa]/90">
                Masuk dengan akun anggota untuk mengisi profil pribadi, mengelola portofolio bisnis,
                mengunduh aset produk digital, serta menyimpan progres kelas belajarmu.
              </p>
            </div>

            <div className="grid gap-3 border-t border-[#facc15]/20 pt-5 text-xs text-[#e2ecfa]/90 sm:grid-cols-3">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Simpan profil usaha, profesi &amp; portofolio</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Akses katalog produk digital &amp; prompt AI</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>Sinkronkan progres materi kelas interaktif</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#facc15] px-6 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap shrink-0"
              >
                <User className="h-4 w-4" />
                Masuk ke Akun
              </button>
              <button
                type="button"
                onClick={onNavigateProducts}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#facc15]/45 bg-white/10 px-5 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                Jelajahi Produk Digital
                <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] bg-[#071e44] lg:min-h-full">
            {!showcaseImgError ? (
              <>
                <img
                  src={accountShowcaseImg}
                  alt="Meja kerja kreator digital"
                  referrerPolicy="no-referrer"
                  onError={() => setShowcaseImgError(true)}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#0b2e66]/45"
                />
              </>
            ) : (
              <div className="grid h-full w-full place-items-center p-8 text-center">
                <div className="grid justify-items-center gap-3">
                  <User className="h-10 w-10 text-[#facc15]" />
                  <p className="font-display-serif text-base font-bold text-white">
                    Portal Anggota Mesin Aset Digital
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function HelpView({
  hasFullAccess = false,
  onNavigateDisclaimer,
}: {
  hasFullAccess?: boolean;
  onNavigateDisclaimer?: () => void;
}) {
  return (
    <section className="grid gap-6">
      <div className="border-b border-[#cfe0f5] pb-5 dark:border-[#21447a]">
        <p className="text-xs font-bold tracking-wide text-[#8a6100] dark:text-[#facc15]">Pusat Bantuan</p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-4xl dark:text-[#edf3fc]">
          Ada yang bisa dibantu?
        </h1>
        <p className="mt-2 text-sm text-[#445978] dark:text-[#a3bad8]">
          Panduan lengkap mengenai akses Gratis vs Full Akses, aktivasi pembeli lewat Google, kelas, dan katalog Produk Digital di Mesin Aset Digital.
        </p>
      </div>

      {/* Quick Access Summary */}
      <div className="grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
          <p className="text-xs font-bold text-[#246047] dark:text-emerald-300">Akun Daftar Gratis</p>
          <h2 className="mt-1 text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            Akses 1 Kelas &amp; 3 Kategori Produk
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            Langsung terbuka setelah daftar atau masuk: kelas{' '}
            <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">E-Course KELAS EDITING TIKTOK</strong> serta
            kategori <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">Portofolio</strong>,{' '}
            <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">Affiliate &amp; Referensi</strong>, dan{' '}
            <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">Direktori AI</strong>.
          </p>
        </div>

        <div className="rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 dark:border-[#6e5508] dark:bg-[#17253e]">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8a6100] dark:text-[#facc15]">
            <Crown className="h-3.5 w-3.5" />
            Member Full Akses
          </p>
          <h2 className="mt-1 text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            Buka Semua Kelas &amp; 9 Kategori Penuh
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
            Membuka semua kelas interaktif beserta 6 kategori premium lainnya. Aktif otomatis saat masuk dengan akun Google yang terdaftar setelah pemesanan.
          </p>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="grid max-w-4xl gap-2.5">
        {FAQS.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-2xl border border-[#cfe0f5] bg-white px-5 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-extrabold text-[#0b1f3f] [&::-webkit-details-marker]:hidden dark:text-[#edf3fc]">
              <span>{faq.question}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#445978] transition-transform duration-150 group-open:rotate-180 dark:text-[#a3bad8]" />
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">{faq.answer}</p>
          </details>
        ))}
      </div>

      {/* Bottom Action Callout */}
      <div className="flex max-w-4xl flex-col items-start justify-between gap-4 rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 sm:flex-row sm:items-center dark:border-[#6e5508] dark:bg-[#17253e]">
        <div>
          <p className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            {hasFullAccess
              ? 'Status akunmu sudah Full Akses'
              : 'Ingin membuka semua kelas & 9 kategori Produk Digital?'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            {hasFullAccess
              ? 'Pelajari juga ketentuan penggunaan materi dan tautan pihak ketiga pada halaman Disclaimer.'
              : 'Lakukan pemesanan Full Akses melalui Lynk.id menggunakan email Google aktifmu, atau baca ketentuan di Disclaimer.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!hasFullAccess && (
            <a
              href={UPGRADE_FULL_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#c8102e] px-4 text-xs font-extrabold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
            >
              Beli Full Akses
              <ExternalLink className="h-3.5 w-3.5 text-[#facc15]" />
            </a>
          )}
          {onNavigateDisclaimer && (
            <button
              type="button"
              onClick={onNavigateDisclaimer}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#f4d35e] bg-white px-4 text-xs font-extrabold text-[#c8102e] transition-colors hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#17315e]"
            >
              Baca Disclaimer
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

const DISCLAIMER_ITEMS: Array<{ number: string; title: string; body: string }> = [
  {
    number: '01.',
    title: 'Bukan jaminan kesuksesan.',
    body: 'Semua materi dan produk di Mesin Aset Digital (kelas, eCourse, tools, eBook, template, direktori AI, dan aset digital) hanyalah alat bantu belajar dan kerja. Tidak ada satu pun produk yang menjamin kesuksesan, penghasilan, atau hasil tertentu. Berhasil atau tidaknya kembali kepada usaha, konsistensi, strategi, dan keputusan masing-masing pengguna.',
  },
  {
    number: '02.',
    title: 'Asal produk beragam.',
    body: 'Sebagian produk di portal ini adalah hasil kreasi kami sendiri, dan sebagian lainnya merupakan produk kurasi maupun pembelian lisensi dari pihak ketiga. Hak cipta dan ketentuan penggunaan tetap mengikuti masing-masing pemilik aslinya.',
  },
  {
    number: '03.',
    title: 'Sebagian besar produk berasal dari tautan luar.',
    body: 'Banyak materi dan aset di sini disimpan atau dikelola di situs dan layanan pihak lain (seperti Google Drive, Notion, YouTube, dan platform eksternal lainnya), sehingga ketersediaannya tidak sepenuhnya berada di bawah kendali kami.',
  },
  {
    number: '04.',
    title: 'Tautan bisa rusak atau hilang.',
    body: 'Jika sewaktu-waktu ada tautan yang mati (broken link), hilang, dipindahkan, dibatasi aksesnya, atau dihapus oleh pemilik layanan asalnya, hal tersebut berada di luar kendali kami. Mohon dimaklumi dan silakan laporkan melalui menu Bantuan bila menemukannya.',
  },
  {
    number: '05.',
    title: 'Penyalahgunaan adalah tanggung jawab pengguna.',
    body: 'Segala bentuk penyalahgunaan produk, alat, maupun materi yang tersedia di portal ini bukan merupakan tanggung jawab Mesin Aset Digital, melainkan sepenuhnya menjadi tanggung jawab pengguna.',
  },
  {
    number: '06.',
    title: 'Gunakan dengan bijak.',
    body: 'Gunakan seluruh produk sesuai aturan hukum yang berlaku, termasuk menghormati hak cipta, batas penggunaan pribadi/komersial, serta ketentuan lisensi dari masing-masing pemilik produk.',
  },
  {
    number: '07.',
    title: 'Ketentuan akun Gratis & Full Akses.',
    body: 'Pendaftaran gratis hanya membuka E-Course KELAS EDITING TIKTOK serta 3 kategori Produk Digital (Portofolio, Affiliate & Referensi, dan Direktori AI). Akses penuh seluruh kelas dan 9 kategori hanya aktif untuk anggota berbayar yang masuk menggunakan email Google terdaftar saat pembelian.',
  },
  {
    number: '08.',
    title: 'Pembaruan katalog & materi berkala.',
    body: 'Daftar kelas, materi pelajaran, direktori AI, dan item katalog dapat ditambah, diperbarui, atau disesuaikan sewaktu-waktu oleh pengelola untuk menjaga kualitas serta relevansi portal.',
  },
];

export function DisclaimerView({
  onNavigateHelp,
}: {
  onNavigateHelp?: () => void;
}) {
  return (
    <section className="grid gap-6">
      <div className="border-b border-[#cfe0f5] pb-5 dark:border-[#21447a]">
        <p className="text-xs font-bold tracking-wide text-[#8a6100] dark:text-[#facc15]">
          Penafian &amp; Ketentuan Penggunaan
        </p>
        <h1 className="mt-1.5 flex items-center gap-2.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-4xl dark:text-[#edf3fc]">
          <AlertTriangle className="h-7 w-7 shrink-0 text-[#d97706] dark:text-[#facc15]" aria-hidden="true" />
          <span>Disclaimer (Penafian)</span>
        </h1>
        <p className="mt-2 text-sm text-[#445978] dark:text-[#a3bad8]">
          Mohon dibaca sebentar ya, supaya kita sama-sama paham sebelum menggunakan materi dan produk di Mesin Aset Digital.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {DISCLAIMER_ITEMS.map((item) => (
          <article
            key={item.number}
            className="flex flex-col rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <h2 className="flex items-baseline gap-2 text-base font-extrabold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc]">
              <span className="font-mono-code text-xs font-bold text-[#8a6100] tabular-nums shrink-0 dark:text-[#facc15]">
                {item.number}
              </span>
              <span>{item.title}</span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">{item.body}</p>
          </article>
        ))}
      </div>

      {onNavigateHelp && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 sm:flex-row sm:items-center dark:border-[#6e5508] dark:bg-[#17253e]">
          <div>
            <p className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
              Ada pertanyaan atau menemukan tautan bermasalah?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
              Cek panduan penggunaan, info aktivasi Full Akses, dan pertanyaan umum di Pusat Bantuan.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateHelp}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#f4d35e] bg-white px-4 text-xs font-extrabold text-[#c8102e] transition-colors hover:bg-[#fef08a] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#17315e]"
          >
            Buka Pusat Bantuan
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

