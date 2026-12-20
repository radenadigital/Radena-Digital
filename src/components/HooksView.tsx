import { useRef, useState } from 'react';
import { ArrowDown, Download, MessageSquareQuote } from 'lucide-react';
import { CURATED_HOOKS, HookBankSection } from './HookBankSection';

interface HooksViewProps {
  query: string;
  onQueryChange: (next: string) => void;
  onNavigatePrompts: () => void;
}

export function HooksView({
  query,
  onQueryChange,
  onNavigatePrompts,
}: HooksViewProps) {
  const [hookFavoritesCount, setHookFavoritesCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('rb_hook_favorites');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });

  const listRef = useRef<HTMLElement>(null);

  return (
    <div className="grid gap-5">
      {/* Maroon & Gold Hero Banner */}
      <section
        aria-labelledby="hook-hero-title"
        className="relative overflow-hidden rounded-[18px] border border-[#6e1b22] bg-[#570d14] px-6 py-5 text-white shadow-sm sm:px-8 sm:py-6"
        style={{
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(214, 132, 46, 0.36) 0%, rgba(114, 22, 29, 0.28) 44%, rgba(68, 8, 14, 0.96) 85%)',
        }}
      >
        <div className="relative z-10 max-w-4xl">
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#e5bc5b] uppercase">
            Kurasi Hook, Headline &amp; Script Konten
          </p>

          <h1
            id="hook-hero-title"
            className="font-display-serif mt-2 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]"
          >
            Bank Hook &amp; Script <span className="text-[#e5bc5b]">Konten &amp; Iklan.</span>
          </h1>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#f2e5d8]/90 sm:text-[13px]">
            <span className="font-bold text-white tabular-nums">
              {CURATED_HOOKS.length}
            </span>{' '}
            template hook pembuka, mini-script 30 detik, dan arahan visual dalam 8 formula copywriting terkurasi—aman iklan dan tinggal isi data bisnismu sekali untuk semua kartu.
          </p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-9">
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  {CURATED_HOOKS.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#f2e5d8]/80">
                  Template Hook &amp; Script
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  8
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#f2e5d8]/80">
                  Formula Copywriting
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#e5bc5b] tabular-nums sm:text-[24px]">
                  {hookFavoritesCount}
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
                Jelajahi hook
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <a
                href="/assets/aistudio/Bank_Hook_Script_UMKM_id.csv"
                download="Bank_Hook_Script_UMKM_id.csv"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e5bc5b]/45 bg-white/10 px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-[#e5bc5b]" />
                Unduh CSV
              </a>
            </div>
          </div>
        </div>
      </section>

      <HookBankSection
        query={query}
        onQueryChange={onQueryChange}
        favoritesCount={hookFavoritesCount}
        onFavoritesCountChange={setHookFavoritesCount}
        listRef={listRef}
      />

      {/* Cross-link to Pustaka Prompt AI */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e3cc98] bg-[#fbf3dc] p-5 sm:flex-row sm:items-center dark:border-[#5b4322] dark:bg-[#261b12]">
        <div>
          <h3 className="font-display-serif text-base font-bold text-[#2d0a10] dark:text-[#f5ece2]">
            Mau kembangkan hook ini jadi naskah panjang pakai AI?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#6e5357] dark:text-[#cbb7ba]">
            Padukan dengan 359 prompt siap salin di Pustaka Prompt AI untuk membuat variasi skrip, caption, hingga strategi kampanye iklan.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigatePrompts}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#570d14] px-5 text-xs font-extrabold text-[#e5bc5b] transition-colors duration-150 hover:bg-[#42080e] whitespace-nowrap shrink-0"
        >
          <MessageSquareQuote className="h-4 w-4" />
          Buka Pustaka Prompt AI
        </button>
      </section>
    </div>
  );
}
