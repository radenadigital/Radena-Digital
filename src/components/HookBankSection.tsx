import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Heart,
  Search,
  SearchX,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import rawHooks from '../data/curatedHooks.json';

export type HookFormula =
  | 'Benefit Headline'
  | 'Selective Headline'
  | 'Question Headline'
  | 'Numbered List'
  | 'News & Tren'
  | 'Curiosity Headline'
  | 'Gimmick & Rima'
  | 'Fear & Urgency';

export type HookPlatform =
  | 'TikTok & Reels'
  | 'Caption IG'
  | 'Iklan Ads'
  | 'WA & Soft Selling';

export interface CuratedHookItem {
  id: string;
  formula: HookFormula;
  platform: HookPlatform;
  adSafeLevel: 'Aman Iklan' | 'Perlu Bukti Nyata';
  titleId: string;
  hookTemplate: string;
  exampleId: string;
  bodyScriptTemplate: string;
  ctaTemplate: string;
  visualDirection: string;
}

export const CURATED_HOOKS = rawHooks as CuratedHookItem[];

const HOOK_FAVS_KEY = 'rb_hook_favorites';
const HOOK_BRAND_KEY = 'rb_hook_brand_profile';
const PAGE_SIZE = 24;

const HOOK_FORMULAS: Array<'Semua' | HookFormula> = [
  'Semua',
  'Benefit Headline',
  'Question Headline',
  'Fear & Urgency',
  'Curiosity Headline',
  'Gimmick & Rima',
  'Numbered List',
  'Selective Headline',
  'News & Tren',
];

const HOOK_PLATFORMS: Array<'Semua' | HookPlatform> = [
  'Semua',
  'TikTok & Reels',
  'Caption IG',
  'Iklan Ads',
  'WA & Soft Selling',
];

interface BrandQuickFill {
  produk: string;
  targetPembeli: string;
  manfaatUtama: string;
  harga: string;
  tautan: string;
}

const EMPTY_BRAND_FILL: BrandQuickFill = {
  produk: '',
  targetPembeli: '',
  manfaatUtama: '',
  harga: '',
  tautan: '',
};

const NICHE_PRESETS: Array<{ label: string; values: BrandQuickFill }> = [
  {
    label: 'Kuliner & F&B',
    values: {
      produk: 'Dimsum Ayam Udang Premium',
      targetPembeli: 'pecinta camilan gurih & keluarga',
      manfaatUtama: 'dagingnya padat dan bumbunya meresap tanpa pengawet',
      harga: 'Rp35.000',
      tautan: 'keranjang kuning / WhatsApp di bio',
    },
  },
  {
    label: 'Skincare & Beauty',
    values: {
      produk: 'Serum Niacinamide Daily Glow',
      targetPembeli: 'pemilik kulit kusam & sensitif',
      manfaatUtama: 'kulit terasa lebih lembap dan tampak cerah terawat',
      harga: 'Rp79.000',
      tautan: 'link etalase di bio',
    },
  },
  {
    label: 'Fashion & Hijab',
    values: {
      produk: 'Hijab Voal Ultrafine Anti Gerah',
      targetPembeli: 'pekerja kantoran & mahasiswi aktif',
      manfaatUtama: 'mudah dibentuk, tegak di dahi, dan adem seharian',
      harga: 'Rp45.000',
      tautan: 'link checkout di bio',
    },
  },
  {
    label: 'Jasa & Freelance',
    values: {
      produk: 'Jasa Pembuatan Website & Katalog UMKM',
      targetPembeli: 'pemilik usaha lokal yang ingin tampil profesional',
      manfaatUtama: 'tampilan toko online rapi dan orderan langsung masuk ke WhatsApp',
      harga: 'mulai Rp499.000',
      tautan: 'tombol WhatsApp konsultasi gratis',
    },
  },
  {
    label: 'Produk Digital',
    values: {
      produk: 'Paket Template Kas & Konten UMKM',
      targetPembeli: 'pemilik bisnis online & kreator pemula',
      manfaatUtama: 'pencatatan rapi dan bikin konten jualan beres dalam hitungan menit',
      harga: 'Rp69.000',
      tautan: 'tautan akses cepat di bio',
    },
  },
];

function loadHookFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(HOOK_FAVS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((x) => typeof x === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

function loadBrandFill(): BrandQuickFill {
  try {
    const raw = localStorage.getItem(HOOK_BRAND_KEY);
    if (!raw) return { ...EMPTY_BRAND_FILL };
    const parsed = JSON.parse(raw) as Partial<BrandQuickFill>;
    return {
      produk: typeof parsed.produk === 'string' ? parsed.produk : '',
      targetPembeli: typeof parsed.targetPembeli === 'string' ? parsed.targetPembeli : '',
      manfaatUtama: typeof parsed.manfaatUtama === 'string' ? parsed.manfaatUtama : '',
      harga: typeof parsed.harga === 'string' ? parsed.harga : '',
      tautan: typeof parsed.tautan === 'string' ? parsed.tautan : '',
    };
  } catch {
    return { ...EMPTY_BRAND_FILL };
  }
}

function extractTokens(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(/\{([^}]{1,40})\}/g)) {
    const token = match[1]?.trim();
    if (token) found.add(token);
  }
  return [...found];
}

function formatTokenLabel(token: string): string {
  return token
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function applyBrandFillToMap(brand: BrandQuickFill): Record<string, string> {
  const map: Record<string, string> = {};
  if (brand.produk.trim()) {
    const p = brand.produk.trim();
    map['produk'] = p;
    map['layanan_atau_produk'] = p;
    map['produk_atau_topik'] = p;
    map['produk_atau_alat'] = p;
    map['produk_atau_bahan'] = p;
    map['produk_atau_tips'] = p;
    map['kategori_produk'] = p;
    map['metode_atau_produk'] = p;
    map['skill_atau_produk'] = p;
  }
  if (brand.targetPembeli.trim()) {
    const t = brand.targetPembeli.trim();
    map['target_pembeli'] = t;
    map['profesi_target'] = t;
    map['pelaku_usaha'] = t;
    map['komunitas_atau_member'] = t;
    map['momen_atau_target'] = t;
  }
  if (brand.manfaatUtama.trim()) {
    const m = brand.manfaatUtama.trim();
    map['manfaat_utama'] = m;
    map['keunggulan_utama'] = m;
    map['keunggulan_nyaman'] = m;
    map['keunggulan_fisik'] = m;
    map['manfaat_tambahan'] = m;
    map['fitur_unggulan'] = m;
  }
  if (brand.harga.trim()) {
    const h = brand.harga.trim();
    map['harga'] = h;
    map['nominal_hemat'] = h;
  }
  if (brand.tautan.trim()) {
    map['tautan_atau_tombol'] = brand.tautan.trim();
  }
  return map;
}

function interpolateTemplate(
  template: string,
  values: Record<string, string>
): string {
  return template.replace(/\{([^}]{1,40})\}/g, (full, rawKey: string) => {
    const val = values[rawKey.trim()]?.trim();
    return val || full;
  });
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

interface HookBankSectionProps {
  query: string;
  onQueryChange: (next: string) => void;
  favoritesCount: number;
  onFavoritesCountChange: (count: number) => void;
  listRef?: React.RefObject<HTMLElement | null>;
}

export function HookBankSection({
  query,
  onQueryChange,
  onFavoritesCountChange,
  listRef,
}: HookBankSectionProps) {
  const [selectedFormula, setSelectedFormula] = useState<'Semua' | HookFormula>('Semua');
  const [selectedPlatform, setSelectedPlatform] = useState<'Semua' | HookPlatform>('Semua');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => loadHookFavorites());
  const [brandFill, setBrandFill] = useState<BrandQuickFill>(() => loadBrandFill());
  const [showBrandPanel, setShowBrandPanel] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [activeHook, setActiveHook] = useState<CuratedHookItem | null>(null);
  const [customTokens, setCustomTokens] = useState<Record<string, string>>({});
  const [modalCopiedMode, setModalCopiedMode] = useState<'hook' | 'full' | null>(null);

  const localListRef = useRef<HTMLElement>(null);
  const targetRef = listRef ?? localListRef;

  useEffect(() => {
    onFavoritesCountChange(favoriteIds.size);
  }, [favoriteIds, onFavoritesCountChange]);

  useEffect(() => {
    try {
      localStorage.setItem(HOOK_BRAND_KEY, JSON.stringify(brandFill));
    } catch {
      // Ignore storage errors
    }
  }, [brandFill]);

  useEffect(() => {
    setPage(1);
  }, [selectedFormula, selectedPlatform, query, favoritesOnly]);

  const brandMap = useMemo(() => applyBrandFillToMap(brandFill), [brandFill]);
  const hasBrandData = Object.values(brandFill).some((v) => v.trim().length > 0);

  useEffect(() => {
    if (!activeHook) return;
    setCustomTokens(applyBrandFillToMap(brandFill));
    setModalCopiedMode(null);

    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setActiveHook(null);
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [activeHook, brandFill]);

  function toggleFavorite(id: string) {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(HOOK_FAVS_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  const formulaCounts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('Semua', CURATED_HOOKS.length);
    for (const item of CURATED_HOOKS) {
      map.set(item.formula, (map.get(item.formula) ?? 0) + 1);
    }
    return map;
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase('id');

  const filteredHooks = useMemo(() => {
    return CURATED_HOOKS.filter((item) => {
      if (favoritesOnly && !favoriteIds.has(item.id)) return false;
      if (selectedFormula !== 'Semua' && item.formula !== selectedFormula) return false;
      if (selectedPlatform !== 'Semua' && item.platform !== selectedPlatform) return false;
      if (!normalizedQuery) return true;
      return `${item.titleId} ${item.formula} ${item.platform} ${item.hookTemplate} ${item.exampleId} ${item.bodyScriptTemplate} ${item.ctaTemplate}`
        .toLocaleLowerCase('id')
        .includes(normalizedQuery);
    });
  }, [favoritesOnly, favoriteIds, selectedFormula, selectedPlatform, normalizedQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredHooks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedHooks = filteredHooks.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleCopyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard blocked
    }
  }

  function handlePickRandomHook() {
    const pool = filteredHooks.length > 0 ? filteredHooks : CURATED_HOOKS;
    if (pool.length === 0) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setActiveHook(picked);
  }

  const activeTokens = useMemo(() => {
    if (!activeHook) return [];
    const combined = `${activeHook.hookTemplate}\n${activeHook.bodyScriptTemplate}\n${activeHook.ctaTemplate}`;
    return extractTokens(combined);
  }, [activeHook]);

  const resolvedModalHook = activeHook
    ? interpolateTemplate(activeHook.hookTemplate, customTokens)
    : '';
  const resolvedModalBody = activeHook
    ? interpolateTemplate(activeHook.bodyScriptTemplate, customTokens)
    : '';
  const resolvedModalCta = activeHook
    ? interpolateTemplate(activeHook.ctaTemplate, customTokens)
    : '';
  const resolvedFullScript = activeHook
    ? `[0-3 Detik · Hook]\n${resolvedModalHook}\n\n[3-25 Detik · Isi & Solusi]\n${resolvedModalBody}\n\n[25-30 Detik · CTA]\n${resolvedModalCta}\n\n[Arahan Visual]\n${activeHook.visualDirection}`
    : '';

  async function handleCopyModal(mode: 'hook' | 'full') {
    const text = mode === 'hook' ? resolvedModalHook : resolvedFullScript;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setModalCopiedMode(mode);
      setTimeout(() => setModalCopiedMode(null), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <section
      ref={targetRef}
      aria-labelledby="hook-list-heading"
      className="scroll-mt-16 grid gap-4"
    >
      {/* Profil Brand Quick-Fill Card */}
      <div className="rounded-2xl border border-[#f4d35e] bg-[#fef9c3] p-4 sm:p-5 dark:border-[#6e5508] dark:bg-[#17253e]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-bold tracking-[0.08em] text-[#8a6100] uppercase dark:text-[#facc15]">
              Personalisasi Massal
            </p>
            <h3 className="font-display-serif mt-0.5 text-base font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
              {hasBrandData
                ? `Semua template disesuaikan untuk "${brandFill.produk || 'Bisnismu'}"`
                : 'Isi data bisnismu sekali — semua 68 hook & script langsung menyesuaikan'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasBrandData && (
              <button
                type="button"
                onClick={() => setBrandFill({ ...EMPTY_BRAND_FILL })}
                className="inline-flex h-9 items-center rounded-full border border-[#e6c656] bg-white px-3.5 text-xs font-bold text-[#445978] transition-colors hover:text-[#0b1f3f] whitespace-nowrap shrink-0 dark:border-[#4b3519] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:text-white"
              >
                Reset Profil
              </button>
            )}
            <button
              type="button"
              aria-expanded={showBrandPanel}
              onClick={() => setShowBrandPanel((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] transition-colors hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {showBrandPanel
                ? 'Tutup Pengaturan Bisnis'
                : hasBrandData
                  ? 'Ubah Data Bisnis'
                  : 'Atur Data Bisnis'}
            </button>
          </div>
        </div>

        {showBrandPanel && (
          <div className="mt-4 border-t border-[#f4d35e] pt-4 dark:border-[#6e5508]">
            <div className="no-scrollbar -mx-4 mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              <span className="mr-1 shrink-0 text-[11px] font-bold text-[#445978] whitespace-nowrap dark:text-[#a3bad8]">
                Contoh cepat:
              </span>
              {NICHE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setBrandFill({ ...preset.values })}
                  className="inline-flex h-8 items-center rounded-full border border-[#e6c656] bg-white px-3 text-[11px] font-bold text-[#0b1f3f] transition-colors hover:bg-[#c8102e] hover:text-[#facc15] whitespace-nowrap shrink-0 dark:border-[#4b3519] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:bg-[#c8102e] dark:hover:text-[#facc15]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="grid gap-1">
                <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                  Nama Produk / Jasa
                </span>
                <input
                  type="text"
                  value={brandFill.produk}
                  onChange={(e) =>
                    setBrandFill((prev) => ({ ...prev, produk: e.target.value }))
                  }
                  placeholder="Misal: Kopi Susu Gula Aren"
                  className="h-10 rounded-xl border border-[#c6d9f1] bg-white px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                  Target Pembeli
                </span>
                <input
                  type="text"
                  value={brandFill.targetPembeli}
                  onChange={(e) =>
                    setBrandFill((prev) => ({ ...prev, targetPembeli: e.target.value }))
                  }
                  placeholder="Misal: pekerja kantoran"
                  className="h-10 rounded-xl border border-[#c6d9f1] bg-white px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                  Manfaat / Keunggulan
                </span>
                <input
                  type="text"
                  value={brandFill.manfaatUtama}
                  onChange={(e) =>
                    setBrandFill((prev) => ({ ...prev, manfaatUtama: e.target.value }))
                  }
                  placeholder="Misal: creamy & gak bikin eneg"
                  className="h-10 rounded-xl border border-[#c6d9f1] bg-white px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                  Harga / Promo
                </span>
                <input
                  type="text"
                  value={brandFill.harga}
                  onChange={(e) =>
                    setBrandFill((prev) => ({ ...prev, harga: e.target.value }))
                  }
                  placeholder="Misal: Rp25.000"
                  className="h-10 rounded-xl border border-[#c6d9f1] bg-white px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                  Arah CTA / Link Order
                </span>
                <input
                  type="text"
                  value={brandFill.tautan}
                  onChange={(e) =>
                    setBrandFill((prev) => ({ ...prev, tautan: e.target.value }))
                  }
                  placeholder="Misal: keranjang kuning"
                  className="h-10 rounded-xl border border-[#c6d9f1] bg-white px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Heading & Action Toolbar */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <div>
          <h2
            id="hook-list-heading"
            className="font-display-serif text-2xl font-bold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc] sm:text-[26px]"
          >
            {favoritesOnly
              ? 'Hook & Script Favoritmu'
              : selectedFormula === 'Semua'
                ? 'Semua Formula Hook & Script'
                : selectedFormula}
          </h2>
          <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8] sm:text-[13px]">
            Menampilkan{' '}
            <span className="font-bold text-[#0b1f3f] tabular-nums dark:text-[#edf3fc]">
              {filteredHooks.length}
            </span>{' '}
            dari {CURATED_HOOKS.length} template hook &amp; mini-script siap pakai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex h-10 w-full min-w-0 items-center rounded-full border border-[#c6d9f1] bg-white px-3.5 sm:w-auto sm:min-w-[220px] sm:flex-initial dark:border-[#21447a] dark:bg-[#0e2244]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#445978] dark:text-[#a3bad8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cari hook, formula, atau contoh..."
              aria-label="Cari hook atau contoh konten"
              className="w-full min-w-0 bg-transparent pl-2 text-xs text-[#0b1f3f] placeholder:text-[#445978]/70 focus:outline-none dark:text-[#edf3fc] dark:placeholder:text-[#a3bad8]/60 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Hapus pencarian hook"
                className="text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handlePickRandomHook}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-4 text-xs font-bold text-[#c8102e] transition-colors hover:bg-[#f4e5be] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#332418]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Acak Ide Hook
          </button>

          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              favoritesOnly
                ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/40'
                : 'border-[#c6d9f1] bg-white text-[#0b1f3f] hover:border-[#e6c656] hover:bg-[#fef9c3] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508]'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                favoritesOnly ? 'fill-current' : 'text-[#c8102e] dark:text-[#facc15]'
              }`}
            />
            Favorit
            {favoriteIds.size > 0 && (
              <span className="font-mono-code text-[11px] tabular-nums opacity-85">
                ({favoriteIds.size})
              </span>
            )}
          </button>

          <a
            href="/assets/aistudio/Bank_Hook_Script_UMKM_id.csv"
            download="Bank_Hook_Script_UMKM_id.csv"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#c6d9f1] bg-white px-4 text-xs font-bold text-[#0b1f3f] transition-colors hover:border-[#e6c656] hover:bg-[#fef9c3] whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508]"
          >
            <Download className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
            Unduh CSV
          </a>
        </div>
      </div>

      {/* Formula Tabs */}
      <div
        role="tablist"
        aria-label="Filter formula hook copywriting"
        className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {HOOK_FORMULAS.map((formula) => {
          const isSelected = selectedFormula === formula;
          const count = formulaCounts.get(formula) ?? 0;
          return (
            <button
              key={formula}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedFormula(formula)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/50'
                  : 'border-[#c6d9f1] bg-white text-[#0b1f3f] hover:border-[#e6c656] hover:bg-[#fef9c3] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:bg-[#17253e]'
              }`}
            >
              <span>{formula}</span>
              <span className="font-mono-code text-[11px] tabular-nums opacity-75">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Platform Secondary Filter */}
      <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        <span className="mr-1 shrink-0 text-[11px] font-bold text-[#445978] whitespace-nowrap dark:text-[#a3bad8]">
          Platform:
        </span>
        {HOOK_PLATFORMS.map((platform) => {
          const isSelected = selectedPlatform === platform;
          return (
            <button
              key={platform}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedPlatform(platform)}
              className={`inline-flex h-8 items-center rounded-lg px-3 text-[11.5px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-[#f4d35e] text-[#0b1f3f] dark:bg-[#facc15] dark:text-[#0b1f3f]'
                  : 'bg-[#f3f7fd] text-[#445978] hover:text-[#0b1f3f] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
              }`}
            >
              {platform === 'Semua' ? 'Semua Platform' : platform}
            </button>
          );
        })}
      </div>

      {/* Hooks Grid */}
      {paginatedHooks.length > 0 ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {paginatedHooks.map((item) => {
            const isFav = favoriteIds.has(item.id);
            const isCopied = copiedKey === item.id;
            const liveHook = interpolateTemplate(item.hookTemplate, brandMap);

            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-[#c6d9f1] bg-white p-5 transition-colors duration-150 hover:border-[#e6c656] dark:border-[#21447a] dark:bg-[#0e2244] dark:hover:border-[#6e5508]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#8a6100] dark:text-[#facc15]">
                      <span>{item.formula}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#a3bad8]">
                        ·
                      </span>
                      <span className="text-[#445978] dark:text-[#a3bad8]">
                        {item.platform}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#a3bad8]">
                        ·
                      </span>
                      <span className="text-[#445978] dark:text-[#a3bad8]">
                        {item.adSafeLevel}
                      </span>
                    </p>
                    <h3 className="font-display-serif mt-1 text-[17px] font-bold leading-snug text-[#0b1f3f] dark:text-[#edf3fc]">
                      <button
                        type="button"
                        onClick={() => setActiveHook(item)}
                        className="text-left transition-colors hover:text-[#c8102e] dark:hover:text-[#facc15]"
                      >
                        {item.titleId}
                      </button>
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    aria-pressed={isFav}
                    aria-label={
                      isFav
                        ? `Hapus ${item.titleId} dari favorit`
                        : `Simpan ${item.titleId} ke favorit`
                    }
                    className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
                      isFav
                        ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15]'
                        : 'border-[#c6d9f1] bg-[#f3f7fd] text-[#445978] hover:text-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:text-[#facc15]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 rounded-xl bg-[#f3f7fd] p-3.5 text-[13px] font-semibold leading-relaxed text-[#0b1f3f] dark:bg-[#132b54] dark:text-[#edf3fc]">
                  {liveHook}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  <span className="font-bold text-[#1e3a5f] dark:text-[#facc15]">
                    Contoh UMKM:{' '}
                  </span>
                  {item.exampleId}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveHook(item)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#c6d9f1] bg-white px-3.5 text-xs font-bold text-[#0b1f3f] transition-colors hover:border-[#e6c656] hover:bg-[#fef9c3] whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:hover:border-[#6e5508] dark:hover:bg-[#17253e]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
                    Racik Script
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyText(item.id, liveHook)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] transition-colors hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {isCopied ? 'Tersalin' : 'Salin Hook'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid justify-items-center gap-2.5 rounded-2xl border border-[#c6d9f1] bg-white px-6 py-12 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
          <SearchX className="h-7 w-7 text-[#c8102e] dark:text-[#facc15]" />
          <h3 className="font-display-serif text-lg font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
            {favoritesOnly ? 'Belum ada hook favorit' : 'Hook tidak ditemukan'}
          </h3>
          <p className="max-w-sm text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            {favoritesOnly
              ? 'Klik tombol hati pada kartu hook untuk menyimpannya di daftar favoritmu.'
              : 'Coba kata kunci lain atau tampilkan semua formula dan platform.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFavoritesOnly(false);
              setSelectedFormula('Semua');
              setSelectedPlatform('Semua');
              onQueryChange('');
            }}
            className="mt-2 inline-flex h-10 items-center justify-center rounded-full border border-[#d4e2f4] bg-white px-5 text-xs font-bold text-[#c8102e] hover:bg-[#fef9c3] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15]"
          >
            Reset filter
          </button>
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman bank hook"
          className="mt-2 flex flex-wrap items-center justify-center gap-1.5"
        >
          {getPageNumbers(safePage, totalPages).map((num, idx) =>
            num === 'ellipsis' ? (
              <span
                key={`he-${idx}`}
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
                  targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        </nav>
      )}

      {/* Interactive Hook & Mini-Script Builder Modal */}
      {activeHook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hook-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveHook(null);
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#05142d]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] border border-[#c6d9f1] bg-white p-4 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6 dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#8a6100] dark:text-[#facc15]">
                  {activeHook.formula} · {activeHook.platform} · {activeHook.adSafeLevel}
                </p>
                <h3
                  id="hook-modal-title"
                  className="font-display-serif mt-1 text-xl font-bold text-[#0b1f3f] dark:text-[#edf3fc]"
                >
                  {activeHook.titleId}
                </h3>
                <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8]">
                  Contoh UMKM: {activeHook.exampleId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveHook(null)}
                aria-label="Tutup peracik hook"
                className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#c6d9f1] text-[#445978] hover:text-[#0b1f3f] dark:border-[#21447a] dark:text-[#a3bad8] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeTokens.length > 0 && (
              <div className="mt-4 grid gap-2.5 border-t border-[#c6d9f1] pt-4 sm:grid-cols-2 dark:border-[#21447a]">
                {activeTokens.map((token) => (
                  <label key={token} className="grid gap-1">
                    <span className="text-[11px] font-bold text-[#445978] dark:text-[#a3bad8]">
                      {formatTokenLabel(token)}
                    </span>
                    <input
                      type="text"
                      value={customTokens[token] ?? ''}
                      onChange={(e) =>
                        setCustomTokens((prev) => ({
                          ...prev,
                          [token]: e.target.value,
                        }))
                      }
                      placeholder={`Isi ${formatTokenLabel(token).toLowerCase()}...`}
                      className="h-10 rounded-xl border border-[#c6d9f1] bg-[#f3f7fd] px-3 text-xs text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="mt-4 grid gap-2.5">
              <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#132b54]">
                <p className="text-[11px] font-bold tracking-[0.06em] text-[#8a6100] uppercase dark:text-[#facc15]">
                  0–3 Detik · Hook Pembuka
                </p>
                <p className="mt-1 text-sm font-bold leading-relaxed text-[#0b1f3f] dark:text-[#edf3fc]">
                  {resolvedModalHook}
                </p>
              </div>

              <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#132b54]">
                <p className="text-[11px] font-bold tracking-[0.06em] text-[#8a6100] uppercase dark:text-[#facc15]">
                  3–25 Detik · Isi &amp; Solusi
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
                  {resolvedModalBody}
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#132b54]">
                  <p className="text-[11px] font-bold tracking-[0.06em] text-[#8a6100] uppercase dark:text-[#facc15]">
                    25–30 Detik · Ajakan (CTA)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
                    {resolvedModalCta}
                  </p>
                </div>

                <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#132b54]">
                  <p className="text-[11px] font-bold tracking-[0.06em] text-[#8a6100] uppercase dark:text-[#facc15]">
                    Arahan Visual / Pengambilan Gambar
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
                    {activeHook.visualDirection}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveHook(null)}
                className="inline-flex h-10 items-center rounded-full border border-[#c6d9f1] px-4 text-xs font-bold text-[#445978] hover:text-[#0b1f3f] dark:border-[#21447a] dark:text-[#a3bad8] dark:hover:text-white"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handleCopyModal('hook')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#f4d35e] bg-[#fef9c3] px-4 text-xs font-bold text-[#c8102e] transition-colors hover:bg-[#f4e5be] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15]"
              >
                {modalCopiedMode === 'hook' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {modalCopiedMode === 'hook' ? 'Hook Tersalin!' : 'Salin Hook Saja'}
              </button>
              <button
                type="button"
                onClick={() => handleCopyModal('full')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#c8102e] px-5 text-xs font-extrabold text-[#facc15] transition-colors hover:bg-[#9e0b22]"
              >
                {modalCopiedMode === 'full' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {modalCopiedMode === 'full' ? 'Script Tersalin!' : 'Salin Script Lengkap'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
