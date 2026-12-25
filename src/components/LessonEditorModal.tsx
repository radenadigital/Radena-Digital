import React, { useEffect, useRef, useState } from 'react';
import { BookPlus, Pencil, Trash2, X } from 'lucide-react';
import type { LessonItem } from '../data/catalog';
import type { LessonDraftInput } from '../utils/firebaseContent';

interface LessonEditorModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  courseTitle: string;
  initialLesson: LessonItem | null;
  moduleSuggestions: string[];
  busy: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (draft: LessonDraftInput) => Promise<void>;
}

export function LessonEditorModal({
  open,
  mode,
  courseTitle,
  initialLesson,
  moduleSuggestions,
  busy,
  error,
  onClose,
  onSubmit,
}: LessonEditorModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState(8);
  const [moduleName, setModuleName] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [paragraph1, setParagraph1] = useState('');
  const [paragraph2, setParagraph2] = useState('');
  const [exercise, setExercise] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (mode === 'edit' && initialLesson) {
        setTitle(initialLesson.title);
        setMinutes(initialLesson.minutes);
        setModuleName(initialLesson.module ?? '');
        setYoutubeUrl(initialLesson.youtubeUrl ?? '');
        setParagraph1(initialLesson.paragraphs[0] ?? '');
        setParagraph2(initialLesson.paragraphs[1] ?? '');
        setExercise(initialLesson.exercise ?? '');
      } else {
        setTitle('');
        setMinutes(8);
        setModuleName(moduleSuggestions[moduleSuggestions.length - 1] ?? '');
        setYoutubeUrl('');
        setParagraph1('');
        setParagraph2('');
        setExercise('');
      }
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, mode, initialLesson, moduleSuggestions]);

  if (!open) return null;

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      ...(mode === 'edit' && initialLesson ? { id: initialLesson.id } : {}),
      title,
      minutes,
      module: moduleName,
      youtubeUrl,
      paragraph1,
      paragraph2,
      exercise,
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lesson-editor-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(600px,calc(100%-32px))] max-h-[90dvh] rounded-2xl border border-[#cfe0f5] bg-white p-0 text-[#0b1f3f] shadow-2xl backdrop:bg-[#05142d]/60 backdrop:backdrop-blur-xs dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
    >
      <form onSubmit={handleFormSubmit} className="flex max-h-[90dvh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-[#cfe0f5] px-6 py-5 dark:border-[#21447a]">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[#8a6100] dark:text-[#facc15]">{courseTitle}</p>
            <h2
              id="lesson-editor-title"
              className="mt-1 flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc]"
            >
              {mode === 'edit' ? (
                <>
                  <Pencil className="h-4 w-4 text-[#c8102e] dark:text-[#facc15]" />
                  Edit Materi Pelajaran
                </>
              ) : (
                <>
                  <BookPlus className="h-4 w-4 text-[#c8102e] dark:text-[#facc15]" />
                  Tambah Materi Baru
                </>
              )}
            </h2>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Tutup editor materi"
            className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[#445978] transition-colors duration-150 hover:bg-[#fde7eb] hover:text-[#c8102e] disabled:opacity-50 dark:text-[#a3bad8] dark:hover:bg-[#17315e] dark:hover:text-[#facc15]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-3.5 overflow-y-auto px-6 py-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Judul materi
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pengenalan Strategi Konten"
                className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Durasi (menit)
              <input
                type="number"
                required
                min={1}
                max={180}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value) || 5)}
                className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] tabular-nums focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
              />
            </label>
          </div>

          <datalist id="lesson-editor-module-options">
            {moduleSuggestions.map((mod) => (
              <option key={mod} value={mod} />
            ))}
          </datalist>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Kelompok / Bab (opsional)
              <input
                type="text"
                list="lesson-editor-module-options"
                maxLength={60}
                value={moduleName}
                onChange={(e) => setModuleName(e.target.value)}
                placeholder="Contoh: Bab 1 · Dasar"
                className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Link YouTube materi (opsional)
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
            Materi / ringkasan utama {youtubeUrl.trim() ? '(opsional karena ada video)' : '(wajib)'}
            <textarea
              required={!youtubeUrl.trim()}
              rows={3}
              value={paragraph1}
              onChange={(e) => setParagraph1(e.target.value)}
              placeholder="Tuliskan penjelasan utama atau ringkasan materi pelajaran ini..."
              className="rounded-lg border border-[#bcd1ed] bg-white p-2.5 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
            />
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
            Paragraf materi lanjutan / catatan praktik (opsional)
            <textarea
              rows={2}
              value={paragraph2}
              onChange={(e) => setParagraph2(e.target.value)}
              placeholder="Tambahkan contoh penerapan atau catatan penting..."
              className="rounded-lg border border-[#bcd1ed] bg-white p-2.5 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
            />
          </label>

          <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
            Latihan singkat (opsional)
            <input
              type="text"
              value={exercise}
              onChange={(e) => setExercise(e.target.value)}
              placeholder="Contoh: Buat 3 ide konten berdasarkan materi di atas."
              className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#cfe0f5] bg-[#fdfbf7] px-6 py-4 dark:border-[#21447a] dark:bg-[#091933]">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] disabled:opacity-60 whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
          >
            {busy
              ? 'Menyimpan...'
              : mode === 'edit'
                ? 'Simpan Perubahan'
                : 'Tambah Materi'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

interface LessonDeleteModalProps {
  lesson: LessonItem | null;
  canDelete: boolean;
  busy: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function LessonDeleteModal({
  lesson,
  canDelete,
  busy,
  error,
  onClose,
  onConfirm,
}: LessonDeleteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lesson && !dialog.open) {
      dialog.showModal();
    } else if (!lesson && dialog.open) {
      dialog.close();
    }
  }, [lesson]);

  if (!lesson) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lesson-delete-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(440px,calc(100%-32px))] rounded-2xl border border-[#cfe0f5] bg-white p-6 text-[#0b1f3f] shadow-2xl backdrop:bg-[#05142d]/60 backdrop:backdrop-blur-xs dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#feecef] text-[#c8102e] dark:bg-rose-950/50 dark:text-rose-200">
          <Trash2 className="h-5 w-5" />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Tutup konfirmasi hapus"
          className="inline-grid h-9 w-9 place-items-center rounded-lg text-[#445978] hover:bg-[#fde7eb] hover:text-[#c8102e] disabled:opacity-50 dark:text-[#a3bad8] dark:hover:bg-[#17315e] dark:hover:text-[#facc15]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h2 id="lesson-delete-title" className="mt-4 text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
        Hapus Materi Ini?
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">
        {canDelete ? (
          <>
            Materi <span className="font-bold text-[#0b1f3f] dark:text-[#edf3fc]">"{lesson.title}"</span> akan dihapus dari daftar pelajaran kelas ini.
          </>
        ) : (
          'Kelas wajib memiliki minimal 1 materi pelajaran. Tambahkan materi lain terlebih dahulu atau hapus seluruh kelas melalui Panel Admin.'
        )}
      </p>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e]"
        >
          Batal
        </button>
        {canDelete && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#77213b] disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {busy ? 'Menghapus...' : 'Ya, Hapus Materi'}
          </button>
        )}
      </div>
    </dialog>
  );
}
