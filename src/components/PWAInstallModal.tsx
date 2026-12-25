import { useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface PWAInstallModalProps {
  open: boolean;
  onClose: () => void;
  isInstallable: boolean;
  onInstall: () => Promise<boolean>;
  isIOS: boolean;
}

export function PWAInstallModal({
  open,
  onClose,
  isInstallable,
  onInstall,
  isIOS,
}: PWAInstallModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleNativeInstall = async () => {
    const accepted = await onInstall();
    if (accepted) {
      onClose();
    }
  };

  const androidHighlight = !isIOS;
  const iosHighlight = isIOS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div
        className="w-full max-w-[440px] max-h-[90dvh] overflow-y-auto rounded-t-[24px] border border-[#e6dfd1] bg-white px-5 pb-6 pt-5 text-zinc-900 shadow-2xl sm:rounded-[22px] sm:px-6 sm:pb-6 sm:pt-6 dark:border-white/10 dark:bg-[#0e2244] dark:text-[#eef4fc]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="pwa-install-title"
              className="text-[19px] font-bold leading-snug tracking-tight text-zinc-900 dark:text-[#eef4fc]"
            >
              Pasang Mesin Aset Digital di Layar Utama HP
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-600 dark:text-[#d5cab9]">
              Akses cepat seperti aplikasi Android tanpa perlu unduh file APK.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan instalasi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:text-[#c7b9a4] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          {isInstallable && (
            <button
              type="button"
              onClick={handleNativeInstall}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#c8102e] px-4 py-3 text-[14px] font-semibold text-[#f3f7fd] shadow-sm transition hover:bg-[#57101a] dark:bg-[#d91b24] dark:hover:bg-[#e11d2a]"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Instal Aplikasi Sekarang</span>
            </button>
          )}

          <div
            className={`rounded-[16px] border px-4 py-4 ${
              androidHighlight
                ? 'border-[#c8102e]/45 bg-[#c8102e]/[0.05] dark:border-[#facc15]/45 dark:bg-[#facc15]/[0.07]'
                : 'border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]'
            }`}
          >
            <h3
              className={`text-[14.5px] font-semibold ${
                androidHighlight
                  ? 'text-[#c8102e] dark:text-[#facc15]'
                  : 'text-zinc-800 dark:text-[#f3ebdc]'
              }`}
            >
              Android (Google Chrome)
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-[13.5px] leading-relaxed text-zinc-700 dark:text-[#e1d7c6]">
              <li>1. Tekan tombol menu titik tiga (⋮) di kanan atas Chrome.</li>
              <li>
                2. Pilih <strong className="font-semibold text-zinc-900 dark:text-white">Tambahkan ke layar utama</strong> atau{' '}
                <strong className="font-semibold text-zinc-900 dark:text-white">Instal aplikasi</strong>.
              </li>
              <li>3. Ikon Mesin Aset Digital langsung muncul di menu aplikasi HP Anda.</li>
            </ol>
          </div>

          <div
            className={`rounded-[16px] border px-4 py-4 ${
              iosHighlight
                ? 'border-[#c8102e]/45 bg-[#c8102e]/[0.05] dark:border-[#facc15]/45 dark:bg-[#facc15]/[0.07]'
                : 'border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04]'
            }`}
          >
            <h3
              className={`text-[14.5px] font-semibold ${
                iosHighlight
                  ? 'text-[#c8102e] dark:text-[#facc15]'
                  : 'text-zinc-800 dark:text-[#f3ebdc]'
              }`}
            >
              iPhone / iPad (Safari)
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-[13.5px] leading-relaxed text-zinc-700 dark:text-[#e1d7c6]">
              <li>
                1. Ketuk tombol <strong className="font-semibold text-zinc-900 dark:text-white">Bagikan (Share)</strong> di bar bawah Safari.
              </li>
              <li>
                2. Pilih <strong className="font-semibold text-zinc-900 dark:text-white">Tambahkan ke Layar Utama</strong>.
              </li>
              <li>
                3. Ketuk <strong className="font-semibold text-zinc-900 dark:text-white">Tambah</strong> untuk menyelesaikan.
              </li>
            </ol>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-[14px] bg-[#facc15] px-4 py-3 text-[15px] font-bold text-[#0b1f3f] transition hover:bg-[#eab308] active:scale-[0.99]"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
