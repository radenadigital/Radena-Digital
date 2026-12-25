import { useEffect, useRef, useState } from 'react';
import { Coffee, Download, Lightbulb, X } from 'lucide-react';
import { downloadImageSafely } from '../utils/downloadImage';

interface TraktirKopiModalProps {
  open: boolean;
  onClose: () => void;
}

export function TraktirKopiModal({ open, onClose }: TraktirKopiModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const qrisImgRef = useRef<HTMLImageElement>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  async function handleDownloadQris() {
    setDownloading(true);
    try {
      await downloadImageSafely({
        src: '/assets/qris-radena-digital.png',
        fileName: 'QRIS-Radena-Digital-Agency.png',
        imgEl: qrisImgRef.current,
        mimeType: 'image/png',
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="traktir-kopi-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[min(410px,calc(100%-24px))] max-h-[92dvh] overflow-y-auto rounded-3xl border-2 border-[#facc15] bg-white p-0 text-[#0b1f3f] shadow-2xl backdrop:bg-[#05142d]/70 backdrop:backdrop-blur-xs dark:bg-[#0e2244] dark:text-[#edf3fc]"
    >
      <div className="relative px-5 pt-5 pb-5 text-center sm:px-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pop up Traktir Kopi"
          className="absolute top-3.5 right-3.5 inline-grid h-8 w-8 place-items-center rounded-full bg-[#f8f3eb] text-[#445978] transition-colors duration-150 hover:bg-[#f2dde1] hover:text-[#c8102e] dark:bg-[#17315e] dark:text-[#a3bad8] dark:hover:bg-[#3a1d24] dark:hover:text-[#facc15]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Quiet Top Label */}
        <div className="mx-auto inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wider text-[#8a6100] uppercase dark:text-[#facc15]">
          <Coffee className="h-3.5 w-3.5 shrink-0" />
          <span>Traktir Kopi · Seikhlasnya</span>
        </div>

        <h2
          id="traktir-kopi-title"
          className="mt-1.5 text-[17px] font-extrabold tracking-tight text-[#0b1f3f] sm:text-lg dark:text-[#edf3fc]"
        >
          Dukung Portal Ini Berkembang
        </h2>

        <p className="mx-auto mt-1.5 max-w-[330px] text-[11px] leading-relaxed text-[#445978] sm:text-[11.5px] dark:text-[#a3bad8]">
          Jika portal ini bermanfaat, dukungan seikhlasnya tanpa paksaan sangat berarti untuk pengembangan produk ini agar lebih baik lagi.
        </p>

        {/* QRIS Card (keep white background so QR code scans cleanly in dark mode) */}
        <div className="mx-auto mt-3.5 w-[188px] shrink-0 rounded-2xl border-2 border-[#facc15] bg-white p-1 shadow-sm sm:w-[200px]">
          <img
            ref={qrisImgRef}
            src="/assets/qris-radena-digital.png"
            alt="QRIS Radena Digital Agency NMID ID1025461466662"
            referrerPolicy="no-referrer"
            className="block h-auto w-full rounded-xl"
          />
        </div>

        <div className="mt-2.5">
          <p className="text-[11px] font-extrabold tracking-wide text-[#a80d26] uppercase dark:text-[#facc15]">
            RADENA DIGITAL AGENCY
          </p>
          <p className="font-mono-code mt-0.5 text-[10.5px] font-medium text-[#445978] tabular-nums dark:text-[#a3bad8]">
            NMID: ID1025461466662
          </p>
        </div>

        {/* Gentle Voluntary Note */}
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#ead8aa] bg-[#eef4fc] px-3 py-2 text-left dark:border-[#6e5508] dark:bg-[#17253e]">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ca8a04] dark:text-[#facc15]" />
          <p className="text-[10.5px] leading-snug text-[#5e2a31] dark:text-[#c9d9ee]">
            Bersifat sukarela &amp; tidak memaksa. Setiap dukungan dipakai untuk pembaruan fitur dan kualitas produk portal ini.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadQris}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#f4b41a] px-3.5 text-[11.5px] font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#e1a20e] disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            {downloading ? 'Menyimpan...' : 'Simpan QRIS'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#5c101a] px-3.5 text-[11.5px] font-extrabold text-white shadow-xs transition-colors duration-150 hover:bg-[#420911] whitespace-nowrap"
          >
            Nanti saja
          </button>
        </div>

        <p className="mt-2.5 text-[10px] leading-snug text-[#5a7191] dark:text-[#6f86a6]">
          Scan dengan GoPay, OVO, DANA, ShopeePay, LinkAja, atau Mobile Banking.
        </p>
      </div>
    </dialog>
  );
}
