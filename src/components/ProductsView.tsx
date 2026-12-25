import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  ExternalLink,
  FileText,
  Heart,
  LayoutGrid,
  List,
  Lock,
  SearchX,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  CATALOG_SECTIONS,
  type CatalogResourceItem,
} from '../data/catalog';
import {
  UPGRADE_FULL_ACCESS_URL,
  canAccessProductSection,
  isProductSectionFree,
} from '../utils/access';
import { getSafeHref } from '../utils/url';
import type { MemberUser } from './AuthModal';

export type SelectedProductSection = 'all' | string;

interface ProductsViewProps {
  customCatalogItems?: CatalogResourceItem[];
  query: string;
  onClearQuery: () => void;
  selectedSection: SelectedProductSection;
  onSelectSection: (sectionId: SelectedProductSection) => void;
  selectedSubIndex: number;
  onSelectSubIndex: (subIndex: number) => void;
  member: MemberUser | null;
  hasFullAccess?: boolean;
  onInspectCatalogItem: (item: CatalogResourceItem) => void;
  onRequireLogin: () => void;
  onNavigateCourses: () => void;
}

const PAGE_SIZE = 24;
const FAVORITES_STORAGE_KEY = 'rb_catalog_favorites';

function loadFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

function CatalogCardCover({
  item,
  isFavorite,
  onInspect,
  onToggleFavorite,
}: {
  item: CatalogResourceItem;
  isFavorite: boolean;
  onInspect: () => void;
  onToggleFavorite: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[11px] bg-[#2b070c]">
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Lihat detail ${item.title}`}
        className="block h-full w-full text-left focus-visible:outline-offset-[-3px]"
      >
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full flex-col justify-end p-4 text-white"
            style={{
              backgroundColor: item.sectionColor,
              backgroundImage:
                'radial-gradient(circle at 85% 20%, rgba(229, 188, 91, 0.25), transparent 60%)',
            }}
          >
            <p className="font-display-serif line-clamp-2 text-sm font-bold leading-snug text-white">
              {item.title}
            </p>
          </div>
        )}
      </button>

      {/* Top-left gold category pill matching reference */}
      <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-[#facc15] px-2 py-0.5 text-[9.5px] font-extrabold text-[#0b1f3f] shadow-xs">
        {item.sectionName}
      </span>

      {/* Top-right favorite heart toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title} ke favorit`}
        className={`absolute right-2 top-2 inline-grid h-6 w-6 place-items-center rounded-full border transition-colors ${
          isFavorite
            ? 'border-[#facc15] bg-[#c8102e] text-[#facc15]'
            : 'border-white/20 bg-black/45 text-white hover:bg-[#c8102e]'
        }`}
      >
        <Heart className={`h-3 w-3 ${isFavorite ? 'fill-current' : ''}`} />
      </button>
    </div>
  );
}

export function ProductsView({
  customCatalogItems = [],
  query,
  onClearQuery,
  selectedSection,
  onSelectSection,
  selectedSubIndex,
  onSelectSubIndex,
  member,
  hasFullAccess = false,
  onInspectCatalogItem,
  onRequireLogin,
  onNavigateCourses,
}: ProductsViewProps) {
  const [sortBy, setSortBy] = useState<'catalog' | 'az'>('catalog');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => loadFavorites());
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const catalogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setPage(1);
  }, [selectedSection, query, selectedSubIndex, sortBy, favoritesOnly]);

  function toggleFavorite(itemId: string) {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }

  const allCatalogItems = useMemo(
    () => [...customCatalogItems, ...CATALOG_ITEMS],
    [customCatalogItems]
  );

  const dynamicSections = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allCatalogItems) {
      counts.set(item.sectionId, (counts.get(item.sectionId) ?? 0) + 1);
    }
    return CATALOG_SECTIONS.map((sec) => ({
      ...sec,
      count: counts.get(sec.id) ?? 0,
    }));
  }, [allCatalogItems]);

  const totalCatalogCount = allCatalogItems.length;

  const normalizedQuery = query.trim().toLocaleLowerCase('id');
  const activeSectionMeta = dynamicSections.find((s) => s.id === selectedSection) ?? null;
  const activeSubName =
    activeSectionMeta && selectedSubIndex >= 0
      ? activeSectionMeta.subs[selectedSubIndex] ?? null
      : null;

  const filteredCatalogItems = useMemo(() => {
    let list = allCatalogItems.filter((item) => {
      if (favoritesOnly && !favoriteIds.has(item.id)) return false;
      if (activeSectionMeta && item.sectionId !== activeSectionMeta.id) return false;
      if (activeSectionMeta && selectedSubIndex >= 0 && item.subIndex !== selectedSubIndex) {
        return false;
      }
      if (!normalizedQuery) return true;
      return `${item.title} ${item.description} ${item.sectionName} ${item.subName}`
        .toLocaleLowerCase('id')
        .includes(normalizedQuery);
    });

    if (sortBy === 'az') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'id'));
    }
    return list;
  }, [
    allCatalogItems,
    favoritesOnly,
    favoriteIds,
    activeSectionMeta,
    selectedSubIndex,
    normalizedQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalogItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCatalogItems = filteredCatalogItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleCopyItemUrl(item: CatalogResourceItem) {
    const absoluteUrl = item.url.startsWith('/')
      ? `${window.location.origin}${item.url}`
      : item.url;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1600);
    } catch {
      // Clipboard blocked
    }
  }

  function handleSelectSectionAndScroll(sectionId: SelectedProductSection) {
    onSelectSection(sectionId);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const showCategoryOverview =
    selectedSection === 'all' && !normalizedQuery && !favoritesOnly;
  const showCatalogGrid =
    Boolean(activeSectionMeta) || Boolean(normalizedQuery) || favoritesOnly;

  return (
    <div className="grid gap-5">
      {/* Solid Cyclops Blue Hero Banner */}
      <section
        aria-labelledby="product-hero-title"
        className="relative overflow-hidden rounded-[18px] border border-[#16448c] bg-[#0b2e66] px-4 py-4 text-white shadow-sm sm:px-8 sm:py-6"
      >
        <div className="relative z-10 max-w-4xl">
          <span className="inline-flex items-center rounded-full border border-[#facc15]/55 bg-[#071e44]/65 px-3 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#facc15] uppercase">
            Perangkat Praktik &amp; Katalog Terindeks
          </span>

          <h1
            id="product-hero-title"
            className="font-display-serif mt-2.5 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]"
          >
            Produk Digital <span className="text-[#facc15]">Terlengkap.</span>
          </h1>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#e2ecfa]/90 sm:text-[13px]">
            Jelajahi{' '}
            <span className="font-bold text-white tabular-nums">
              {totalCatalogCount.toLocaleString('id-ID')}
            </span>{' '}
            web tools, eBook, eCourse Download, aset desain, dan direktori AI yang tersusun rapi dalam 9 kategori.
          </p>

          {/* 3-Stat Row + Quick CTAs */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-9">
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {totalCatalogCount}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Total Koleksi
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {dynamicSections.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Kategori
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {favoriteIds.size}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Favoritmu
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#facc15] px-4 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap shrink-0"
              >
                Jelajahi kategori
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              {!member && (
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#facc15]/45 bg-white/10 px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
                >
                  Masuk untuk membuka akses
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section ref={catalogRef} aria-labelledby="product-catalog-title" className="scroll-mt-16 grid gap-3.5">
        {/* Category Header & Toolbar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            {(selectedSection !== 'all' || favoritesOnly) && (
              <div className="mb-1.5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFavoritesOnly(false);
                    onSelectSection('all');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Semua kategori
                </button>
                {activeSectionMeta && activeSubName && (
                  <button
                    type="button"
                    onClick={() => onSelectSubIndex(-1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8a6100] hover:underline dark:text-[#facc15]"
                  >
                    Semua di {activeSectionMeta.name}
                  </button>
                )}
              </div>
            )}
            <h2
              id="product-catalog-title"
              className="font-display-serif text-2xl font-bold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc] sm:text-[28px]"
            >
              {favoritesOnly
                ? 'Koleksi Favoritmu'
                : normalizedQuery
                  ? 'Hasil pencarian produk'
                  : activeSectionMeta
                    ? activeSubName
                      ? `${activeSectionMeta.name} · ${activeSubName}`
                      : activeSectionMeta.name
                    : 'Jelajahi per Kategori'}
            </h2>
            <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8] sm:text-[13px]">
              {favoritesOnly
                ? `Menampilkan ${filteredCatalogItems.length} item favorit yang kamu simpan.`
                : normalizedQuery
                  ? `Menampilkan hasil yang cocok dengan "${query.trim()}".`
                  : activeSectionMeta
                    ? `${activeSectionMeta.desc} — Menampilkan ${filteredCatalogItems.length.toLocaleString('id-ID')} item`
                    : 'Pilih kategori produk digital di bawah atau gunakan menu kiri untuk langsung menyaring.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                favoritesOnly
                  ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/40'
                  : 'border-[#c6d9f1] bg-white text-[#0b1f3f] hover:border-[#e6c656] hover:bg-[#fef9c3] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:bg-[#17253e]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : 'text-[#c8102e] dark:text-[#facc15]'}`} />
              Favorit
              {favoriteIds.size > 0 && (
                <span className="font-mono-code text-[11px] tabular-nums opacity-85">
                  ({favoriteIds.size})
                </span>
              )}
            </button>

            {showCatalogGrid && (
              <>
                <select
                  aria-label="Urutkan item katalog"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'catalog' | 'az')}
                  className="h-9 rounded-full border border-[#c6d9f1] bg-white px-4 text-xs font-bold text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                >
                  <option value="catalog">Urutan Asli</option>
                  <option value="az">Nama A–Z</option>
                </select>

                <div className="flex items-center rounded-full border border-[#c6d9f1] bg-white p-0.5 dark:border-[#21447a] dark:bg-[#0e2244]">
                  <button
                    type="button"
                    aria-pressed={viewMode === 'grid'}
                    aria-label="Tampilan kartu"
                    onClick={() => setViewMode('grid')}
                    className={`inline-grid h-8 w-8 place-items-center rounded-full transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#c8102e] text-[#facc15]'
                        : 'text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'list'}
                    aria-label="Tampilan daftar"
                    onClick={() => setViewMode('list')}
                    className={`inline-grid h-8 w-8 place-items-center rounded-full transition-colors ${
                      viewMode === 'list'
                        ? 'bg-[#c8102e] text-[#facc15]'
                        : 'text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 9-Category Directory Grid (Shown on Default "Semua Kategori" overview) */}
        {showCategoryOverview && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dynamicSections.map((sec) => {
              const secFree = isProductSectionFree(sec.id);
              const secUnlocked = canAccessProductSection(sec.id, member, hasFullAccess);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSectionAndScroll(sec.id)}
                  className="group flex flex-col rounded-[16px] border border-[#c6d9f1] bg-white p-5 text-left shadow-[0_2px_10px_rgba(45,10,16,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#e6c656] hover:shadow-md dark:border-[#21447a] dark:bg-[#0e2244] dark:shadow-none dark:hover:border-[#6e5508]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className="font-mono-code grid h-9 w-9 place-items-center rounded-xl text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: sec.col }}
                    >
                      {sec.code}
                    </span>
                    <div className="flex items-center gap-2">
                      {secFree ? (
                        <span className="rounded-full bg-[#eaf6ee] px-2.5 py-0.5 text-[10.5px] font-bold text-[#246047] dark:bg-emerald-950/50 dark:text-emerald-300">
                          Gratis
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fef9c3] px-2.5 py-0.5 text-[10.5px] font-bold text-[#8a6100] dark:bg-[#17253e] dark:text-[#facc15]">
                          {!secUnlocked && <Lock className="h-3 w-3" />}
                          Full Akses
                        </span>
                      )}
                      <span className="font-mono-code text-xs font-semibold text-[#445978] tabular-nums dark:text-[#a3bad8]">
                        {sec.count} item
                      </span>
                    </div>
                  </div>
                  <h3 className="font-display-serif mt-3.5 text-[18px] font-bold text-[#0b1f3f] group-hover:text-[#c8102e] dark:text-[#edf3fc] dark:group-hover:text-[#facc15]">
                    {sec.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                    {sec.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#c8102e] dark:text-[#facc15]">
                    Jelajahi kategori
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Categorized Radena Catalog Section */}
        {showCatalogGrid && (
          <div className="grid gap-4">
            {/* Guest / Free Tier Access Notice */}
            {!member && filteredCatalogItems.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f4d35e] bg-[#fef9c3] px-4 py-3 text-xs dark:border-[#6e5508] dark:bg-[#17253e]">
                <div className="flex items-center gap-2 font-semibold text-[#c8102e] dark:text-[#edf3fc]">
                  <Lock className="h-4 w-4 shrink-0 text-[#8a6100] dark:text-[#facc15]" />
                  <span>
                    Masuk / daftar gratis untuk membuka kategori <strong>Portofolio</strong>, <strong>Affiliate &amp; Referensi</strong>, dan <strong>Direktori AI</strong>. Kategori lainnya khusus Member Full Akses.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="inline-flex h-8 items-center rounded-full bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
                >
                  Masuk anggota
                </button>
              </div>
            )}

            {member &&
              !hasFullAccess &&
              filteredCatalogItems.some((it) => !isProductSectionFree(it.sectionId)) && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f4d35e] bg-[#fef9c3] px-4 py-3.5 text-xs dark:border-[#6e5508] dark:bg-[#17253e]">
                  <div className="flex items-start gap-2.5 text-[#c8102e] dark:text-[#edf3fc]">
                    <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6100] dark:text-[#facc15]" />
                    <div className="grid gap-0.5">
                      <span className="font-extrabold">
                        Kategori khusus Member Full Akses
                      </span>
                      <span className="text-[#445978] dark:text-[#a3bad8]">
                        Akun Gratis hanya dapat membuka kategori <strong>Portofolio</strong>, <strong>Affiliate &amp; Referensi</strong>, dan <strong>Direktori AI</strong>. Upgrade untuk membuka seluruh kategori &amp; semua kelas.
                      </span>
                    </div>
                  </div>
                  <a
                    href={UPGRADE_FULL_ACCESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] shadow-xs hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
                  >
                    Beli Full Akses
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

            {/* Items Grid or List */}
            {paginatedCatalogItems.length > 0 ? (
              viewMode === 'grid' ? (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {paginatedCatalogItems.map((item) => {
                    const isCopied = copiedId === item.id;
                    const isFav = favoriteIds.has(item.id);
                    const itemUnlocked = canAccessProductSection(
                      item.sectionId,
                      member,
                      hasFullAccess
                    );
                    return (
                      <article
                        key={item.id}
                        className="group flex flex-col rounded-[14px] border border-[#c6d9f1] bg-white p-2 shadow-[0_2px_8px_rgba(45,10,16,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#e6c656] hover:shadow-md dark:border-[#21447a] dark:bg-[#0e2244] dark:shadow-none dark:hover:border-[#6e5508]"
                      >
                        <CatalogCardCover
                          item={item}
                          isFavorite={isFav}
                          onInspect={() => onInspectCatalogItem(item)}
                          onToggleFavorite={() => toggleFavorite(item.id)}
                        />

                        <div className="flex flex-1 flex-col px-1.5 pt-2.5 pb-1">
                          <h4 className="font-display-serif line-clamp-2 text-[14px] font-bold leading-snug text-[#0b1f3f] dark:text-[#edf3fc]">
                            <button
                              type="button"
                              onClick={() => onInspectCatalogItem(item)}
                              className="text-left transition-colors hover:text-[#c8102e] dark:hover:text-[#facc15]"
                            >
                              {item.title}
                            </button>
                          </h4>

                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                            {item.description}
                          </p>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 pt-2.5">
                            <button
                              type="button"
                              onClick={() => onInspectCatalogItem(item)}
                              className="inline-flex min-h-[32px] items-center gap-0.5 text-[11px] font-extrabold text-[#c8102e] hover:underline whitespace-nowrap shrink-0 dark:text-[#facc15]"
                            >
                              Detail
                              <ArrowRight className="h-3 w-3" />
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              {itemUnlocked ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyItemUrl(item)}
                                    title={isCopied ? 'Tersalin' : 'Salin Link'}
                                    aria-label={`Salin tautan ${item.title}`}
                                    className="inline-grid h-8 w-8 place-items-center rounded-full border border-[#c6d9f1] bg-[#f3f7fd] text-[#0b1f3f] transition-colors hover:border-[#e6c656] hover:bg-[#f6eedb] shrink-0 sm:h-7 sm:w-7 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:bg-[#17315e]"
                                  >
                                    {isCopied ? (
                                      <Check className="h-3 w-3 text-[#246047] dark:text-emerald-300" />
                                    ) : (
                                      <Copy className="h-3 w-3 text-[#445978] dark:text-[#a3bad8]" />
                                    )}
                                  </button>
                                  <a
                                    href={getSafeHref(item.url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Buka ${item.title}`}
                                    title={item.isPdf ? 'Buka PDF' : 'Buka tautan'}
                                    className="inline-flex h-7 items-center gap-1 rounded-full bg-[#c8102e] px-2.5 text-[10.5px] font-bold text-[#facc15] transition-colors hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
                                  >
                                    {item.isPdf ? (
                                      <FileText className="h-3 w-3" />
                                    ) : (
                                      <ExternalLink className="h-3 w-3" />
                                    )}
                                    {item.isPdf ? 'PDF' : 'Buka'}
                                  </a>
                                </>
                              ) : member ? (
                                <a
                                  href={UPGRADE_FULL_ACCESS_URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-7 items-center gap-1 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-2.5 text-[10.5px] font-bold text-[#c8102e] transition-colors hover:bg-[#fef08a] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                                >
                                  <Crown className="h-3 w-3 text-[#8a6100] dark:text-[#facc15]" />
                                  Full Akses
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={onRequireLogin}
                                  className="inline-flex h-7 items-center gap-1 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-2.5 text-[10.5px] font-bold text-[#c8102e] transition-colors hover:bg-[#fef08a] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                                >
                                  <Lock className="h-3 w-3" />
                                  Akses
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="grid gap-2">
                  {paginatedCatalogItems.map((item) => {
                    const isCopied = copiedId === item.id;
                    const isFav = favoriteIds.has(item.id);
                    const itemUnlocked = canAccessProductSection(
                      item.sectionId,
                      member,
                      hasFullAccess
                    );
                    return (
                      <article
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[#c6d9f1] bg-white px-4 py-3.5 shadow-[0_2px_8px_rgba(45,10,16,0.03)] sm:flex-row sm:items-center dark:border-[#21447a] dark:bg-[#0e2244] dark:shadow-none"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#445978] dark:text-[#a3bad8]">
                            <span className="rounded-full bg-[#facc15] px-2 py-0.5 text-[10px] font-extrabold text-[#0b1f3f]">
                              {item.sectionName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{item.subName}</span>
                          </div>
                          <h4 className="font-display-serif mt-1.5 truncate text-[16px] font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                            <button
                              type="button"
                              onClick={() => onInspectCatalogItem(item)}
                              className="text-left hover:text-[#c8102e] dark:hover:text-[#facc15]"
                            >
                              {item.title}
                            </button>
                          </h4>
                          <p className="mt-0.5 truncate text-xs text-[#445978] dark:text-[#a3bad8]">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            aria-pressed={isFav}
                            aria-label={isFav ? `Hapus favorit ${item.title}` : `Favoritkan ${item.title}`}
                            className={`inline-grid h-9 w-9 place-items-center rounded-full border transition-colors ${
                              isFav
                                ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/40'
                                : 'border-[#c6d9f1] bg-white text-[#445978] hover:text-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:text-[#facc15]'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onInspectCatalogItem(item)}
                            className="inline-flex h-9 items-center rounded-full border border-[#c6d9f1] px-3.5 text-xs font-bold text-[#0b1f3f] hover:border-[#e6c656] hover:text-[#c8102e] whitespace-nowrap dark:border-[#21447a] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:text-[#facc15]"
                          >
                            Lihat detail
                          </button>

                          {itemUnlocked ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyItemUrl(item)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#c6d9f1] bg-[#f3f7fd] px-3.5 text-xs font-bold text-[#445978] hover:text-[#c8102e] whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:text-[#facc15]"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-[#246047] dark:text-emerald-300" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                {isCopied ? 'Tersalin' : 'Salin Link'}
                              </button>
                              <a
                                href={getSafeHref(item.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] hover:bg-[#9e0b22] whitespace-nowrap"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                {item.isPdf ? 'PDF' : 'Buka'}
                              </a>
                            </>
                          ) : member ? (
                            <a
                              href={UPGRADE_FULL_ACCESS_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-4 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                            >
                              <Crown className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
                              Full Akses
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={onRequireLogin}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-4 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Masuk
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="grid justify-items-center gap-2.5 rounded-2xl border border-[#c6d9f1] bg-white px-6 py-12 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
                <SearchX className="h-7 w-7 text-[#c8102e] dark:text-[#facc15]" />
                <h4 className="font-display-serif text-lg font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {favoritesOnly
                    ? 'Belum ada item favorit'
                    : 'Tidak ada item yang cocok'}
                </h4>
                <p className="max-w-sm text-sm text-[#445978] dark:text-[#a3bad8]">
                  {favoritesOnly
                    ? 'Klik ikon hati pada kartu produk untuk menyimpannya di daftar favoritmu.'
                    : 'Coba kata kunci lain atau lihat seluruh koleksi kategori.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFavoritesOnly(false);
                    onSelectSubIndex(-1);
                    onSelectSection('all');
                    onClearQuery();
                  }}
                  className="mt-2 inline-flex h-10 items-center justify-center rounded-full border border-[#d4e2f4] bg-white px-5 text-xs font-bold text-[#c8102e] hover:bg-[#fef9c3] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]"
                >
                  Lihat semua kategori
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman katalog"
                className="mt-2 flex flex-wrap items-center justify-center gap-1.5"
              >
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  aria-label="Halaman sebelumnya"
                  className="inline-grid h-10 w-10 place-items-center rounded-full border border-[#c6d9f1] bg-white text-[#0b1f3f] transition-colors hover:border-[#e6c656] disabled:opacity-40 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {getPageNumbers(safePage, totalPages).map((num, idx) =>
                  num === 'ellipsis' ? (
                    <span
                      key={`e-${idx}`}
                      className="px-2 text-xs font-semibold text-[#445978] dark:text-[#a3bad8]"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={num}
                      type="button"
                      aria-current={num === safePage ? 'page' : undefined}
                      onClick={() => {
                        setPage(num);
                        catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`inline-grid h-10 min-w-[40px] place-items-center rounded-full border px-2 text-xs font-bold tabular-nums transition-colors ${
                        num === safePage
                          ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/40'
                          : 'border-[#c6d9f1] bg-white text-[#0b1f3f] hover:border-[#e6c656] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508]'
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  aria-label="Halaman berikutnya"
                  className="inline-grid h-10 w-10 place-items-center rounded-full border border-[#c6d9f1] bg-white text-[#0b1f3f] transition-colors hover:border-[#e6c656] disabled:opacity-40 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </nav>
            )}
          </div>
        )}
      </section>

      {/* Cross-link callout to Courses */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#f4d35e] bg-[#fef9c3] p-5 sm:flex-row sm:items-center dark:border-[#6e5508] dark:bg-[#17253e]">
        <div>
          <h3 className="font-display-serif text-base font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
            Ingin mempelajari teori dan praktik terstruktur?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            Buka modul bacaan gratis di katalog kelas untuk mempelajari desain visual, menulis kreatif, dan ritme produktif.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateCourses}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f4d35e] bg-white px-5 text-xs font-extrabold text-[#c8102e] transition-colors duration-150 hover:bg-[#facc15] hover:text-[#0b1f3f] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#facc15] dark:hover:text-[#0b1f3f]"
        >
          Jelajahi kelas
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}
