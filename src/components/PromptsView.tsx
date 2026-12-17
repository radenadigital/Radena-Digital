import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import rawPrompts from '../data/curatedPrompts.json';
import { CURATED_HOOKS, HookBankSection } from './HookBankSection';

export interface CuratedPromptItem {
  id: string;
  sourceRow: number;
  titleId: string;
  titleEn: string;
  category: string;
  summaryId: string;
  promptId: string;
  promptEn: string;
}

const CURATED_PROMPTS = rawPrompts as CuratedPromptItem[];
const PROMPT_FAVS_KEY = 'rb_prompt_favorites';
const PAGE_SIZE = 24;

const PROMPT_CATEGORIES = [
  'Semua',
  'Bisnis & Pemasaran',
  'Penjualan & High-Ticket',
  'Konten & Kreatif',
  'Karier & Produktivitas',
  'Coding & Data',
  'Edukasi & Riset',
] as const;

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

interface PromptsViewProps {
  query: string;
  onQueryChange: (next: string) => void;
  onNavigateProducts: () => void;
}

function loadPromptFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(PROMPT_FAVS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((x) => typeof x === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

function extractPlaceholders(text: string): string[] {
  const found = new Set<string>();
  const matches = text.matchAll(/\{([^}]{1,36})\}|\[([^\]]{1,36})\]/g);
  for (const m of matches) {
    const token = (m[1] ?? m[2] ?? '').trim();
    if (!token || token === 'seperti ini' || token === 'like this') continue;
    found.add(token);
  }
  return [...found];
}

export function PromptsView({
  query,
  onQueryChange,
  onNavigateProducts,
}: PromptsViewProps) {
  const [activeMode, setActiveMode] = useState<'prompts' | 'hooks'>('prompts');
  const [hookFavoritesCount, setHookFavoritesCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('rb_hook_favorites');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [lang, setLang] = useState<'id' | 'en'>('id');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() =>
    loadPromptFavorites()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [activePrompt, setActivePrompt] = useState<CuratedPromptItem | null>(null);
  const [modalLang, setModalLang] = useState<'id' | 'en'>('id');
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [customInput, setCustomInput] = useState('');
  const [modalCopied, setModalCopied] = useState(false);

  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, query, favoritesOnly]);

  useEffect(() => {
    if (!activePrompt) return;
    setModalLang(lang);
    setPlaceholderValues({});
    setCustomInput('');
    setModalCopied(false);

    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setActivePrompt(null);
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [activePrompt, lang]);

  function toggleFavorite(id: string) {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem(PROMPT_FAVS_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('Semua', CURATED_PROMPTS.length);
    for (const item of CURATED_PROMPTS) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase('id');

  const filteredPrompts = useMemo(() => {
    return CURATED_PROMPTS.filter((item) => {
      if (favoritesOnly && !favoriteIds.has(item.id)) return false;
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return `${item.titleId} ${item.titleEn} ${item.category} ${item.summaryId} ${item.promptId} ${item.promptEn}`
        .toLocaleLowerCase('id')
        .includes(normalizedQuery);
    });
  }, [favoritesOnly, favoriteIds, selectedCategory, normalizedQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPrompts = filteredPrompts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleCopyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      // Clipboard blocked
    }
  }

  const activeBasePrompt = activePrompt
    ? modalLang === 'id'
      ? activePrompt.promptId
      : activePrompt.promptEn
    : '';

  const activePlaceholders = useMemo(
    () => extractPlaceholders(activeBasePrompt),
    [activeBasePrompt]
  );

  const composedModalPrompt = useMemo(() => {
    if (!activeBasePrompt) return '';
    let result = activeBasePrompt;
    for (const token of activePlaceholders) {
      const val = placeholderValues[token]?.trim();
      if (val) {
        result = result
          .replaceAll(`{${token}}`, val)
          .replaceAll(`[${token}]`, val);
      }
    }
    if (customInput.trim()) {
      result = `${result}\n\n${
        modalLang === 'id' ? 'Konteks / permintaan saya:' : 'My request / context:'
      } ${customInput.trim()}`;
    }
    return result;
  }, [activeBasePrompt, activePlaceholders, placeholderValues, customInput, modalLang]);

  async function handleCopyModalPrompt() {
    if (!composedModalPrompt) return;
    try {
      await navigator.clipboard.writeText(composedModalPrompt);
      setModalCopied(true);
      setTimeout(() => setModalCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="grid gap-5">
      {/* Maroon & Gold Hero Banner */}
      <section
        aria-labelledby="prompt-hero-title"
        className="relative overflow-hidden rounded-[18px] border border-[#6e1b22] bg-[#570d14] px-6 py-5 text-white shadow-sm sm:px-8 sm:py-6"
        style={{
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(214, 132, 46, 0.36) 0%, rgba(114, 22, 29, 0.28) 44%, rgba(68, 8, 14, 0.96) 85%)',
        }}
      >
        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#e5bc5b] uppercase">
              {activeMode === 'prompts'
                ? 'Kurasi Role-Prompt Siap Pakai'
                : 'Kurasi Hook, Headline & Script Konten'}
            </p>

            {/* Segmented Mode Switcher: Prompt AI vs Bank Hook & Script */}
            <div
              role="tablist"
              aria-label="Pilih mode pustaka"
              className="inline-flex items-center rounded-full border border-[#e5bc5b]/35 bg-[#38070c]/85 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'prompts'}
                onClick={() => setActiveMode('prompts')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'prompts'
                    ? 'bg-[#e5bc5b] text-[#2d0a10]'
                    : 'text-[#f2e5d8]/85 hover:text-white'
                }`}
              >
                <span>Prompt AI</span>
                <span className="font-mono-code text-[11px] tabular-nums opacity-80">
                  {CURATED_PROMPTS.length}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'hooks'}
                onClick={() => setActiveMode('hooks')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'hooks'
                    ? 'bg-[#e5bc5b] text-[#2d0a10]'
                    : 'text-[#f2e5d8]/85 hover:text-white'
                }`}
              >
                <span>Bank Hook &amp; Script</span>
                <span className="font-mono-code text-[11px] tabular-nums opacity-80">
                  {CURATED_HOOKS.length}
                </span>
              </button>
            </div>
          </div>

          <h1
            id="prompt-hero-title"
            className="font-display-serif mt-2 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]"
          >
            {activeMode === 'prompts' ? (
              <>
                Pustaka Prompt <span className="text-[#e5bc5b]">UMKM &amp; Kreator.</span>
              </>
            ) : (
              <>
                Bank Hook &amp; Script <span className="text-[#e5bc5b]">Konten &amp; Iklan.</span>
              </>
            )}
          </h1>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#f2e5d8]/90 sm:text-[13px]">
            {activeMode === 'prompts' ? (
              <>
                <span className="font-bold text-white tabular-nums">
                  {CURATED_PROMPTS.length}
                </span>{' '}
                prompt pilihan yang sudah dibersihkan, dilokalisasi ke konteks Indonesia, dan siap disalin dalam Bahasa Indonesia maupun Inggris untuk ChatGPT, Gemini, atau Claude.
              </>
            ) : (
              <>
                <span className="font-bold text-white tabular-nums">
                  {CURATED_HOOKS.length}
                </span>{' '}
                template hook pembuka, mini-script 30 detik, dan arahan visual dalam 8 formula copywriting terkurasi—aman iklan dan tinggal isi profil bisnismu sekali untuk semua kartu.
              </>
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-9">
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  {activeMode === 'prompts' ? CURATED_PROMPTS.length : CURATED_HOOKS.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#f2e5d8]/80">
                  {activeMode === 'prompts' ? 'Prompt Pilihan' : 'Template Hook & Script'}
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  {activeMode === 'prompts' ? PROMPT_CATEGORIES.length - 1 : 8}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#f2e5d8]/80">
                  {activeMode === 'prompts' ? 'Bidang Produktif' : 'Formula Copywriting'}
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  {activeMode === 'prompts' ? favoriteIds.size : hookFavoritesCount}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#f2e5d8]/80">
                  Favoritmu
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#e5bc5b] px-4 text-xs font-extrabold text-[#2d0a10] shadow-xs transition-colors duration-150 hover:bg-[#d8ab43] whitespace-nowrap shrink-0"
              >
                {activeMode === 'prompts' ? 'Jelajahi prompt' : 'Jelajahi hook'}
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <a
                href={
                  activeMode === 'prompts'
                    ? '/assets/aistudio/Pustaka_Prompt_UMKM_Lengkap_id.csv'
                    : '/assets/aistudio/Bank_Hook_Script_UMKM_id.csv'
                }
                download={
                  activeMode === 'prompts'
                    ? 'Pustaka_Prompt_UMKM_Lengkap_id.csv'
                    : 'Bank_Hook_Script_UMKM_id.csv'
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e5bc5b]/45 bg-white/10 px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-[#e5bc5b]" />
                Unduh CSV
              </a>
            </div>
          </div>
        </div>
      </section>

      {activeMode === 'hooks' ? (
        <HookBankSection
          query={query}
          onQueryChange={onQueryChange}
          favoritesCount={hookFavoritesCount}
          onFavoritesCountChange={setHookFavoritesCount}
          listRef={listRef}
        />
      ) : (
        <>
      {/* Filter & Controls Toolbar */}
      <section ref={listRef} aria-labelledby="prompt-list-heading" className="scroll-mt-16 grid gap-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <h2
              id="prompt-list-heading"
              className="font-display-serif text-2xl font-bold tracking-tight text-[#2d0a10] dark:text-[#f5ece2] sm:text-[26px]"
            >
              {favoritesOnly
                ? 'Prompt Favoritmu'
                : selectedCategory === 'Semua'
                  ? 'Semua Koleksi Prompt'
                  : selectedCategory}
            </h2>
            <p className="mt-1 text-xs text-[#6e5357] dark:text-[#cbb7ba] sm:text-[13px]">
              Menampilkan{' '}
              <span className="font-bold text-[#2d0a10] tabular-nums dark:text-[#f5ece2]">
                {filteredPrompts.length}
              </span>{' '}
              dari {CURATED_PROMPTS.length} prompt terkurasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex h-10 min-w-[220px] flex-1 items-center rounded-full border border-[#e6dbc8] bg-white px-3.5 sm:flex-initial dark:border-[#3b2328] dark:bg-[#1b1114]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#6e5357] dark:text-[#cbb7ba]" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Cari peran atau topik prompt..."
                aria-label="Cari peran atau topik prompt"
                className="w-full min-w-0 bg-transparent pl-2 text-xs text-[#2d0a10] placeholder:text-[#6e5357]/70 focus:outline-none dark:text-[#f5ece2] dark:placeholder:text-[#cbb7ba]/60 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Hapus pencarian prompt"
                  className="text-[#6e5357] hover:text-[#2d0a10] dark:text-[#cbb7ba] dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Segmented Language Switcher */}
            <div
              role="group"
              aria-label="Pilih bahasa prompt"
              className="flex h-10 items-center rounded-full border border-[#e6dbc8] bg-white p-1 dark:border-[#3b2328] dark:bg-[#1b1114]"
            >
              <button
                type="button"
                aria-pressed={lang === 'id'}
                onClick={() => setLang('id')}
                className={`h-8 rounded-full px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'id'
                    ? 'bg-[#570d14] text-[#e5bc5b]'
                    : 'text-[#6e5357] hover:text-[#2d0a10] dark:text-[#cbb7ba] dark:hover:text-[#f5ece2]'
                }`}
              >
                Indonesia
              </button>
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={`h-8 rounded-full px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-[#570d14] text-[#e5bc5b]'
                    : 'text-[#6e5357] hover:text-[#2d0a10] dark:text-[#cbb7ba] dark:hover:text-[#f5ece2]'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                favoritesOnly
                  ? 'border-[#570d14] bg-[#570d14] text-[#e5bc5b] dark:border-[#e5bc5b]/40'
                  : 'border-[#e6dbc8] bg-white text-[#2d0a10] hover:border-[#d4be96] hover:bg-[#fbf3dc] dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  favoritesOnly ? 'fill-current' : 'text-[#570d14] dark:text-[#e5bc5b]'
                }`}
              />
              Favorit
              {favoriteIds.size > 0 && (
                <span className="font-mono-code text-[11px] tabular-nums opacity-85">
                  ({favoriteIds.size})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Category Interactive Tabs */}
        <div
          role="tablist"
          aria-label="Filter kategori prompt"
          className="flex flex-wrap items-center gap-2"
        >
          {PROMPT_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = categoryCounts.get(cat) ?? 0;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'border-[#570d14] bg-[#570d14] text-[#e5bc5b] dark:border-[#e5bc5b]/50'
                    : 'border-[#e6dbc8] bg-white text-[#2d0a10] hover:border-[#d4be96] hover:bg-[#fbf3dc] dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322] dark:hover:bg-[#261b12]'
                }`}
              >
                <span>{cat}</span>
                <span className="font-mono-code text-[11px] tabular-nums opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Prompts Grid */}
        {paginatedPrompts.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {paginatedPrompts.map((item) => {
              const isFav = favoriteIds.has(item.id);
              const isCopied = copiedId === item.id;
              const displayTitle = lang === 'id' ? item.titleId : item.titleEn;
              const displayPrompt = lang === 'id' ? item.promptId : item.promptEn;

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[#e6dbc8] bg-white p-5 transition-colors duration-150 hover:border-[#d4be96] dark:border-[#3b2328] dark:bg-[#1b1114] dark:hover:border-[#5b4322]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#9a7414] dark:text-[#e5bc5b]">
                        <span>{item.category}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#cbb7ba]">
                          ·
                        </span>
                        <span className="font-mono-code tabular-nums text-[#6e5357] dark:text-[#cbb7ba]">
                          #{item.sourceRow}
                        </span>
                      </p>
                      <h3 className="font-display-serif mt-1 text-[17px] font-bold leading-snug text-[#2d0a10] dark:text-[#f5ece2]">
                        <button
                          type="button"
                          onClick={() => setActivePrompt(item)}
                          className="text-left transition-colors hover:text-[#570d14] dark:hover:text-[#e5bc5b]"
                        >
                          {displayTitle}
                        </button>
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      aria-pressed={isFav}
                      aria-label={
                        isFav
                          ? `Hapus ${displayTitle} dari favorit`
                          : `Simpan ${displayTitle} ke favorit`
                      }
                      className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${
                        isFav
                          ? 'border-[#570d14] bg-[#570d14] text-[#e5bc5b]'
                          : 'border-[#e6dbc8] bg-[#fbf7ec] text-[#6e5357] hover:text-[#570d14] dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#cbb7ba] dark:hover:text-[#e5bc5b]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
                    {item.summaryId}
                  </p>

                  <div className="mt-3.5 rounded-xl bg-[#fbf7ec] p-3.5 text-xs leading-relaxed text-[#4d2c31] dark:bg-[#231519] dark:text-[#dfd1c6]">
                    <p className="line-clamp-3">{displayPrompt}</p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setActivePrompt(item)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6dbc8] bg-white px-3.5 text-xs font-bold text-[#2d0a10] transition-colors hover:border-[#d4be96] hover:bg-[#fbf3dc] whitespace-nowrap shrink-0 dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322] dark:hover:bg-[#261b12]"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#9a7414] dark:text-[#e5bc5b]" />
                      Sesuaikan
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyText(item.id, displayPrompt)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#570d14] px-4 text-xs font-bold text-[#e5bc5b] transition-colors hover:bg-[#42080e] whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {isCopied ? 'Tersalin' : 'Salin Prompt'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid justify-items-center gap-2.5 rounded-2xl border border-[#e6dbc8] bg-white px-6 py-12 text-center dark:border-[#3b2328] dark:bg-[#1b1114]">
            <SearchX className="h-7 w-7 text-[#570d14] dark:text-[#e5bc5b]" />
            <h3 className="font-display-serif text-lg font-bold text-[#2d0a10] dark:text-[#f5ece2]">
              {favoritesOnly
                ? 'Belum ada prompt favorit'
                : 'Prompt tidak ditemukan'}
            </h3>
            <p className="max-w-sm text-xs leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
              {favoritesOnly
                ? 'Klik tombol hati pada kartu prompt untuk menyimpannya di daftar favorit.'
                : 'Coba kata kunci lain atau tampilkan semua kategori prompt.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setFavoritesOnly(false);
                setSelectedCategory('Semua');
                onQueryChange('');
              }}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-full border border-[#e5ced2] bg-white px-5 text-xs font-bold text-[#570d14] hover:bg-[#fbf3dc] dark:border-[#4b272e] dark:bg-[#231519] dark:text-[#e5bc5b]"
            >
              Reset filter
            </button>
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman pustaka prompt"
            className="mt-2 flex flex-wrap items-center justify-center gap-1.5"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              aria-label="Halaman sebelumnya"
              className="inline-grid h-10 w-10 place-items-center rounded-full border border-[#e6dbc8] bg-white text-[#2d0a10] transition-colors hover:border-[#d4be96] disabled:opacity-40 dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {getPageNumbers(safePage, totalPages).map((num, idx) =>
              num === 'ellipsis' ? (
                <span
                  key={`pe-${idx}`}
                  className="px-2 text-xs font-semibold text-[#6e5357] dark:text-[#cbb7ba]"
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
                    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`inline-grid h-10 min-w-[40px] place-items-center rounded-full border px-2 text-xs font-bold tabular-nums transition-colors ${
                    num === safePage
                      ? 'border-[#570d14] bg-[#570d14] text-[#e5bc5b] dark:border-[#e5bc5b]/40'
                      : 'border-[#e6dbc8] bg-white text-[#2d0a10] hover:border-[#d4be96] dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322]'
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
                listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              aria-label="Halaman berikutnya"
              className="inline-grid h-10 w-10 place-items-center rounded-full border border-[#e6dbc8] bg-white text-[#2d0a10] transition-colors hover:border-[#d4be96] disabled:opacity-40 dark:border-[#3b2328] dark:bg-[#1b1114] dark:text-[#f5ece2] dark:hover:border-[#5b4322]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </section>
        </>
      )}

      {/* Cross-link to AI Tools Directory */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e3cc98] bg-[#fbf3dc] p-5 sm:flex-row sm:items-center dark:border-[#5b4322] dark:bg-[#261b12]">
        <div>
          <h3 className="font-display-serif text-base font-bold text-[#2d0a10] dark:text-[#f5ece2]">
            Butuh alat AI untuk menjalankan prompt ini?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
            Jelajahi ribuan pilihan AI gratis di Direktori AI yang siap dipadukan dengan pustaka prompt ini.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateProducts}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#570d14] px-5 text-xs font-extrabold text-[#e5bc5b] transition-colors duration-150 hover:bg-[#42080e] whitespace-nowrap shrink-0"
        >
          Buka Direktori AI
        </button>
      </section>

      {/* Customize & Copy Modal */}
      {activePrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePrompt(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f060a]/65 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e6dbc8] bg-white p-6 shadow-xl dark:border-[#3b2328] dark:bg-[#1b1114]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#9a7414] dark:text-[#e5bc5b]">
                  {activePrompt.category} · #{activePrompt.sourceRow}
                </p>
                <h3
                  id="prompt-modal-title"
                  className="font-display-serif mt-1 text-xl font-bold text-[#2d0a10] dark:text-[#f5ece2]"
                >
                  {modalLang === 'id' ? activePrompt.titleId : activePrompt.titleEn}
                </h3>
                <p className="mt-1 text-xs text-[#6e5357] dark:text-[#cbb7ba]">
                  {activePrompt.summaryId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePrompt(null)}
                aria-label="Tutup jendela prompt"
                className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e6dbc8] text-[#6e5357] hover:text-[#2d0a10] dark:border-[#3b2328] dark:text-[#cbb7ba] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-b border-[#e6dbc8] pb-3 dark:border-[#3b2328]">
              <span className="text-xs font-bold text-[#2d0a10] dark:text-[#f5ece2]">
                Bahasa Prompt
              </span>
              <div className="flex items-center rounded-full border border-[#e6dbc8] bg-[#fbf7ec] p-0.5 dark:border-[#3b2328] dark:bg-[#231519]">
                <button
                  type="button"
                  onClick={() => setModalLang('id')}
                  className={`h-8 rounded-full px-3 text-xs font-bold transition-colors ${
                    modalLang === 'id'
                      ? 'bg-[#570d14] text-[#e5bc5b]'
                      : 'text-[#6e5357] dark:text-[#cbb7ba]'
                  }`}
                >
                  Indonesia
                </button>
                <button
                  type="button"
                  onClick={() => setModalLang('en')}
                  className={`h-8 rounded-full px-3 text-xs font-bold transition-colors ${
                    modalLang === 'en'
                      ? 'bg-[#570d14] text-[#e5bc5b]'
                      : 'text-[#6e5357] dark:text-[#cbb7ba]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {activePlaceholders.length > 0 && (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {activePlaceholders.map((token) => (
                  <label key={token} className="grid gap-1">
                    <span className="text-[11px] font-bold text-[#6e5357] dark:text-[#cbb7ba]">
                      Isi variabel: {token}
                    </span>
                    <input
                      type="text"
                      value={placeholderValues[token] ?? ''}
                      onChange={(e) =>
                        setPlaceholderValues((prev) => ({
                          ...prev,
                          [token]: e.target.value,
                        }))
                      }
                      placeholder={`Masukkan ${token}...`}
                      className="h-10 rounded-xl border border-[#e6dbc8] bg-[#fbf7ec] px-3 text-xs text-[#2d0a10] focus:border-[#570d14] focus:outline-none dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:focus:border-[#e5bc5b]"
                    />
                  </label>
                ))}
              </div>
            )}

            <label className="mt-4 grid gap-1.5">
              <span className="text-[11px] font-bold text-[#6e5357] dark:text-[#cbb7ba]">
                Tambahkan konteks atau permintaan spesifik kamu (opsional)
              </span>
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Contoh: Buatkan untuk usaha kopi susu kekinian di Bandung..."
                className="h-10 rounded-xl border border-[#e6dbc8] bg-[#fbf7ec] px-3 text-xs text-[#2d0a10] focus:border-[#570d14] focus:outline-none dark:border-[#3b2328] dark:bg-[#231519] dark:text-[#f5ece2] dark:focus:border-[#e5bc5b]"
              />
            </label>

            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-bold text-[#6e5357] dark:text-[#cbb7ba]">
                Pratinjau Prompt Siap Pakai
              </p>
              <div className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#fbf7ec] p-4 text-xs leading-relaxed text-[#2d0a10] dark:bg-[#231519] dark:text-[#f5ece2]">
                {composedModalPrompt}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActivePrompt(null)}
                className="inline-flex h-10 items-center rounded-full border border-[#e6dbc8] px-4 text-xs font-bold text-[#6e5357] hover:text-[#2d0a10] dark:border-[#3b2328] dark:text-[#cbb7ba] dark:hover:text-white"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleCopyModalPrompt}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#570d14] px-5 text-xs font-extrabold text-[#e5bc5b] transition-colors hover:bg-[#42080e]"
              >
                {modalCopied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {modalCopied ? 'Prompt Tersalin!' : 'Salin Prompt Lengkap'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
