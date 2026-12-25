import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Crown,
  ExternalLink,
  Layers,
  Lock,
  Palette,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { UPGRADE_FULL_ACCESS_URL } from '../utils/access';
import type { WorkspaceAppItem } from '../utils/firebaseContent';
import { getSafeHref } from '../utils/url';

interface WorkspaceViewProps {
  apps: WorkspaceAppItem[];
  hasFullAccess: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  onLogin: () => void;
  onManageInAdmin: () => void;
  onNavigateLearning: () => void;
  onExploreProducts: () => void;
}

function getCategoryVisual(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes('bisnis') || normalized.includes('keuangan') || normalized.includes('sales') || normalized.includes('pemasaran')) {
    return { Icon: TrendingUp, badgeClass: 'bg-[#fef3c7] text-[#8a6100] dark:bg-[#3f3006] dark:text-[#facc15]' };
  }
  if (normalized.includes('konten') || normalized.includes('desain')) {
    return { Icon: Palette, badgeClass: 'bg-[#fde7eb] text-[#c8102e] dark:bg-[#3f0f1a] dark:text-[#fda4af]' };
  }
  if (normalized.includes('otomasi') || normalized.includes('ai')) {
    return { Icon: Sparkles, badgeClass: 'bg-[#dbeafe] text-[#0d47a1] dark:bg-[#102b56] dark:text-[#93c5fd]' };
  }
  if (normalized.includes('produktif') || normalized.includes('produktivitas')) {
    return { Icon: Layers, badgeClass: 'bg-[#dcfce7] text-[#166534] dark:bg-[#0d3320] dark:text-[#86efac]' };
  }
  return { Icon: Briefcase, badgeClass: 'bg-[#e6effb] text-[#0b2e66] dark:bg-[#132b54] dark:text-[#facc15]' };
}

function extractHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function WorkspaceAppCard({
  app,
  hasFullAccess,
  isSignedIn,
  onLogin,
}: {
  app: WorkspaceAppItem;
  hasFullAccess: boolean;
  isSignedIn: boolean;
  onLogin: () => void;
}) {
  const { Icon, badgeClass } = getCategoryVisual(app.category);
  const isLocked = app.access === 'full' && !hasFullAccess;
  const safeUrl = getSafeHref(app.url);
  const host = extractHostname(app.url);

  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 shadow-xs transition-colors hover:border-[#0b2e66]/35 dark:border-[#21447a] dark:bg-[#0e2244] dark:hover:border-[#facc15]/45">
      <div className="grid gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${badgeClass}`}>
            <Icon className="h-5 w-5" />
          </div>
          {app.access === 'full' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f4d35e] bg-[#fefce8] px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6100] dark:border-[#6e5508] dark:bg-[#2a2107] dark:text-[#facc15] whitespace-nowrap">
              <Crown className="h-3 w-3" />
              Full Akses
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-[#cfe0f5] bg-[#f3f7fd] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0b2e66] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#c9d9ee] whitespace-nowrap">
              Gratis
            </span>
          )}
        </div>

        <div>
          <p className="text-[11px] font-bold text-[#8a6100] dark:text-[#facc15]">
            {app.category}
          </p>
          <h3 className="mt-0.5 text-base font-extrabold leading-snug text-[#0b1f3f] dark:text-[#edf3fc]">
            {app.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#445978] line-clamp-3 dark:text-[#a3bad8]">
            {app.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#e6eef8] pt-3.5 dark:border-[#1c3663]">
        <span className="min-w-0 truncate text-[11px] font-medium text-[#5c7496] dark:text-[#8ea9ce]">
          {host || 'Tab baru'}
        </span>

        {isLocked ? (
          isSignedIn ? (
            <a
              href={UPGRADE_FULL_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c8102e] px-3.5 text-[11.5px] font-extrabold text-white shadow-xs transition-colors hover:bg-[#a80d26] whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5 text-[#facc15]" />
              Full Akses
            </a>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0b2e66] px-3.5 text-[11.5px] font-extrabold text-white shadow-xs transition-colors hover:bg-[#0d47a1] whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5 text-[#facc15]" />
              Masuk
            </button>
          )
        ) : (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0b2e66] px-3.5 text-[11.5px] font-extrabold text-white shadow-xs transition-colors hover:bg-[#0d47a1] whitespace-nowrap shrink-0 dark:bg-[#facc15] dark:text-[#0b1f3f] dark:hover:bg-[#eab308]"
          >
            Buka Aplikasi
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  );
}

export function WorkspaceView({
  apps,
  hasFullAccess,
  isSignedIn,
  isAdmin,
  onLogin,
  onManageInAdmin,
  onNavigateLearning,
  onExploreProducts,
}: WorkspaceViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const app of apps) {
      const cat = app.category.trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [apps]);

  const unlockedCount = useMemo(
    () => apps.filter((a) => a.access === 'free' || hasFullAccess).length,
    [apps, hasFullAccess]
  );

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('id');

  const filteredApps = useMemo(() => {
    return apps.filter((app) => {
      if (selectedCategory !== 'all' && app.category !== selectedCategory) return false;
      if (!normalizedQuery) return true;
      return `${app.title} ${app.subtitle} ${app.category}`
        .toLocaleLowerCase('id')
        .includes(normalizedQuery);
    });
  }, [apps, selectedCategory, normalizedQuery]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, WorkspaceAppItem[]>();
    for (const app of filteredApps) {
      const list = map.get(app.category) ?? [];
      list.push(app);
      map.set(app.category, list);
    }
    return Array.from(map.entries());
  }, [filteredApps]);

  return (
    <section className="grid gap-5">
      {/* Solid Cyclops Blue Hero Banner */}
      <div className="relative overflow-hidden rounded-[18px] border border-[#16448c] bg-[#0b2e66] px-4 py-4 text-white shadow-sm sm:px-8 sm:py-6">
        <div className="relative z-10 max-w-4xl">
          <span className="inline-flex items-center rounded-full border border-[#facc15]/55 bg-[#071e44]/65 px-3 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#facc15] uppercase">
            Launcher Aplikasi Terpisah
          </span>
          <h1 className="font-display-serif mt-2.5 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]">
            Ruang <span className="text-[#facc15]">Kerja.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#e2ecfa]/90 sm:text-[13px]">
            Kumpulan aplikasi pendukung yang tersusun rapi per kategori. Setiap aplikasi dibuka di
            tab baru agar Mesin Aset Digital tetap ringan, cepat, dan aman.
          </p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-9">
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {apps.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Total Aplikasi
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {categories.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Kategori
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {unlockedCount}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Siap Dibuka
                </p>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onManageInAdmin}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#facc15] px-5 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors hover:bg-[#eab308] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Kelola Aplikasi
              </button>
            )}
          </div>
        </div>
      </div>

      {apps.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-[#cfe0f5] bg-white px-6 py-12 text-center shadow-xs dark:border-[#21447a] dark:bg-[#0e2244]">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#0b2e66] text-[#facc15]">
            <Briefcase className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            Belum ada aplikasi di Ruang Kerja
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            {isAdmin
              ? 'Tambahkan link aplikasi pertamamu langsung dari Panel Admin tab Ruang Kerja agar langsung muncul sebagai kartu launcher di halaman ini.'
              : 'Admin sedang menyiapkan daftar aplikasi pendukung. Sambil menunggu, kamu bisa melanjutkan belajar atau membuka katalog produk digital.'}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            {isAdmin ? (
              <button
                type="button"
                onClick={onManageInAdmin}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#c8102e] px-5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#a80d26] whitespace-nowrap"
              >
                <Plus className="h-4 w-4 text-[#facc15]" />
                Tambah Aplikasi di Admin
              </button>
            ) : (
              <button
                type="button"
                onClick={onNavigateLearning}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0b2e66] px-5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#0d47a1] whitespace-nowrap"
              >
                Kelas Belajar Saya
                <ArrowRight className="h-3.5 w-3.5 text-[#facc15]" />
              </button>
            )}
            <button
              type="button"
              onClick={onExploreProducts}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#cfe0f5] bg-white px-5 text-xs font-bold text-[#0b2e66] transition-colors hover:bg-[#f0f6ff] whitespace-nowrap dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]"
            >
              Produk Digital
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5">
          {/* Search & Category Filter Bar */}
          <div className="grid gap-3 rounded-2xl border border-[#cfe0f5] bg-white p-4 shadow-xs dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5c7496]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aplikasi berdasarkan nama, fungsi, atau kategori..."
                className="h-10 w-full rounded-xl border border-[#d4e2f4] bg-[#f7fafe] pl-10 pr-9 text-xs font-medium text-[#0b1f3f] placeholder:text-[#6f86a6] focus:border-[#0b2e66] focus:outline-none dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#8ea9ce]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-[#5c7496] hover:bg-[#e6eef8] dark:hover:bg-[#1d3b6f]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`inline-flex h-8 items-center rounded-full px-3.5 text-[11.5px] font-bold transition-colors whitespace-nowrap ${
                    selectedCategory === 'all'
                      ? 'bg-[#0b2e66] text-white dark:bg-[#facc15] dark:text-[#0b1f3f]'
                      : 'border border-[#d4e2f4] bg-[#f7fafe] text-[#445978] hover:bg-[#eaf2fc] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]'
                  }`}
                >
                  Semua ({apps.length})
                </button>
                {categories.map((cat) => {
                  const count = apps.filter((a) => a.category === cat).length;
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex h-8 items-center rounded-full px-3.5 text-[11.5px] font-bold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0b2e66] text-white dark:bg-[#facc15] dark:text-[#0b1f3f]'
                          : 'border border-[#d4e2f4] bg-[#f7fafe] text-[#445978] hover:bg-[#eaf2fc] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Launcher Grid */}
          {filteredApps.length === 0 ? (
            <div className="rounded-2xl border border-[#cfe0f5] bg-white px-6 py-10 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
              <p className="text-sm font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Tidak ada aplikasi yang cocok
              </p>
              <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8]">
                Coba kata kunci lain atau pilih kategori Semua.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-4 inline-flex h-9 items-center rounded-full bg-[#0b2e66] px-4 text-xs font-bold text-white hover:bg-[#0d47a1]"
              >
                Reset Filter
              </button>
            </div>
          ) : selectedCategory === 'all' ? (
            <div className="grid gap-6">
              {groupedSections.map(([categoryName, items]) => (
                <div key={categoryName} className="grid gap-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#d4e2f4] pb-2 dark:border-[#21447a]">
                    <h2 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                      {categoryName}
                    </h2>
                    <span className="text-xs font-bold text-[#5c7496] tabular-nums dark:text-[#8ea9ce]">
                      {items.length} aplikasi
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((app) => (
                      <WorkspaceAppCard
                        key={app.id}
                        app={app}
                        hasFullAccess={hasFullAccess}
                        isSignedIn={isSignedIn}
                        onLogin={onLogin}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredApps.map((app) => (
                <WorkspaceAppCard
                  key={app.id}
                  app={app}
                  hasFullAccess={hasFullAccess}
                  isSignedIn={isSignedIn}
                  onLogin={onLogin}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
