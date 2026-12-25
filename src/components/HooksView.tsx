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
      {/* Solid Cyclops Blue Hero Banner */}
      <section
        aria-labelledby="hook-hero-title"
        className="relative overflow-hidden rounded-[18px] border border-[#16448c] bg-[#0b2e66] px-4 py-4 text-white shadow-sm sm:px-8 sm:py-6"
      >
        <div className="relative z-10 max-w-4xl">
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#facc15] uppercase">
            Kurasi Hook, Headline &amp; Script Konten
          </p>

          <h1
            id="hook-hero-title"
            className="font-display-serif mt-2 text-2xl font-bold leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[36px]"
          >
            Bank Hook &amp; Script <span className="text-[#facc15]">Konten &amp; Iklan.</span>
          </h1>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#e2ecfa]/90 sm:text-[13px]">
            <span className="font-bold text-white tabular-nums">
              {CURATED_HOOKS.length}
            </span>{' '}
            template hook pembuka, mini-script 30 detik, dan arahan visual dalam 8 formula copywriting terkurasi—aman iklan dan tinggal isi data bisnismu sekali untuk semua kartu.
          </p>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-9">
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {CURATED_HOOKS.length}
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Template Hook &amp; Script
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  8
                </p>
                <p className="mt-1 text-[10.5px] font-medium text-[#e2ecfa]/80">
                  Formula Copywriting
                </p>
              </div>
              <div>
                <p className="font-display-serif text-xl font-bold leading-none text-[#facc15] tabular-nums sm:text-[24px]">
                  {hookFavoritesCount}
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
                  listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#facc15] px-4 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap shrink-0"
              >
                Jelajahi hook
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <a
                href="/assets/aistudio/Bank_Hook_Script_UMKM_id.csv"
                download="Bank_Hook_Script_UMKM_id.csv"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#facc15]/45 bg-white/10 px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-[#facc15]" />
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
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#f4d35e] bg-[#fef9c3] p-5 sm:flex-row sm:items-center dark:border-[#6e5508] dark:bg-[#17253e]">
        <div>
          <h3 className="font-display-serif text-base font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
            Mau kembangkan hook ini jadi naskah panjang pakai AI?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            Padukan dengan 427 prompt siap salin di Pustaka Prompt AI untuk membuat variasi skrip, caption, hingga strategi kampanye iklan.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigatePrompts}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#c8102e] px-5 text-xs font-extrabold text-[#facc15] transition-colors duration-150 hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
        >
          <MessageSquareQuote className="h-4 w-4" />
          Buka Pustaka Prompt AI
        </button>
      </section>
    </div>
  );
}
