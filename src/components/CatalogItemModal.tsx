import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Crown, ExternalLink, FileText, Lock, X } from 'lucide-react';
import type { CatalogResourceItem } from '../data/catalog';
import {
  UPGRADE_FULL_ACCESS_URL,
  canAccessProductSection,
} from '../utils/access';
import { getSafeHref } from '../utils/url';
import type { MemberUser } from './AuthModal';

interface CatalogItemModalProps {
  item: CatalogResourceItem | null;
  member: MemberUser | null;
  hasFullAccess?: boolean;
  onClose: () => void;
  onRequireLogin: () => void;
}

export function CatalogItemModal({
  item,
  member,
  hasFullAccess = false,
  onClose,
  onRequireLogin,
}: CatalogItemModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
    setCopied(false);
    setImgError(false);
  }, [item]);

  if (!item) return null;

  async function handleCopyUrl() {
    if (!item?.url) return;
    const absoluteUrl = item.url.startsWith('/')
      ? `${window.location.origin}${item.url}`
      : item.url;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="catalog-item-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(600px,calc(100%-32px))] max-h-[88dvh] rounded-2xl border border-[#cfe0f5] bg-white p-0 text-[#0b1f3f] shadow-2xl backdrop:bg-[#05142d]/60 backdrop:backdrop-blur-xs dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
    >
      <div className="flex max-h-[88dvh] flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#cfe0f5] px-6 py-5 dark:border-[#21447a]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#445978] dark:text-[#a3bad8]">
              <span className="font-mono-code font-bold text-[#8a6100] dark:text-[#facc15]">
                {item.sectionCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.sectionName}</span>
              <span aria-hidden="true">·</span>
              <span>{item.subName}</span>
            </div>
            <h2
              id="catalog-item-title"
              className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-2xl dark:text-[#edf3fc]"
            >
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail item"
            className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[#445978] transition-colors duration-150 hover:bg-[#fde7eb] hover:text-[#c8102e] dark:text-[#a3bad8] dark:hover:bg-[#17315e] dark:hover:text-[#facc15]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid gap-4 overflow-y-auto px-6 py-5">
          {item.image && !imgError ? (
            <div className="overflow-hidden rounded-xl border border-[#cfe0f5] bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54]">
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-video w-full object-cover"
              />
            </div>
          ) : (
            <div
              className="flex aspect-[2.6/1] flex-col justify-between rounded-xl p-5 text-white"
              style={{ backgroundColor: item.sectionColor }}
            >
              <span className="font-mono-code text-xs font-semibold text-[#f5df9c]">
                {item.sectionCode} · {item.subName}
              </span>
              <p className="text-lg font-extrabold leading-snug text-white">
                {item.title}
              </p>
            </div>
          )}

          <p className="text-sm leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
            {item.description}
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#cfe0f5] bg-[#fdfbf7] px-6 py-4 dark:border-[#21447a] dark:bg-[#0b1c38]">
          {canAccessProductSection(item.sectionId, member, hasFullAccess) ? (
            <>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#0b1f3f] transition-colors duration-150 hover:border-[#e6c656] hover:text-[#c8102e] whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#facc15]/45 dark:hover:text-[#facc15]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#246047] dark:text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? 'Tautan tersalin' : 'Salin tautan'}
              </button>

              <a
                href={getSafeHref(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#a80d26] whitespace-nowrap shrink-0"
              >
                {item.isPdf ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <ExternalLink className="h-4 w-4" />
                )}
                {item.isPdf ? 'Buka PDF' : 'Buka tautan'}
              </a>
            </>
          ) : member ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#445978] dark:text-[#a3bad8]">
                Kategori{' '}
                <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">
                  {item.sectionName}
                </strong>{' '}
                khusus Member Full Akses.
              </span>
              <a
                href={UPGRADE_FULL_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-[#facc15] shadow-xs transition-colors duration-150 hover:bg-[#a80d26] whitespace-nowrap shrink-0"
              >
                <Crown className="h-4 w-4" />
                Upgrade Full Akses
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#445978] dark:text-[#a3bad8]">
                Masuk sebagai anggota untuk membuka atau menyalin tautan sumber.
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequireLogin();
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#a80d26] whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4" />
                Masuk anggota
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
