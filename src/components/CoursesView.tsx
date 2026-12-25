import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Lock,
  Pencil,
  PlayCircle,
  Plus,
  SearchX,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  COURSES,
  HERO_IMAGE,
  type CourseItem,
  type LessonItem,
} from '../data/catalog';
import {
  UPGRADE_FULL_ACCESS_URL,
  canAccessCourse,
  isCourseFree,
} from '../utils/access';
import {
  createFirestoreCourse,
  deleteFirestoreCourse,
  lessonItemToDraft,
  updateFirestoreCourse,
  updateFirestoreCourseLessons,
  type CourseDraftInput,
  type LessonDraftInput,
} from '../utils/firebaseContent';
import { getSafeHref, getYouTubeEmbedUrl } from '../utils/url';
import type { MemberUser } from './AuthModal';
import { CourseDeleteModal, CourseEditorModal } from './CourseEditorModal';
import { LessonDeleteModal, LessonEditorModal } from './LessonEditorModal';

interface CoursesViewProps {
  courses?: CourseItem[];
  query: string;
  onClearQuery: () => void;
  member: MemberUser | null;
  hasFullAccess?: boolean;
  completedLessons: Set<string>;
  selectedCourseId: string | null;
  selectedLessonId: string | null;
  onSelectCourse: (courseId: string | null, lessonId?: string | null) => void;
  onToggleLesson: (courseId: string, lessonId: string) => void;
  onRequireSignup: () => void;
  onNavigateProducts: () => void;
  isAdmin?: boolean;
  firebaseUid?: string | null;
  onCourseUpdated?: () => Promise<void>;
  onNotify?: (msg: string) => void;
}

export function lessonKey(courseId: string, lessonId: string): string {
  return `${courseId}/${lessonId}`;
}

function CourseThumbnail({ course }: { course: CourseItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative aspect-[2.15/1] w-full overflow-hidden bg-[#fde7eb] dark:bg-[#132b54]">
      {!imgFailed ? (
        <img
          src={course.image}
          alt={course.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#fde7eb] to-[#fefce8] p-4 text-center dark:from-[#17315e] dark:to-[#17253e]">
          <span className="text-xs font-bold text-[#c8102e] dark:text-[#facc15]">{course.title}</span>
        </div>
      )}
    </div>
  );
}

export function CourseGrid({
  courses,
  completedLessons,
  onOpenCourse,
  member = null,
  hasFullAccess = false,
  canManageCourses = false,
  onEditCourse,
  onDeleteCourse,
}: {
  courses: CourseItem[];
  completedLessons: Set<string>;
  onOpenCourse: (courseId: string) => void;
  member?: MemberUser | null;
  hasFullAccess?: boolean;
  canManageCourses?: boolean;
  onEditCourse?: (course: CourseItem) => void;
  onDeleteCourse?: (course: CourseItem) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => {
        const doneCount = course.lessons.filter((l) =>
          completedLessons.has(lessonKey(course.id, l.id))
        ).length;
        const totalMinutes = course.lessons.reduce((sum, l) => sum + l.minutes, 0);
        const moduleCount = new Set(
          course.lessons.map((l) => l.module?.trim()).filter(Boolean)
        ).size;
        const freeCourse = isCourseFree(course);
        const unlocked = canAccessCourse(course, member, hasFullAccess);

        return (
          <article
            key={course.id}
            className="group flex flex-col overflow-hidden rounded-[16px] border border-[#c6d9f1] bg-white p-2.5 shadow-[0_2px_10px_rgba(45,10,16,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e6c656] hover:shadow-md dark:border-[#21447a] dark:bg-[#0e2244] dark:shadow-none dark:hover:border-[#6e5508]"
          >
            <button
              type="button"
              onClick={() => onOpenCourse(course.id)}
              aria-label={`Buka kelas ${course.title}`}
              className="block w-full overflow-hidden rounded-[11px] text-left focus-visible:outline-offset-[-3px]"
            >
              <CourseThumbnail course={course} />
            </button>

            <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-2">
              {/* Clean unboxed metadata */}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#445978] dark:text-[#a3bad8]">
                <span className="text-[#c8102e] dark:text-[#facc15]">{course.category}</span>
                <span aria-hidden="true">·</span>
                <span>{course.level}</span>
                <span aria-hidden="true">·</span>
                {freeCourse ? (
                  <span className="text-[#246047] dark:text-emerald-300">Gratis</span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-[#8a6100] dark:text-[#facc15]">
                    <Crown className="h-3 w-3" />
                    Full Akses
                  </span>
                )}
              </div>

              <h3 className="font-display-serif mt-2 text-[18px] font-bold leading-snug tracking-tight text-[#0b1f3f] dark:text-[#edf3fc]">
                <button
                  type="button"
                  onClick={() => onOpenCourse(course.id)}
                  className="text-left transition-colors duration-150 hover:text-[#c8102e] dark:hover:text-[#facc15]"
                >
                  {course.title}
                </button>
              </h3>

              <p className="mt-1.5 text-[13px] leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                {course.description}
              </p>

              {doneCount > 0 && (
                <div className="mt-4 flex items-center gap-2.5 text-xs font-semibold text-[#c8102e] tabular-nums dark:text-[#facc15]">
                  <progress
                    value={doneCount}
                    max={course.lessons.length}
                    aria-label="Progres kelas"
                    className="h-1.5 w-full overflow-hidden rounded-full accent-[#c8102e] dark:accent-[#facc15]"
                  />
                  <span className="whitespace-nowrap shrink-0">
                    {doneCount}/{course.lessons.length} selesai
                  </span>
                </div>
              )}

              <div className="mt-auto flex items-center gap-3 border-t border-[#cfe0f5] pt-3.5 text-xs font-semibold text-[#445978] tabular-nums dark:border-[#21447a] dark:text-[#a3bad8]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <BookOpen className="h-3.5 w-3.5" />
                  {moduleCount > 0
                    ? `${moduleCount} bab · ${course.lessons.length} materi`
                    : `${course.lessons.length} pelajaran`}
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Clock className="h-3.5 w-3.5" />
                  {totalMinutes} menit
                </span>
                <div className="ml-auto flex items-center gap-1.5 shrink-0">
                  {canManageCourses && onEditCourse && onDeleteCourse && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditCourse(course)}
                        aria-label={`Edit kelas ${course.title}`}
                        title="Edit info kelas"
                        className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#f4d35e] bg-[#fefce8] text-[#c8102e] transition-colors hover:bg-[#fef08a] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCourse(course)}
                        aria-label={`Hapus kelas ${course.title}`}
                        title="Hapus kelas"
                        className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] transition-colors hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#132b54] dark:text-rose-300 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course.id)}
                    aria-label={`Buka ${course.title}`}
                    title={
                      !freeCourse && (!member || !unlocked)
                        ? 'Kelas khusus Member Full Akses'
                        : `Buka ${course.title}`
                    }
                    className={`inline-grid h-8 w-8 place-items-center rounded-lg transition-colors duration-150 ${
                      !freeCourse && member && !unlocked
                        ? 'bg-[#fefce8] text-[#8a6100] hover:bg-[#fef08a] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]'
                        : 'bg-[#fde7eb] text-[#c8102e] hover:bg-[#f1dce0] dark:bg-[#17315e] dark:text-[#facc15] dark:hover:bg-[#381a21]'
                    }`}
                  >
                    {!freeCourse && (!member || !unlocked) ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LessonReader({
  course,
  lesson,
  isCompleted,
  onToggle,
  onNext,
}: {
  course: CourseItem;
  lesson: LessonItem;
  isCompleted: boolean;
  onToggle: () => void;
  onNext: (() => void) | null;
}) {
  const [paragraphs, setParagraphs] = useState<[string, string, string]>([
    lesson.paragraphs[0] ?? '',
    lesson.paragraphs[1] ?? '',
    lesson.exercise ?? '',
  ]);
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(lesson.youtubeUrl ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const p1 = lesson.paragraphs[0] ?? '';
    const p2 = lesson.paragraphs[1] ?? '';
    const ex = lesson.exercise ?? '';
    const yt = lesson.youtubeUrl ?? null;
    setParagraphs([p1, p2, ex]);
    setYoutubeUrl(yt);

    if (p1 || yt) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/courses/${course.id}/lessons/${lesson.id}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.paragraphs && Array.isArray(data.paragraphs) && data.paragraphs.length >= 3) {
          setParagraphs([
            data.paragraphs[0] ?? '',
            data.paragraphs[1] ?? '',
            data.paragraphs[2] ?? '',
          ]);
        }
        if (typeof data?.youtubeUrl === 'string' && data.youtubeUrl.trim()) {
          setYoutubeUrl(data.youtubeUrl);
        }
      })
      .catch(() => {
        // Fallback already populated
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [course.id, lesson]);

  const index = course.lessons.findIndex((l) => l.id === lesson.id);
  const embedUrl = youtubeUrl ? getYouTubeEmbedUrl(youtubeUrl) : null;

  return (
    <article className="rounded-2xl border border-[#cfe0f5] bg-white p-6 sm:p-8 dark:border-[#21447a] dark:bg-[#0e2244]">
      <p className="text-xs font-bold tracking-wide text-[#8a6100] tabular-nums dark:text-[#facc15]">
        {lesson.module ? `${lesson.module} · ` : ''}
        Pelajaran {index + 1} dari {course.lessons.length}
      </p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-3xl dark:text-[#edf3fc]">
        {lesson.title}
      </h2>
      <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#445978] tabular-nums dark:text-[#a3bad8]">
        <Clock className="h-3.5 w-3.5" />
        {lesson.minutes} menit · {embedUrl ? 'Video & materi' : 'Bacaan & latihan'}
      </p>

      {embedUrl && youtubeUrl && (
        <div className="mt-5 grid gap-2">
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#cfe0f5] bg-[#05142d] dark:border-[#21447a]">
            <iframe
              src={embedUrl}
              title={`Video ${lesson.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
          <div className="flex justify-end">
            <a
              href={getSafeHref(youtubeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
            >
              Buka video di YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {(paragraphs[0] || paragraphs[1]) && (
        <div className={`mt-5 grid gap-4 text-[15px] leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee] ${loading ? 'opacity-80' : ''}`}>
          {paragraphs[0] && <p>{paragraphs[0]}</p>}
          {paragraphs[1] && <p>{paragraphs[1]}</p>}
        </div>
      )}

      {paragraphs[2] && (
        <div className="mt-6 rounded-xl border border-[#f4d35e] bg-[#fefce8] p-4 dark:border-[#6e5508] dark:bg-[#17253e]">
          <p className="flex items-center gap-2 text-xs font-extrabold text-[#c8102e] dark:text-[#facc15]">
            <Sparkles className="h-4 w-4 text-[#8a6100] dark:text-[#facc15]" />
            Latihan singkat
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">{paragraphs[2]}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#cfe0f5] pt-5 dark:border-[#21447a]">
        <button
          type="button"
          onClick={onToggle}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors duration-150 whitespace-nowrap ${
            isCompleted
              ? 'border border-[#d4e2f4] bg-white text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]'
              : 'bg-[#c8102e] text-white shadow-xs hover:bg-[#a80d26]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? 'Batalkan selesai' : 'Tandai selesai'}
        </button>

        {onNext && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 items-center gap-1.5 text-xs font-extrabold text-[#c8102e] hover:underline whitespace-nowrap dark:text-[#facc15]"
          >
            Pelajaran selanjutnya
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}

export function CoursesView({
  courses = COURSES,
  query,
  onClearQuery,
  member,
  hasFullAccess = false,
  completedLessons,
  selectedCourseId,
  selectedLessonId,
  onSelectCourse,
  onToggleLesson,
  onRequireSignup,
  onNavigateProducts,
  isAdmin = false,
  firebaseUid = null,
  onCourseUpdated,
  onNotify,
}: CoursesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [heroImgError, setHeroImgError] = useState(false);
  const catalogRef = useRef<HTMLElement>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'create' | 'edit'>('create');
  const [editingLesson, setEditingLesson] = useState<LessonItem | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<LessonItem | null>(null);
  const [lessonMutationBusy, setLessonMutationBusy] = useState(false);
  const [lessonMutationError, setLessonMutationError] = useState('');

  const [courseEditorOpen, setCourseEditorOpen] = useState(false);
  const [courseEditorMode, setCourseEditorMode] = useState<'create' | 'edit'>('create');
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<CourseItem | null>(null);
  const [courseMutationBusy, setCourseMutationBusy] = useState(false);
  const [courseMutationError, setCourseMutationError] = useState('');

  const canManageCourses = Boolean(isAdmin && firebaseUid);

  const existingCourseCategories = Array.from(
    new Set(courses.map((c) => c.category.trim()).filter(Boolean))
  );
  const availableCategories = ['Semua', ...existingCourseCategories];

  useEffect(() => {
    if (selectedCategory !== 'Semua' && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory('Semua');
    }
  }, [courses, selectedCategory]);

  useEffect(() => {
    setEditorOpen(false);
    setEditingLesson(null);
    setDeletingLesson(null);
    setLessonMutationError('');
  }, [selectedCourseId]);

  function openCreateCourseModal() {
    setCourseMutationError('');
    setCourseEditorMode('create');
    setEditingCourse(null);
    setCourseEditorOpen(true);
  }

  function openEditCourseModal(course: CourseItem) {
    setCourseMutationError('');
    setCourseEditorMode('edit');
    setEditingCourse(course);
    setCourseEditorOpen(true);
  }

  function openDeleteCourseModal(course: CourseItem) {
    setCourseMutationError('');
    setDeletingCourse(course);
  }

  async function handleSaveCourse(draft: CourseDraftInput) {
    if (!canManageCourses || !firebaseUid) return;
    setCourseMutationError('');
    setCourseMutationBusy(true);
    try {
      let savedCourse: CourseItem;
      if (courseEditorMode === 'edit' && editingCourse) {
        savedCourse = await updateFirestoreCourse(editingCourse.id, editingCourse, draft);
      } else {
        savedCourse = await createFirestoreCourse(firebaseUid, draft);
      }

      await onCourseUpdated?.();
      setCourseEditorOpen(false);
      setEditingCourse(null);
      onSelectCourse(savedCourse.id, savedCourse.lessons[0]?.id ?? null);
      onNotify?.(
        courseEditorMode === 'edit'
          ? `Kelas "${savedCourse.title}" berhasil diperbarui.`
          : `Kelas "${savedCourse.title}" berhasil ditambahkan ke Jelajahi Kelas.`
      );
    } catch (err) {
      setCourseMutationError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan kelas. Silakan coba lagi.'
      );
    } finally {
      setCourseMutationBusy(false);
    }
  }

  async function handleConfirmDeleteCourse() {
    if (!canManageCourses || !deletingCourse) return;
    setCourseMutationError('');
    setCourseMutationBusy(true);
    try {
      const deletedId = deletingCourse.id;
      const deletedTitle = deletingCourse.title;
      await deleteFirestoreCourse(deletedId);
      await onCourseUpdated?.();
      setDeletingCourse(null);
      if (selectedCourseId === deletedId) {
        onSelectCourse(null);
      }
      onNotify?.(`Kelas "${deletedTitle}" berhasil dihapus.`);
    } catch (err) {
      setCourseMutationError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus kelas. Silakan coba lagi.'
      );
    } finally {
      setCourseMutationBusy(false);
    }
  }

  const courseModals = canManageCourses ? (
    <>
      <CourseEditorModal
        open={courseEditorOpen}
        mode={courseEditorMode}
        initialCourse={editingCourse}
        existingCategories={existingCourseCategories}
        busy={courseMutationBusy}
        error={courseMutationError}
        onClose={() => {
          if (!courseMutationBusy) setCourseEditorOpen(false);
        }}
        onSubmit={handleSaveCourse}
      />
      <CourseDeleteModal
        course={deletingCourse}
        busy={courseMutationBusy}
        error={courseMutationError}
        onClose={() => {
          if (!courseMutationBusy) setDeletingCourse(null);
        }}
        onConfirm={handleConfirmDeleteCourse}
      />
    </>
  ) : null;

  const selectedCourse = selectedCourseId
    ? courses.find((c) => c.id === selectedCourseId) ?? null
    : null;

  if (selectedCourse) {
    const freeCourse = isCourseFree(selectedCourse);
    const courseUnlocked = canAccessCourse(selectedCourse, member, hasFullAccess);
    const activeLesson =
      selectedCourse.lessons.find((l) => l.id === selectedLessonId) ??
      selectedCourse.lessons[0] ??
      null;
    const activeIndex = activeLesson
      ? selectedCourse.lessons.findIndex((l) => l.id === activeLesson.id)
      : -1;
    const nextLesson =
      activeIndex >= 0 ? selectedCourse.lessons[activeIndex + 1] ?? null : null;
    const totalMinutes = selectedCourse.lessons.reduce((sum, l) => sum + l.minutes, 0);

    const moduleSuggestions = Array.from(
      new Set(
        selectedCourse.lessons
          .map((l) => l.module?.trim() ?? '')
          .filter(Boolean)
      )
    );

    function openCreateLessonModal() {
      setLessonMutationError('');
      setEditorMode('create');
      setEditingLesson(null);
      setEditorOpen(true);
    }

    function openEditLessonModal(lesson: LessonItem) {
      setLessonMutationError('');
      setEditorMode('edit');
      setEditingLesson(lesson);
      setEditorOpen(true);
    }

    function openDeleteLessonModal(lesson: LessonItem) {
      setLessonMutationError('');
      setDeletingLesson(lesson);
    }

    async function handleSaveLesson(draft: LessonDraftInput) {
      if (!isAdmin || !selectedCourse) return;
      setLessonMutationError('');
      setLessonMutationBusy(true);
      try {
        const currentDrafts = selectedCourse.lessons.map(lessonItemToDraft);
        let nextDrafts: LessonDraftInput[];

        if (editorMode === 'edit' && editingLesson) {
          nextDrafts = currentDrafts.map((item) =>
            item.id === editingLesson.id ? { ...draft, id: editingLesson.id } : item
          );
        } else {
          if (currentDrafts.length >= 50) {
            throw new Error('Maksimal 50 materi pelajaran dalam satu kelas.');
          }
          nextDrafts = [...currentDrafts, draft];
        }

        const updatedCourse = await updateFirestoreCourseLessons(
          selectedCourse,
          nextDrafts
        );
        await onCourseUpdated?.();

        const targetLessonId =
          editorMode === 'edit' && editingLesson
            ? editingLesson.id
            : updatedCourse.lessons[updatedCourse.lessons.length - 1]?.id ?? null;

        setEditorOpen(false);
        setEditingLesson(null);
        if (targetLessonId) {
          onSelectCourse(selectedCourse.id, targetLessonId);
        }
        onNotify?.(
          editorMode === 'edit'
            ? `Materi "${draft.title.trim()}" berhasil diperbarui.`
            : `Materi "${draft.title.trim()}" berhasil ditambahkan ke daftar pelajaran.`
        );
      } catch (err) {
        setLessonMutationError(
          err instanceof Error
            ? err.message
            : 'Gagal menyimpan materi pelajaran. Silakan coba lagi.'
        );
      } finally {
        setLessonMutationBusy(false);
      }
    }

    async function handleConfirmDeleteLesson() {
      if (!isAdmin || !selectedCourse || !deletingLesson) return;
      if (selectedCourse.lessons.length <= 1) {
        setLessonMutationError('Minimal harus ada 1 materi pelajaran dalam kelas.');
        return;
      }
      setLessonMutationError('');
      setLessonMutationBusy(true);
      try {
        const deletedTitle = deletingLesson.title;
        const deletedId = deletingLesson.id;
        const nextDrafts = selectedCourse.lessons
          .filter((l) => l.id !== deletedId)
          .map(lessonItemToDraft);

        const updatedCourse = await updateFirestoreCourseLessons(
          selectedCourse,
          nextDrafts
        );
        await onCourseUpdated?.();

        setDeletingLesson(null);
        if (activeLesson?.id === deletedId) {
          onSelectCourse(selectedCourse.id, updatedCourse.lessons[0]?.id ?? null);
        }
        onNotify?.(`Materi "${deletedTitle}" dihapus dari daftar pelajaran.`);
      } catch (err) {
        setLessonMutationError(
          err instanceof Error
            ? err.message
            : 'Gagal menghapus materi pelajaran. Silakan coba lagi.'
        );
      } finally {
        setLessonMutationBusy(false);
      }
    }

    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectCourse(null)}
            className="inline-flex h-10 items-center gap-1.5 text-xs font-extrabold text-[#c8102e] hover:underline whitespace-nowrap dark:text-[#facc15]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke katalog kelas
          </button>

          {canManageCourses && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openEditCourseModal(selectedCourse)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-3 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit kelas
              </button>
              <button
                type="button"
                onClick={() => openDeleteCourseModal(selectedCourse)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-white px-3 text-xs font-bold text-[#c8102e] hover:bg-[#feecef] whitespace-nowrap dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus kelas
              </button>
              <button
                type="button"
                onClick={openCreateCourseModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#c8102e] px-3.5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah kelas baru
              </button>
            </div>
          )}
        </div>

        {/* Course detail banner */}
        <section className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#f4d35e] bg-[#fefce8] lg:grid-cols-[1.25fr_1fr] dark:border-[#6e5508] dark:bg-[#17253e]">
          <div className="flex flex-col justify-center p-7 sm:p-9">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8a6100] dark:text-[#facc15]">
              <span>{selectedCourse.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedCourse.level}</span>
              <span aria-hidden="true">·</span>
              <span className={freeCourse ? 'text-[#246047] dark:text-emerald-300' : 'inline-flex items-center gap-1 text-[#8a6100] dark:text-[#facc15]'}>
                {!freeCourse && <Crown className="h-3.5 w-3.5" />}
                {freeCourse ? 'Gratis' : 'Full Akses'}
              </span>
            </div>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-4xl dark:text-[#edf3fc]">
              {selectedCourse.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
              {selectedCourse.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-bold text-[#c8102e] tabular-nums dark:text-[#facc15]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                {selectedCourse.lessons.length} pelajaran
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {totalMinutes} menit
              </span>
            </div>
          </div>

          <div className="min-h-[210px] bg-[#f3dce0] dark:bg-[#132b54]">
            <img
              src={selectedCourse.image}
              alt={selectedCourse.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        {/* Lessons + Reader */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[0.85fr_1.35fr]">
          <section className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">Daftar pelajaran</h2>
                <span className="font-mono-code text-xs font-semibold text-[#445978] tabular-nums dark:text-[#a3bad8]">
                  {selectedCourse.lessons.length} materi
                </span>
              </div>

              {isAdmin && selectedCourse.lessons.length < 50 && (
                <button
                  type="button"
                  onClick={openCreateLessonModal}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-2.5 text-xs font-bold text-[#c8102e] transition-colors hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
                  Tambah materi
                </button>
              )}
            </div>
            <div className="mt-3 grid gap-3">
              {(() => {
                const groups: Array<{
                  name: string;
                  items: Array<{ lesson: LessonItem; idx: number }>;
                }> = [];
                selectedCourse.lessons.forEach((lesson, idx) => {
                  const groupName = lesson.module?.trim() || '';
                  const existing = groups.find((g) => g.name === groupName);
                  if (existing) {
                    existing.items.push({ lesson, idx });
                  } else {
                    groups.push({ name: groupName, items: [{ lesson, idx }] });
                  }
                });

                const hasNamedGroups = groups.some((g) => Boolean(g.name));

                return groups.map((group, gIdx) => {
                  const groupDone = group.items.filter(({ lesson }) =>
                    completedLessons.has(lessonKey(selectedCourse.id, lesson.id))
                  ).length;

                  return (
                    <div key={`${group.name || 'umum'}-${gIdx}`} className="grid gap-2">
                      {hasNamedGroups && (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#fefce8] px-3 py-1.5 border border-[#f4d35e] dark:border-[#6e5508] dark:bg-[#17253e]">
                          <span className="text-xs font-extrabold text-[#c8102e] truncate dark:text-[#edf3fc]">
                            {group.name || 'Materi Lainnya'}
                          </span>
                          <span className="font-mono-code text-[11px] font-bold text-[#8a6100] tabular-nums shrink-0 dark:text-[#facc15]">
                            {groupDone}/{group.items.length}
                          </span>
                        </div>
                      )}

                      {group.items.map(({ lesson, idx }) => {
                        const isCurrent = Boolean(member && activeLesson?.id === lesson.id);
                        const isDone = completedLessons.has(
                          lessonKey(selectedCourse.id, lesson.id)
                        );

                        return (
                          <div
                            key={lesson.id}
                            className={`flex items-center gap-2 rounded-xl border p-2 transition-colors duration-150 ${
                              isCurrent
                                ? 'border-[#d4e2f4] bg-[#fde7eb] dark:border-[#facc15]/45 dark:bg-[#17315e]'
                                : 'border-[#cfe0f5] bg-white hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#0e2244] dark:hover:bg-[#132b54]'
                            }`}
                          >
                            <button
                              type="button"
                              aria-current={isCurrent ? 'step' : undefined}
                              onClick={() =>
                                member
                                  ? onSelectCourse(selectedCourse.id, lesson.id)
                                  : onRequireSignup()
                              }
                              className="grid min-w-0 flex-1 grid-cols-[34px_1fr_auto] items-center gap-3 rounded-lg p-0.5 text-left"
                            >
                              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fde7eb] text-xs font-extrabold text-[#c8102e] tabular-nums dark:bg-[#38141c] dark:text-[#facc15]">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  String(idx + 1).padStart(2, '0')
                                )}
                              </span>
                              <span className="min-w-0">
                                <strong className="block truncate text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                                  {lesson.title}
                                </strong>
                                <small className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#445978] tabular-nums dark:text-[#a3bad8]">
                                  <span>{lesson.minutes} menit</span>
                                  {lesson.youtubeUrl && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 font-semibold text-[#c8102e] dark:text-[#facc15]">
                                        <PlayCircle className="h-3 w-3" />
                                        Video
                                      </span>
                                    </>
                                  )}
                                </small>
                              </span>
                              {!isAdmin &&
                                (member && courseUnlocked ? (
                                  <ArrowRight className="h-4 w-4 text-[#c8102e] dark:text-[#facc15]" />
                                ) : (
                                  <Lock className="h-4 w-4 text-[#5a7191] dark:text-[#6f86a6]" />
                                ))}
                            </button>

                            {isAdmin && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditLessonModal(lesson)}
                                  aria-label={`Edit materi ${lesson.title}`}
                                  title="Edit materi"
                                  className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#f4d35e] bg-[#fefce8] text-[#c8102e] transition-colors hover:bg-[#fef08a] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openDeleteLessonModal(lesson)}
                                  aria-label={`Hapus materi ${lesson.title}`}
                                  title="Hapus materi"
                                  className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] transition-colors hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#132b54] dark:text-rose-300 dark:hover:bg-rose-950/50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                });
              })()}
            </div>
          </section>

          <div>
            {member && courseUnlocked && activeLesson ? (
              <LessonReader
                course={selectedCourse}
                lesson={activeLesson}
                isCompleted={completedLessons.has(
                  lessonKey(selectedCourse.id, activeLesson.id)
                )}
                onToggle={() => onToggleLesson(selectedCourse.id, activeLesson.id)}
                onNext={
                  nextLesson
                    ? () => onSelectCourse(selectedCourse.id, nextLesson.id)
                    : null
                }
              />
            ) : member && !courseUnlocked ? (
              <div className="grid justify-items-center gap-3.5 rounded-2xl border border-[#f4d35e] bg-[#fefce8] px-6 py-12 text-center dark:border-[#6e5508] dark:bg-[#17253e]">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#c8102e] text-[#facc15] shadow-xs">
                  <Crown className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  Kelas Khusus Member Full Akses
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-[#1e3a5f] dark:text-[#c9d9ee]">
                  Pendaftaran gratis saat ini hanya membuka akses untuk{' '}
                  <strong className="text-[#c8102e] dark:text-[#facc15]">E-Course KELAS EDITING TIKTOK</strong>.
                  Upgrade ke Full Akses untuk membuka kelas{' '}
                  <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">{selectedCourse.title}</strong> beserta
                  seluruh materi, video tutorial, dan semua produk digital.
                </p>
                <a
                  href={UPGRADE_FULL_ACCESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex h-11 items-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#a80d26] whitespace-nowrap"
                >
                  Dapatkan Full Akses Sekarang
                  <ExternalLink className="h-4 w-4 text-[#facc15]" />
                </a>
                <p className="max-w-sm text-[11px] leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  Sudah membeli Full Akses? Pastikan kamu masuk dengan Google menggunakan email yang dipakai saat pemesanan agar kelas terbuka otomatis.
                </p>
              </div>
            ) : (
              <div className="grid justify-items-center gap-3 rounded-2xl border border-[#cfe0f5] bg-white px-6 py-12 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
                <Sparkles className="h-7 w-7 text-[#8a6100] dark:text-[#facc15]" />
                <h3 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {freeCourse
                    ? 'Kelas gratis untuk anggota'
                    : 'Kelas khusus anggota Full Akses'}
                </h3>
                <p className="max-w-sm text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  {freeCourse
                    ? 'Daftar gratis atau masuk dengan akunmu untuk membuka semua materi dan menyimpan progres belajar di E-Course KELAS EDITING TIKTOK.'
                    : 'Masuk terlebih dahulu atau beli paket Full Akses untuk membuka kelas ini beserta seluruh koleksi produk digital.'}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onRequireSignup}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                  >
                    Masuk atau daftar gratis
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {!freeCourse && (
                    <a
                      href={UPGRADE_FULL_ACCESS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-4 text-xs font-extrabold text-[#c8102e] hover:bg-[#fef08a] whitespace-nowrap dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#1d2f4e]"
                    >
                      Beli Full Akses
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {isAdmin && (
          <>
            <LessonEditorModal
              open={editorOpen}
              mode={editorMode}
              courseTitle={selectedCourse.title}
              initialLesson={editingLesson}
              moduleSuggestions={moduleSuggestions}
              busy={lessonMutationBusy}
              error={lessonMutationError}
              onClose={() => {
                if (!lessonMutationBusy) setEditorOpen(false);
              }}
              onSubmit={handleSaveLesson}
            />
            <LessonDeleteModal
              lesson={deletingLesson}
              canDelete={selectedCourse.lessons.length > 1}
              busy={lessonMutationBusy}
              error={lessonMutationError}
              onClose={() => {
                if (!lessonMutationBusy) setDeletingLesson(null);
              }}
              onConfirm={handleConfirmDeleteLesson}
            />
          </>
        )}

        {courseModals}
      </div>
    );
  }

  const normalizedQuery = query.trim().toLocaleLowerCase('id');
  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      selectedCategory === 'Semua' || course.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      `${course.title} ${course.description} ${course.category}`
        .toLocaleLowerCase('id')
        .includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const featured = courses[0] ?? null;

  return (
    <div className="grid gap-8">
      {/* Editorial Hero */}
      <section className="relative isolate flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#16448c] bg-[#c8102e] p-7 text-white shadow-sm sm:p-10 lg:px-11 lg:py-10">
        {!heroImgError && (
          <img
            src={HERO_IMAGE}
            alt="Suasana ruang belajar kreatif"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover opacity-45 sm:w-[58%] sm:opacity-90"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#8f0a1f] via-[#c8102e]/95 to-[#c8102e]/40"
        />

        <div className="max-w-lg">
          <span className="inline-flex items-center rounded-full border border-[#facc15]/45 bg-[#071e44]/50 px-3.5 py-1 text-[10.5px] font-bold tracking-[0.14em] text-[#facc15] uppercase">
            Kelas Kreatif untuk Semua
          </span>
          <h1 className="font-display-serif mt-3.5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.08]">
            Mulai belajar, <span className="text-[#facc15]">tumbuh lebih jauh.</span>
          </h1>
          <p className="mt-3.5 max-w-md text-sm leading-relaxed text-[#e2ecfa]/90">
            Kelas praktis untuk mengasah keterampilan desain, menulis, dan produktivitas.
            Mulai gratis, belajar sesuai ritmemu.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#facc15] px-5 text-xs font-extrabold text-[#0b1f3f] shadow-xs transition-colors duration-150 hover:bg-[#eab308] whitespace-nowrap"
            >
              Jelajahi kelas
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            {canManageCourses && (
              <button
                type="button"
                onClick={openCreateCourseModal}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#facc15]/50 bg-[#071e44]/70 px-4 text-xs font-extrabold text-[#facc15] transition-colors duration-150 hover:bg-[#071e44] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Tambah Kelas / eCourse
              </button>
            )}
          </div>
        </div>

        {featured && (
          <button
            type="button"
            onClick={() => onSelectCourse(featured.id)}
            className="mt-6 grid w-fit gap-1 rounded-xl border border-[#facc15]/35 bg-[#2b070c]/80 px-4 py-3 text-left backdrop-blur-md transition-colors duration-150 hover:bg-[#a80d26]/90 sm:absolute sm:bottom-6 sm:right-6 sm:mt-0"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#facc15]">
              <Sparkles className="h-3.5 w-3.5" />
              Kelas pilihan
            </span>
            <strong className="flex items-center gap-2 text-xs font-extrabold text-white">
              {featured.title}
              <ArrowRight className="h-3.5 w-3.5" />
            </strong>
          </button>
        )}
      </section>

      {/* Course Catalog */}
      <section ref={catalogRef} aria-labelledby="course-catalog-title" className="scroll-mt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#8a6100] dark:text-[#facc15]">
              Katalog Kelas
            </p>
            <h2
              id="course-catalog-title"
              className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0b1f3f] sm:text-3xl dark:text-[#edf3fc]"
            >
              {normalizedQuery ? 'Hasil pencarian kelas' : 'Temukan kelasmu'}
            </h2>
            <p className="mt-1.5 text-sm text-[#445978] dark:text-[#a3bad8]">
              {normalizedQuery
                ? `Kelas yang cocok dengan "${query.trim()}".`
                : 'Pilih topik yang menarik dan mulai belajar hari ini.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-[#445978] tabular-nums whitespace-nowrap dark:text-[#a3bad8]">
              {filteredCourses.length} kelas
            </span>
            {canManageCourses && (
              <button
                type="button"
                onClick={openCreateCourseModal}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#a80d26] whitespace-nowrap"
              >
                <Plus className="h-4 w-4 text-[#facc15]" />
                Tambah Kelas / eCourse
              </button>
            )}
          </div>
        </div>

        {courses.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#cfe0f5] bg-white p-1 w-fit dark:border-[#21447a] dark:bg-[#0e2244]">
            {availableCategories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`h-9 rounded-lg px-3.5 text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#fde7eb] text-[#c8102e] dark:bg-[#17315e] dark:text-[#facc15]'
                      : 'text-[#445978] hover:bg-[#eef4fc] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:bg-[#132b54] dark:hover:text-[#edf3fc]'
                  }`}
                >
                  {category === 'Semua' ? 'Semua Kelas' : category}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-5">
          {courses.length === 0 ? (
            <div className="grid justify-items-center gap-2.5 rounded-2xl border border-[#cfe0f5] bg-white px-6 py-12 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
              <BookOpen className="h-7 w-7 text-[#c8102e] dark:text-[#facc15]" />
              <h3 className="text-lg font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Belum ada kelas tersedia
              </h3>
              <p className="max-w-sm text-sm text-[#445978] dark:text-[#a3bad8]">
                Daftar kelas saat ini masih kosong dan akan ditambahkan oleh admin. Kamu tetap bisa menjelajahi koleksi produk digital terlebih dahulu.
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                {canManageCourses && (
                  <button
                    type="button"
                    onClick={openCreateCourseModal}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4 text-[#facc15]" />
                    Tambah Kelas Pertama
                  </button>
                )}
                <button
                  type="button"
                  onClick={onNavigateProducts}
                  className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold whitespace-nowrap ${
                    canManageCourses
                      ? 'border border-[#d4e2f4] bg-white text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]'
                      : 'bg-[#c8102e] text-white shadow-xs hover:bg-[#a80d26]'
                  }`}
                >
                  Jelajahi produk digital
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : filteredCourses.length > 0 ? (
            <CourseGrid
              courses={filteredCourses}
              completedLessons={completedLessons}
              onOpenCourse={(id) => onSelectCourse(id)}
              member={member}
              hasFullAccess={hasFullAccess}
              canManageCourses={canManageCourses}
              onEditCourse={openEditCourseModal}
              onDeleteCourse={openDeleteCourseModal}
            />
          ) : (
            <div className="grid justify-items-center gap-2.5 rounded-2xl border border-[#cfe0f5] bg-white px-6 py-12 text-center dark:border-[#21447a] dark:bg-[#0e2244]">
              <SearchX className="h-7 w-7 text-[#c8102e] dark:text-[#facc15]" />
              <h3 className="text-lg font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Tidak ada kelas yang cocok
              </h3>
              <p className="max-w-sm text-sm text-[#445978] dark:text-[#a3bad8]">
                Coba kata kunci atau kategori lain.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Semua');
                  onClearQuery();
                }}
                className="mt-2 inline-flex h-10 items-center justify-center rounded-lg border border-[#d4e2f4] bg-white px-4 text-xs font-bold text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e]"
              >
                Lihat semua kelas
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Cross-link callout */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 sm:flex-row sm:items-center dark:border-[#6e5508] dark:bg-[#17253e]">
        <div>
          <h3 className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            Cari tools, eBook, atau aset desain pendukung?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            Lihat koleksi produk digital lintas 9 kategori untuk anggota Mesin Aset Digital.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateProducts}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-xs font-extrabold text-[#c8102e] border border-[#f4d35e] transition-colors duration-150 hover:bg-[#fef08a] whitespace-nowrap shrink-0 dark:border-[#6e5508] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#17315e]"
        >
          Jelajahi produk digital
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {courseModals}
    </div>
  );
}
