import React, { useState } from 'react';
import { signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  ArrowRight,
  BookPlus,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Download,
  ExternalLink,
  FileCode2,
  FolderPlus,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CATALOG_SECTIONS,
  DEFAULT_COURSE_CATEGORIES,
  type CatalogResourceItem,
  type CourseItem,
} from '../data/catalog';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  FIREBASE_PROJECT_ID,
  auth,
  googleProvider,
} from '../firebase';
import {
  createFirestoreCatalogItem,
  createFirestoreCourse,
  createRegisteredUserByAdmin,
  deleteFirestoreCatalogItem,
  deleteFirestoreConsultation,
  deleteFirestoreCourse,
  deleteRegisteredUserByAdmin,
  emailToMemberKey,
  grantFullAccessMember,
  revokeFullAccessMember,
  updateFirestoreConsultationStatus,
  updateFirestoreCourse,
  updateRegisteredUserByAdmin,
  WORKSPACE_CATEGORY_PRESETS,
  createFirestoreWorkspaceApp,
  deleteFirestoreWorkspaceApp,
  updateFirestoreWorkspaceApp,
  type ConsultationLeadItem,
  type ConsultationStatus,
  type FullAccessMemberItem,
  type RegisteredUserItem,
  type WorkspaceAppAccess,
  type WorkspaceAppItem,
} from '../utils/firebaseContent';
import promoBannerImg from '../assets/promo/promo-mesin-digital-banner-16x9.jpg';
import promoFeedImg from '../assets/promo/promo-mesin-digital-feed-1x1.jpg';
import promoStoryImg from '../assets/promo/promo-mesin-digital-story-9x16.jpg';
import promoRadenaBannerImg from '../assets/promo/promo-radena-digital-banner-16x9.jpg';
import promoRadenaFeedImg from '../assets/promo/promo-radena-digital-feed-1x1.jpg';
import promoRadenaStoryImg from '../assets/promo/promo-radena-digital-story-9x16.jpg';
import { downloadImageSafely } from '../utils/downloadImage';
import { getSafeHref } from '../utils/url';

interface AdminViewProps {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  isAdmin: boolean;
  customCourses: CourseItem[];
  customCatalogItems: CatalogResourceItem[];
  registeredUsers: RegisteredUserItem[];
  fullAccessMembers: FullAccessMemberItem[];
  consultations: ConsultationLeadItem[];
  workspaceApps: WorkspaceAppItem[];
  initialAdminTab?: 'course' | 'ecourse' | 'users' | 'consultations' | 'members' | 'workspace' | 'promo' | 'export' | null;
  onConsumeInitialTab?: () => void;
  onRefreshCustomContent: () => Promise<void>;
  onRefreshRegisteredUsers: () => Promise<void>;
  onRefreshFullAccessMembers: () => Promise<void>;
  onRefreshConsultations: () => Promise<void>;
  onRefreshWorkspaceApps: () => Promise<void>;
  onOpenCourse: (courseId: string) => void;
  onOpenCatalogSection: (sectionId: string) => void;
  onNotify: (msg: string) => void;
}

interface LessonDraft {
  id?: string;
  title: string;
  minutes: number;
  module: string;
  youtubeUrl: string;
  paragraph1: string;
  paragraph2: string;
  exercise: string;
}

function emptyLesson(defaultModule = ''): LessonDraft {
  return {
    title: '',
    minutes: 8,
    module: defaultModule,
    youtubeUrl: '',
    paragraph1: '',
    paragraph2: '',
    exercise: '',
  };
}

export function AdminView({
  authReady,
  firebaseUser,
  isAdmin,
  customCourses,
  customCatalogItems,
  registeredUsers,
  fullAccessMembers,
  consultations,
  workspaceApps,
  initialAdminTab = null,
  onConsumeInitialTab,
  onRefreshCustomContent,
  onRefreshRegisteredUsers,
  onRefreshFullAccessMembers,
  onRefreshConsultations,
  onRefreshWorkspaceApps,
  onOpenCourse,
  onOpenCatalogSection,
  onNotify,
}: AdminViewProps) {
  const [authError, setAuthError] = useState('');
  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [copiedHost, setCopiedHost] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [showForgotAdminEmail, setShowForgotAdminEmail] = useState(false);
  const [adminHintQuery, setAdminHintQuery] = useState('');
  const [adminHintFeedback, setAdminHintFeedback] = useState<{
    matched: boolean;
    message: string;
  } | null>(null);

  const [adminTab, setAdminTab] = useState<
    'course' | 'ecourse' | 'users' | 'consultations' | 'members' | 'workspace' | 'promo' | 'export'
  >('course');
  const [wsEditingId, setWsEditingId] = useState<string | null>(null);
  const [wsTitle, setWsTitle] = useState('');
  const [wsCategory, setWsCategory] = useState<string>(WORKSPACE_CATEGORY_PRESETS[0]);
  const [wsSubtitle, setWsSubtitle] = useState('');
  const [wsUrl, setWsUrl] = useState('');
  const [wsAccess, setWsAccess] = useState<WorkspaceAppAccess>('free');
  const [wsBusy, setWsBusy] = useState(false);
  const [wsError, setWsError] = useState('');
  const [wsConfirmDeleteId, setWsConfirmDeleteId] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialAdminTab) {
      setAdminTab(initialAdminTab);
      onConsumeInitialTab?.();
    }
  }, [initialAdminTab, onConsumeInitialTab]);

  function resetWorkspaceForm() {
    setWsEditingId(null);
    setWsTitle('');
    setWsCategory(WORKSPACE_CATEGORY_PRESETS[0]);
    setWsSubtitle('');
    setWsUrl('');
    setWsAccess('free');
    setWsError('');
  }

  function startEditWorkspaceApp(app: WorkspaceAppItem) {
    setWsEditingId(app.id);
    setWsTitle(app.title);
    setWsCategory(app.category);
    setWsSubtitle(app.subtitle);
    setWsUrl(app.url);
    setWsAccess(app.access);
    setWsError('');
  }

  async function handleSaveWorkspaceApp(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setWsBusy(true);
    setWsError('');
    try {
      const payload = {
        title: wsTitle,
        subtitle: wsSubtitle,
        category: wsCategory,
        url: wsUrl,
        access: wsAccess,
      };
      if (wsEditingId) {
        await updateFirestoreWorkspaceApp(wsEditingId, payload);
        onNotify(`Aplikasi "${wsTitle.trim()}" berhasil diperbarui.`);
      } else {
        await createFirestoreWorkspaceApp(payload, firebaseUser.uid);
        onNotify(`Aplikasi "${wsTitle.trim()}" berhasil ditambahkan ke Ruang Kerja.`);
      }
      resetWorkspaceForm();
      await onRefreshWorkspaceApps();
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Gagal menyimpan aplikasi Ruang Kerja.');
    } finally {
      setWsBusy(false);
    }
  }

  async function handleDeleteWorkspaceApp(app: WorkspaceAppItem) {
    if (!firebaseUser || !isAdmin) return;
    setWsBusy(true);
    setWsError('');
    try {
      await deleteFirestoreWorkspaceApp(app.id);
      if (wsEditingId === app.id) resetWorkspaceForm();
      setWsConfirmDeleteId(null);
      await onRefreshWorkspaceApps();
      onNotify(`Aplikasi "${app.title}" berhasil dihapus dari Ruang Kerja.`);
    } catch (err) {
      setWsError(err instanceof Error ? err.message : 'Gagal menghapus aplikasi.');
    } finally {
      setWsBusy(false);
    }
  }
  const [copiedPromoId, setCopiedPromoId] = useState<string | null>(null);
  const [downloadingPromoId, setDownloadingPromoId] = useState<string | null>(null);
  const promoImgRefs = React.useRef<Record<string, HTMLImageElement | null>>({});
  const [exportInfo, setExportInfo] = useState<{
    exists: boolean;
    fileName: string;
    sizeBytes: number;
    updatedAt: string | null;
  } | null>(null);
  const [exportInfoLoading, setExportInfoLoading] = useState(false);
  const [exportDownloading, setExportDownloading] = useState(false);
  const [exportError, setExportError] = useState('');

  const loadExportInfo = React.useCallback(async () => {
    if (!firebaseUser || !isAdmin) return;
    setExportInfoLoading(true);
    setExportError('');
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/export-html/info', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(body?.message || 'Gagal memuat informasi file HTML.');
      }
      const data = (await res.json()) as {
        exists: boolean;
        fileName: string;
        sizeBytes: number;
        updatedAt: string | null;
      };
      setExportInfo(data);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Gagal memuat informasi file HTML.');
    } finally {
      setExportInfoLoading(false);
    }
  }, [firebaseUser, isAdmin]);

  React.useEffect(() => {
    if (adminTab === 'export' && isAdmin && firebaseUser) {
      void loadExportInfo();
    }
  }, [adminTab, isAdmin, firebaseUser, loadExportInfo]);

  async function handleDownloadSingleHtml() {
    if (!firebaseUser) return;
    setExportDownloading(true);
    setExportError('');
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/export-html', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(body?.message || 'Gagal mengunduh file HTML tunggal.');
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = exportInfo?.fileName || 'mesin-digital-web.html';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(objectUrl);
      }, 2000);
      onNotify(`File ${exportInfo?.fileName || 'mesin-digital-web.html'} berhasil diunduh.`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Gagal mengunduh file HTML tunggal.');
    } finally {
      setExportDownloading(false);
    }
  }

  // Interactive Course Form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState<string>('Desain');
  const [extraCategories, setExtraCategories] = useState<string[]>([]);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [courseLevel, setCourseLevel] = useState('Pemula');
  const [courseDesc, setCourseDesc] = useState('');
  const [lessons, setLessons] = useState<LessonDraft[]>([emptyLesson()]);
  const [expandedLessons, setExpandedLessons] = useState<Set<number>>(() => new Set([0]));
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [wasEdited, setWasEdited] = useState(false);
  const [courseBusy, setCourseBusy] = useState(false);
  const [courseError, setCourseError] = useState('');
  const [lastCreatedCourseId, setLastCreatedCourseId] = useState<string | null>(null);
  const courseFormRef = React.useRef<HTMLFormElement>(null);

  const lessonModuleSuggestions = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const l of lessons) {
      const m = l.module.trim();
      if (m && !seen.has(m.toLowerCase())) {
        seen.add(m.toLowerCase());
        list.push(m);
      }
    }
    return list;
  }, [lessons]);

  const availableCategories = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const cat of [
      ...DEFAULT_COURSE_CATEGORIES,
      ...extraCategories,
      ...customCourses.map((c) => c.category),
    ]) {
      const clean = cat.trim();
      const key = clean.toLowerCase();
      if (clean && !seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [extraCategories, customCourses]);

  // Catalog / eCourse Link Form
  const [sectionId, setSectionId] = useState('ecourse');
  const [subIndex, setSubIndex] = useState(0);
  const [itemTitle, setItemTitle] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemUrl, setItemUrl] = useState('');
  const [itemBusy, setItemBusy] = useState(false);
  const [itemError, setItemError] = useState('');
  const [lastCreatedSectionId, setLastCreatedSectionId] = useState<string | null>(null);

  // Full Access Member Form
  const [memberEmail, setMemberEmail] = useState('');
  const [memberNote, setMemberNote] = useState('');
  const [memberBusy, setMemberBusy] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [memberSuccess, setMemberSuccess] = useState('');

  // Registered Users Directory State
  const [userFilter, setUserFilter] = useState<'all' | 'free' | 'full'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [userBusyUid, setUserBusyUid] = useState<string | null>(null);
  const [userListError, setUserListError] = useState('');
  const [usersRefreshing, setUsersRefreshing] = useState(false);

  // Add / Edit / Delete User Form State
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUserUid, setEditingUserUid] = useState<string | null>(null);
  const [editingUserOrigEmail, setEditingUserOrigEmail] = useState('');
  const [editingUserWasFull, setEditingUserWasFull] = useState(false);
  const [editingUserIsAdmin, setEditingUserIsAdmin] = useState(false);
  const [userFormName, setUserFormName] = useState('');
  const [userFormEmail, setUserFormEmail] = useState('');
  const [userFormAccess, setUserFormAccess] = useState<'free' | 'full'>('free');
  const [userFormProvider, setUserFormProvider] = useState<'google' | 'password'>('password');
  const [userFormVerified, setUserFormVerified] = useState(true);
  const [userFormRole, setUserFormRole] = useState('');
  const [userFormCity, setUserFormCity] = useState('');
  const [userFormPhone, setUserFormPhone] = useState('');
  const [userFormBusy, setUserFormBusy] = useState(false);
  const [userFormError, setUserFormError] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const userFormRef = React.useRef<HTMLFormElement>(null);

  // Consultation Leads State
  const [consultFilter, setConsultFilter] = useState<'all' | ConsultationStatus>('all');
  const [consultSearch, setConsultSearch] = useState('');
  const [consultRefreshing, setConsultRefreshing] = useState(false);
  const [consultBusyId, setConsultBusyId] = useState<string | null>(null);
  const [consultError, setConsultError] = useState('');
  const [confirmDeleteConsultId, setConfirmDeleteConsultId] = useState<string | null>(null);

  async function handleAdminGoogleLogin() {
    setAuthError('');
    setUnauthorizedHost('');
    setCopiedHost(false);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onNotify('Akun Google berhasil terhubung.');
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Login Google dibatalkan.');
      } else if (code === 'auth/unauthorized-domain') {
        setUnauthorizedHost(window.location.hostname || 'domain-ini');
        setAuthError(
          'Domain situs ini perlu didaftarkan sekali di Firebase Console agar login Google diizinkan.'
        );
      } else {
        setAuthError('Gagal masuk menggunakan akun Google. Silakan coba lagi.');
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCopyUnauthorizedHost() {
    if (!unauthorizedHost) return;
    try {
      await navigator.clipboard.writeText(unauthorizedHost);
      setCopiedHost(true);
      setTimeout(() => setCopiedHost(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function handleAdminSignOut() {
    setAuthError('');
    await signOut(auth);
    onNotify('Sesi admin ditutup.');
  }

  function updateLesson(idx: number, patch: Partial<LessonDraft>) {
    setLessons((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  }

  function toggleLessonExpanded(idx: number) {
    setExpandedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  function addLessonDraft() {
    if (lessons.length >= 50) return;
    const inheritedModule = lessons[lessons.length - 1]?.module ?? '';
    const nextIdx = lessons.length;
    setLessons((prev) => [...prev, emptyLesson(inheritedModule)]);
    setExpandedLessons((prev) => new Set(prev).add(nextIdx));
  }

  function removeLessonDraft(idx: number) {
    setLessons((prev) => prev.filter((_, i) => i !== idx));
    setExpandedLessons((prev) => {
      const next = new Set<number>();
      for (const i of prev) {
        if (i < idx) next.add(i);
        else if (i > idx) next.add(i - 1);
      }
      if (next.size === 0) next.add(0);
      return next;
    });
  }

  function moveLessonDraft(idx: number, dir: -1 | 1) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= lessons.length) return;
    setLessons((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
    setExpandedLessons((prev) => {
      const next = new Set(prev);
      const aOpen = prev.has(idx);
      const bOpen = prev.has(targetIdx);
      if (bOpen) next.add(idx);
      else next.delete(idx);
      if (aOpen) next.add(targetIdx);
      else next.delete(targetIdx);
      return next;
    });
  }

  function handleConfirmNewCategory() {
    const clean = newCategoryName.trim();
    if (clean.length < 2 || clean.length > 50) {
      setCourseError('Nama kategori baru harus 2–50 karakter.');
      return;
    }
    setCourseError('');
    const existing = availableCategories.find(
      (cat) => cat.toLowerCase() === clean.toLowerCase()
    );
    const chosen = existing ?? clean;
    if (!existing) {
      setExtraCategories((prev) => [...prev, chosen]);
    }
    setCourseCategory(chosen);
    setNewCategoryName('');
    setAddingCategory(false);
  }

  function startEditCourse(course: CourseItem) {
    setEditingCourseId(course.id);
    setCourseTitle(course.title);
    setCourseCategory(course.category);
    setAddingCategory(false);
    setNewCategoryName('');
    setCourseLevel(course.level);
    setCourseDesc(course.description);
    setLessons(
      course.lessons.length > 0
        ? course.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            minutes: l.minutes,
            module: l.module ?? '',
            youtubeUrl: l.youtubeUrl ?? '',
            paragraph1: l.paragraphs[0] ?? '',
            paragraph2: l.paragraphs[1] ?? '',
            exercise: l.exercise ?? '',
          }))
        : [emptyLesson()]
    );
    setExpandedLessons(new Set([0]));
    setCourseError('');
    setLastCreatedCourseId(null);
    setWasEdited(false);
    setAdminTab('course');
    courseFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cancelEditCourse() {
    setEditingCourseId(null);
    setCourseTitle('');
    setCourseCategory('Desain');
    setAddingCategory(false);
    setNewCategoryName('');
    setCourseLevel('Pemula');
    setCourseDesc('');
    setLessons([emptyLesson()]);
    setExpandedLessons(new Set([0]));
    setCourseError('');
  }

  async function handleSubmitCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setCourseError('');
    setLastCreatedCourseId(null);

    let effectiveCategory = courseCategory;
    if (addingCategory) {
      const clean = newCategoryName.trim();
      if (clean.length < 2 || clean.length > 50) {
        setCourseError('Nama kategori baru harus 2–50 karakter.');
        return;
      }
      const existing = availableCategories.find(
        (cat) => cat.toLowerCase() === clean.toLowerCase()
      );
      effectiveCategory = existing ?? clean;
      if (!existing) {
        setExtraCategories((prev) => [...prev, effectiveCategory]);
      }
      setCourseCategory(effectiveCategory);
      setNewCategoryName('');
      setAddingCategory(false);
    }

    const isEditing = Boolean(editingCourseId);
    setCourseBusy(true);
    try {
      let savedCourse: CourseItem;
      if (editingCourseId) {
        const existingCourse = customCourses.find((c) => c.id === editingCourseId);
        if (!existingCourse) {
          setCourseError('Kursus yang dipilih tidak ditemukan.');
          return;
        }
        savedCourse = await updateFirestoreCourse(editingCourseId, existingCourse, {
          title: courseTitle,
          category: effectiveCategory,
          level: courseLevel,
          description: courseDesc,
          lessons,
        });
      } else {
        savedCourse = await createFirestoreCourse(firebaseUser.uid, {
          title: courseTitle,
          category: effectiveCategory,
          level: courseLevel,
          description: courseDesc,
          lessons,
        });
      }

      await onRefreshCustomContent();
      setEditingCourseId(null);
      setCourseTitle('');
      setCourseCategory('Desain');
      setCourseLevel('Pemula');
      setCourseDesc('');
      setLessons([emptyLesson()]);
      setExpandedLessons(new Set([0]));
      setWasEdited(isEditing);
      setLastCreatedCourseId(savedCourse.id);
      onNotify(
        isEditing
          ? `Kursus "${savedCourse.title}" berhasil diperbarui.`
          : `Kursus "${savedCourse.title}" berhasil ditambahkan ke Semua Kelas.`
      );
    } catch (err) {
      setCourseError(
        err instanceof Error ? err.message : 'Terjadi gangguan saat menyimpan kursus.'
      );
    } finally {
      setCourseBusy(false);
    }
  }

  async function handleDeleteCourse(courseId: string, title: string) {
    if (!firebaseUser || !isAdmin) return;
    try {
      await deleteFirestoreCourse(courseId);
      if (editingCourseId === courseId) {
        cancelEditCourse();
      }
      await onRefreshCustomContent();
      onNotify(`Kursus "${title}" dihapus.`);
    } catch {
      setCourseError('Gagal menghapus kursus.');
    }
  }

  async function handleCreateCatalogItem(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setItemError('');
    setLastCreatedSectionId(null);
    setItemBusy(true);
    try {
      const savedItem = await createFirestoreCatalogItem(firebaseUser.uid, {
        sectionId,
        subIndex,
        title: itemTitle,
        description: itemDesc,
        url: itemUrl,
      });

      await onRefreshCustomContent();
      setItemTitle('');
      setItemDesc('');
      setItemUrl('');
      setLastCreatedSectionId(savedItem.sectionId);
      onNotify(`"${savedItem.title}" ditambahkan ke kategori ${savedItem.sectionName}.`);
    } catch (err) {
      setItemError(
        err instanceof Error ? err.message : 'Terjadi gangguan saat menyimpan item.'
      );
    } finally {
      setItemBusy(false);
    }
  }

  async function handleDeleteCatalogItem(itemId: string, title: string) {
    if (!firebaseUser || !isAdmin) return;
    try {
      await deleteFirestoreCatalogItem(itemId);
      await onRefreshCustomContent();
      onNotify(`Item "${title}" dihapus dari katalog.`);
    } catch {
      setItemError('Gagal menghapus item katalog.');
    }
  }

  async function handleGrantFullAccess(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setMemberError('');
    setMemberSuccess('');
    setMemberBusy(true);
    try {
      const granted = await grantFullAccessMember(
        firebaseUser.uid,
        memberEmail,
        memberNote
      );
      await onRefreshFullAccessMembers();
      setMemberEmail('');
      setMemberNote('');
      setMemberSuccess(`Akses penuh aktif untuk ${granted.email}.`);
      onNotify(`Full Akses diberikan kepada ${granted.email}.`);
    } catch (err) {
      setMemberError(
        err instanceof Error
          ? err.message
          : 'Gagal menambahkan member Full Akses.'
      );
    } finally {
      setMemberBusy(false);
    }
  }

  async function handleRevokeFullAccess(memberItem: FullAccessMemberItem) {
    if (!firebaseUser || !isAdmin) return;
    setMemberError('');
    setMemberSuccess('');
    try {
      await revokeFullAccessMember(memberItem.id);
      await onRefreshFullAccessMembers();
      onNotify(`Full Akses untuk ${memberItem.email} dicabut.`);
    } catch {
      setMemberError('Gagal mencabut status Full Akses.');
    }
  }

  async function handleRefreshUsersList() {
    setUserListError('');
    setUsersRefreshing(true);
    try {
      await Promise.all([
        onRefreshRegisteredUsers(),
        onRefreshFullAccessMembers(),
      ]);
    } catch {
      setUserListError('Gagal memuat ulang data pengguna.');
    } finally {
      setUsersRefreshing(false);
    }
  }

  async function handleQuickGrantUser(userItem: RegisteredUserItem) {
    if (!firebaseUser || !isAdmin) return;
    setUserListError('');
    setUserBusyUid(userItem.uid);
    try {
      await grantFullAccessMember(
        firebaseUser.uid,
        userItem.email,
        'Diaktifkan dari Data Pengguna Admin'
      );
      await Promise.all([
        onRefreshFullAccessMembers(),
        onRefreshRegisteredUsers(),
      ]);
      onNotify(`Full Akses diaktifkan untuk ${userItem.email}.`);
    } catch (err) {
      setUserListError(
        err instanceof Error ? err.message : 'Gagal mengaktifkan Full Akses.'
      );
    } finally {
      setUserBusyUid(null);
    }
  }

  async function handleQuickRevokeUser(userItem: RegisteredUserItem) {
    if (!firebaseUser || !isAdmin) return;
    setUserListError('');
    setUserBusyUid(userItem.uid);
    try {
      const key = await emailToMemberKey(userItem.email);
      await revokeFullAccessMember(key);
      await Promise.all([
        onRefreshFullAccessMembers(),
        onRefreshRegisteredUsers(),
      ]);
      onNotify(`Full Akses untuk ${userItem.email} dikembalikan ke Gratis.`);
    } catch {
      setUserListError('Gagal mencabut status Full Akses.');
    } finally {
      setUserBusyUid(null);
    }
  }

  function openAddUserForm() {
    setEditingUserUid(null);
    setEditingUserOrigEmail('');
    setEditingUserWasFull(false);
    setEditingUserIsAdmin(false);
    setUserFormName('');
    setUserFormEmail('');
    setUserFormAccess('free');
    setUserFormProvider('password');
    setUserFormVerified(true);
    setUserFormRole('');
    setUserFormCity('');
    setUserFormPhone('');
    setUserFormError('');
    setConfirmDeleteUid(null);
    setShowUserForm(true);
    setTimeout(() => {
      userFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  function openEditUserForm(
    userItem: RegisteredUserItem & { isAdminRow: boolean; isFull: boolean }
  ) {
    setEditingUserUid(userItem.uid);
    setEditingUserOrigEmail(userItem.email.trim().toLowerCase());
    setEditingUserWasFull(userItem.isFull);
    setEditingUserIsAdmin(userItem.isAdminRow);
    setUserFormName(userItem.name);
    setUserFormEmail(userItem.email);
    setUserFormAccess(userItem.isFull ? 'full' : 'free');
    setUserFormProvider(userItem.authProvider);
    setUserFormVerified(userItem.emailVerified);
    setUserFormRole(userItem.role);
    setUserFormCity(userItem.city);
    setUserFormPhone(userItem.phone);
    setUserFormError('');
    setConfirmDeleteUid(null);
    setShowUserForm(true);
    setTimeout(() => {
      userFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  function closeUserForm() {
    setShowUserForm(false);
    setEditingUserUid(null);
    setUserFormError('');
  }

  async function handleSubmitUserForm(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setUserFormError('');
    setUserListError('');

    const cleanEmail = userFormEmail.trim().toLowerCase();
    const duplicate = registeredUsers.find(
      (u) =>
        u.email.trim().toLowerCase() === cleanEmail && u.uid !== editingUserUid
    );
    if (duplicate) {
      setUserFormError(
        `Email ${cleanEmail} sudah terdaftar atas nama "${duplicate.name}". Silakan edit data yang ada.`
      );
      return;
    }

    setUserFormBusy(true);
    try {
      const isEditing = Boolean(editingUserUid);
      if (editingUserUid) {
        await updateRegisteredUserByAdmin(editingUserUid, {
          name: userFormName,
          email: editingUserIsAdmin ? editingUserOrigEmail : cleanEmail,
          authProvider: userFormProvider,
          emailVerified: editingUserIsAdmin ? true : userFormVerified,
          role: userFormRole,
          city: userFormCity,
          phone: userFormPhone,
        });
      } else {
        await createRegisteredUserByAdmin({
          name: userFormName,
          email: cleanEmail,
          authProvider: userFormProvider,
          emailVerified: userFormVerified,
          role: userFormRole,
          city: userFormCity,
          phone: userFormPhone,
        });
      }

      if (!editingUserIsAdmin) {
        if (
          isEditing &&
          editingUserWasFull &&
          editingUserOrigEmail &&
          editingUserOrigEmail !== cleanEmail
        ) {
          const oldKey = await emailToMemberKey(editingUserOrigEmail);
          await revokeFullAccessMember(oldKey);
        }

        if (userFormAccess === 'full') {
          await grantFullAccessMember(
            firebaseUser.uid,
            cleanEmail,
            isEditing
              ? 'Diperbarui dari Data Pengguna Admin'
              : 'Ditambahkan dari Data Pengguna Admin'
          );
        } else if (isEditing && editingUserWasFull) {
          const targetKey = await emailToMemberKey(cleanEmail);
          await revokeFullAccessMember(targetKey);
        }
      }

      await Promise.all([
        onRefreshRegisteredUsers(),
        onRefreshFullAccessMembers(),
      ]);
      closeUserForm();
      onNotify(
        isEditing
          ? `Data pengguna "${userFormName.trim()}" berhasil diperbarui.`
          : `Pengguna baru "${userFormName.trim()}" berhasil ditambahkan.`
      );
    } catch (err) {
      setUserFormError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan data pengguna.'
      );
    } finally {
      setUserFormBusy(false);
    }
  }

  async function handleConfirmDeleteUser(
    userItem: RegisteredUserItem & { isFull: boolean }
  ) {
    if (!firebaseUser || !isAdmin) return;
    setUserListError('');
    setUserBusyUid(userItem.uid);
    try {
      await deleteRegisteredUserByAdmin(userItem.uid);
      if (userItem.isFull && userItem.email) {
        const key = await emailToMemberKey(userItem.email);
        await revokeFullAccessMember(key);
      }
      if (editingUserUid === userItem.uid) {
        closeUserForm();
      }
      setConfirmDeleteUid(null);
      await Promise.all([
        onRefreshRegisteredUsers(),
        onRefreshFullAccessMembers(),
      ]);
      onNotify(`Data pengguna "${userItem.name}" dihapus.`);
    } catch (err) {
      setUserListError(
        err instanceof Error ? err.message : 'Gagal menghapus data pengguna.'
      );
    } finally {
      setUserBusyUid(null);
    }
  }

  async function handleRefreshConsultationsList() {
    setConsultError('');
    setConsultRefreshing(true);
    try {
      await onRefreshConsultations();
      onNotify('Daftar konsultasi berhasil dimuat ulang.');
    } catch {
      setConsultError('Gagal memuat ulang daftar konsultasi.');
    } finally {
      setConsultRefreshing(false);
    }
  }

  async function handleChangeConsultStatus(
    lead: ConsultationLeadItem,
    nextStatus: ConsultationStatus
  ) {
    if (!firebaseUser || !isAdmin || lead.status === nextStatus) return;
    setConsultError('');
    setConsultBusyId(lead.id);
    try {
      await updateFirestoreConsultationStatus(lead.id, nextStatus);
      await onRefreshConsultations();
      const labelMap: Record<ConsultationStatus, string> = {
        baru: 'Baru',
        dihubungi: 'Dihubungi',
        selesai: 'Selesai',
      };
      onNotify(`Status konsultasi "${lead.name}" diperbarui menjadi ${labelMap[nextStatus]}.`);
    } catch (err) {
      setConsultError(
        err instanceof Error ? err.message : 'Gagal memperbarui status konsultasi.'
      );
    } finally {
      setConsultBusyId(null);
    }
  }

  async function handleConfirmDeleteConsult(lead: ConsultationLeadItem) {
    if (!firebaseUser || !isAdmin) return;
    setConsultError('');
    setConsultBusyId(lead.id);
    try {
      await deleteFirestoreConsultation(lead.id);
      setConfirmDeleteConsultId(null);
      await onRefreshConsultations();
      onNotify(`Data konsultasi dari "${lead.name}" dihapus.`);
    } catch (err) {
      setConsultError(
        err instanceof Error ? err.message : 'Gagal menghapus data konsultasi.'
      );
    } finally {
      setConsultBusyId(null);
    }
  }

  function getConsultReplyLink(lead: ConsultationLeadItem): {
    type: 'email' | 'wa';
    href: string;
  } | null {
    const contact = lead.contact.trim();
    if (!contact) return null;
    if (contact.includes('@')) {
      const subject = encodeURIComponent(
        `Tindak Lanjut Konsultasi Radena Digital - ${lead.name}`
      );
      const body = encodeURIComponent(
        `Halo ${lead.name},\n\nTerima kasih telah menghubungi Radena Digital terkait layanan ${lead.services.join(', ')}.\n\nSalam hangat,\nTim Radena Digital`
      );
      return {
        type: 'email',
        href: `mailto:${contact}?subject=${subject}&body=${body}`,
      };
    }
    let digits = contact.replace(/\D/g, '');
    if (!digits || digits.length < 7) return null;
    if (digits.startsWith('0')) {
      digits = `62${digits.slice(1)}`;
    }
    const text = encodeURIComponent(
      `Halo ${lead.name}, kami dari tim Radena Digital menindaklanjuti permintaan konsultasi Anda terkait ${lead.services.join(', ')}.`
    );
    return {
      type: 'wa',
      href: `https://wa.me/${digits}?text=${text}`,
    };
  }

  const selectedSectionMeta =
    CATALOG_SECTIONS.find((s) => s.id === sectionId) ?? CATALOG_SECTIONS[0];

  if (!authReady) {
    return (
      <div className="mx-auto grid min-h-[calc(100vh-180px)] w-full max-w-md place-items-center py-8">
        <section className="w-full rounded-2xl border border-[#cfe0f5] bg-white p-8 text-center text-sm text-[#445978] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8]">
          Memeriksa status Panel Admin...
        </section>
      </div>
    );
  }

  if (!firebaseUser || !isAdmin) {
    return (
      <section className="mx-auto grid min-h-[calc(100vh-180px)] w-full max-w-md place-content-center gap-6 py-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wide text-[#8a6100] dark:text-[#facc15]">Manajemen Konten</p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc] sm:text-4xl">
            Panel Admin
          </h1>
          <p className="mt-2 text-sm text-[#445978] dark:text-[#a3bad8]">
            Kelola dan tambahkan kursus interaktif baru maupun tautan eCourse / produk digital sesuai kategorinya.
          </p>
        </div>

        <div className="w-full rounded-2xl border border-[#cfe0f5] bg-white p-6 text-center shadow-xs dark:border-[#21447a] dark:bg-[#0e2244] sm:p-7">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-[#d4e2f4] bg-[#fde7eb] text-[#c8102e] dark:border-[#2b528c] dark:bg-[#17315e] dark:text-[#f49aa8]">
            <KeyRound className="h-5 w-5" />
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
            Masuk sebagai Admin
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
            Masuk menggunakan akun Google Admin yang berwenang untuk mengelola kursus, katalog produk, dan data pengguna di cloud.
          </p>

          {firebaseUser && !isAdmin && (
            <div
              role="alert"
              className="mt-4 grid gap-1.5 rounded-xl border border-[#f7b4be] bg-[#feecef] p-3.5 text-left text-xs text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <p className="font-bold">Akun Google ini belum memiliki izin Admin.</p>
              <p className="break-all text-[11px]">
                Akun saat ini: {firebaseUser.email || 'Tidak tersedia'}
              </p>
              <p className="text-[11px]">
                Silakan keluar dan masuk kembali menggunakan akun Google Admin utama yang terdaftar.
              </p>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-4 grid gap-2.5 rounded-xl border border-[#f7b4be] bg-[#feecef] p-3.5 text-left text-xs text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <p className="font-semibold">{authError}</p>
              {unauthorizedHost && (
                <div className="grid gap-2 border-t border-[#f7b4be] pt-2.5 text-[11px] text-[#1e3a5f] dark:border-rose-800 dark:text-rose-100">
                  <p>
                    Salin domain berikut lalu tambahkan ke{' '}
                    <strong className="text-[#0b1f3f] dark:text-white">
                      Authentication → Settings → Authorized domains
                    </strong>
                    :
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="font-mono-code min-w-0 flex-1 truncate rounded-md border border-[#d4e2f4] bg-white px-2.5 py-1.5 font-semibold text-[#0b1f3f] dark:border-[#2b528c] dark:bg-[#0e2244] dark:text-[#edf3fc]">
                      {unauthorizedHost}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyUnauthorizedHost}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#d4e2f4] bg-white px-2.5 text-[11px] font-bold text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#f49aa8] dark:hover:bg-[#17315e] whitespace-nowrap shrink-0"
                    >
                      {copiedHost ? (
                        <>
                          <Check className="h-3 w-3" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <a
                    href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1 font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                  >
                    Buka Authorized Domains di Firebase Console
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="mt-5 grid gap-2.5">
            {firebaseUser && !isAdmin ? (
              <button
                type="button"
                onClick={handleAdminSignOut}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
              >
                <LogOut className="h-4 w-4" />
                Keluar & Ganti Akun Google
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleAdminGoogleLogin}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4" />
                {authBusy ? 'Menghubungkan Google...' : 'Masuk Admin dengan Google'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShowForgotAdminEmail((prev) => !prev);
                setAdminHintFeedback(null);
              }}
              className="mx-auto mt-1 text-xs font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
            >
              {showForgotAdminEmail ? 'Tutup bantuan Lupa Nama Email' : 'Lupa Nama Email?'}
            </button>
          </div>

          {showForgotAdminEmail && (
            <div className="mt-4 grid gap-3 rounded-xl border border-[#f4d35e] bg-[#f3f7fd] p-4 text-left text-xs text-[#1e3a5f] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#c9d9ee]">
              <div>
                <p className="font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">Lupa Nama Email Admin?</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  Demi keamanan, alamat email Admin tidak ditampilkan secara terbuka. Jika kamu mengingat sebagian huruf awal atau nama depan emailnya, cek kecocokannya di bawah:
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = adminHintQuery.trim().toLowerCase();
                  if (clean.length < 3) {
                    setAdminHintFeedback({
                      matched: false,
                      message: 'Masukkan minimal 3 huruf awal email atau kata kunci yang kamu ingat.',
                    });
                    return;
                  }
                  const [localPart, domainPart = 'gmail.com'] = ADMIN_BOOTSTRAP_EMAIL.split('@');
                  if (localPart.startsWith(clean) || ADMIN_BOOTSTRAP_EMAIL === clean) {
                    const maskedLocal = `${localPart.slice(0, 3)}***${localPart.slice(-2)}`;
                    const maskedDomain = `${domainPart.slice(0, 2)}***.com`;
                    setAdminHintFeedback({
                      matched: true,
                      message: `Cocok! Petunjuk email terdaftar: ${maskedLocal}@${maskedDomain}. Gunakan akun Google tersebut saat masuk.`,
                    });
                  } else {
                    setAdminHintFeedback({
                      matched: false,
                      message: 'Kata kunci tidak cocok dengan akun Admin utama. Coba pilih akun lewat tombol Masuk Google atau cek Firebase Console.',
                    });
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={adminHintQuery}
                  onChange={(e) => setAdminHintQuery(e.target.value)}
                  placeholder="Ketik 3+ huruf awal email..."
                  aria-label="Cek petunjuk nama email admin"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#bcd1ed] bg-white px-3 text-xs text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-lg bg-[#c8102e] px-3 text-[11px] font-bold text-[#facc15] hover:bg-[#9e0b22] whitespace-nowrap shrink-0"
                >
                  Cek Petunjuk
                </button>
              </form>

              {adminHintFeedback && (
                <p
                  role="status"
                  className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${
                    adminHintFeedback.matched
                      ? 'border border-[#c7e2cf] bg-[#eaf6ee] text-[#246047] dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border border-[#f7b4be] bg-[#feecef] text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                  }`}
                >
                  {adminHintFeedback.message}
                </p>
              )}

              <div className="grid gap-1 border-t border-[#f4d35e]/70 pt-2.5 text-[11px] leading-relaxed text-[#445978] dark:border-[#6e5508] dark:text-[#a3bad8]">
                <p>
                  • Atau cari kata kunci <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">Mesin Aset Digital</strong> / <strong className="text-[#0b1f3f] dark:text-[#edf3fc]">firebase</strong> di kotak masuk Gmail kamu.
                </p>
                <p>
                  • Pemilik project juga bisa mengecek daftar akun langsung di{' '}
                  <a
                    href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/users`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                  >
                    Firebase Authentication Users
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto grid w-full max-w-[1160px] gap-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#246047] dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Sesi Admin Aktif · {firebaseUser.email}
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc] sm:text-4xl">
            Kelola Kursus & Katalog
          </h1>
          <p className="mt-1.5 text-sm text-[#445978] dark:text-[#a3bad8]">
            Tambahkan kursus interaktif lengkap dengan materi pelajaran, atau tambahkan eCourse & aset baru ke kategori Produk Digital.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdminSignOut}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] hover:border-[#f7b4be] hover:bg-[#feecef] hover:text-[#c8102e] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-200 whitespace-nowrap shrink-0"
        >
          <LogOut className="h-4 w-4" />
          Keluar Admin
        </button>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Jenis input admin"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#cfe0f5] bg-white p-1.5 w-fit dark:border-[#21447a] dark:bg-[#0e2244]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'course'}
          onClick={() => setAdminTab('course')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'course'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <BookPlus className="h-4 w-4" />
          Input Kursus Interaktif ({customCourses.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'ecourse'}
          onClick={() => setAdminTab('ecourse')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'ecourse'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <FolderPlus className="h-4 w-4" />
          Input Produk ({customCatalogItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'users'}
          onClick={() => setAdminTab('users')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'users'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <Users className="h-4 w-4" />
          Data Pengguna ({registeredUsers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'consultations'}
          onClick={() => setAdminTab('consultations')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'consultations'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          Konsultasi ({consultations.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'members'}
          onClick={() => setAdminTab('members')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'members'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <Crown className="h-4 w-4" />
          Whitelist Full Akses ({fullAccessMembers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'workspace'}
          onClick={() => setAdminTab('workspace')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'workspace'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Ruang Kerja ({workspaceApps.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'promo'}
          onClick={() => setAdminTab('promo')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'promo'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          Promo Medsos (6)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminTab === 'export'}
          onClick={() => setAdminTab('export')}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors whitespace-nowrap ${
            adminTab === 'export'
              ? 'bg-[#c8102e] text-white'
              : 'text-[#445978] hover:bg-[#eef4fc] dark:text-[#a3bad8] dark:hover:bg-[#132b54]'
          }`}
        >
          <FileCode2 className="h-4 w-4" />
          Unduh HTML (1 File)
        </button>
      </div>

      {/* TAB 1: Interactive Course Input */}
      {adminTab === 'course' ? (
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
          <form
            ref={courseFormRef}
            onSubmit={handleSubmitCourse}
            className="scroll-mt-24 grid gap-5 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {editingCourseId
                    ? 'Edit Kursus'
                    : 'Tambah Kursus Baru (Semua Kelas)'}
                </h2>
                <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8]">
                  {editingCourseId
                    ? 'Perbarui judul, kategori, materi pelajaran, atau tautan YouTube kursus terpilih.'
                    : 'Kursus yang disimpan langsung tampil di menu Semua Kelas lengkap dengan pembaca materi dan pelacak progres.'}
                </p>
              </div>
              {editingCourseId && (
                <button
                  type="button"
                  onClick={cancelEditCourse}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3 text-xs font-bold text-[#445978] hover:border-[#e6c656] hover:text-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:border-[#6e5508] dark:hover:text-[#facc15] whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                  Batal edit
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc] sm:col-span-2">
                Judul kursus
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Contoh: Strategi Konten Instagram untuk Kreator"
                  className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                />
              </label>

              <div className="grid gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="course-category-input"
                    className="text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]"
                  >
                    Kategori
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseError('');
                      setAddingCategory((prev) => !prev);
                      setNewCategoryName('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                  >
                    {addingCategory ? 'Pilih dari daftar' : '+ Tambah kategori'}
                  </button>
                </div>

                {addingCategory ? (
                  <div className="flex items-center gap-2">
                    <input
                      id="course-category-input"
                      type="text"
                      minLength={2}
                      maxLength={50}
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleConfirmNewCategory();
                        }
                      }}
                      placeholder="Nama kategori baru"
                      className="h-11 min-w-0 flex-1 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                    />
                    <button
                      type="button"
                      onClick={handleConfirmNewCategory}
                      className="inline-flex h-11 items-center rounded-lg bg-[#c8102e] px-3.5 text-xs font-bold text-white hover:bg-[#a80d26] whitespace-nowrap shrink-0"
                    >
                      Pakai
                    </button>
                  </div>
                ) : (
                  <select
                    id="course-category-input"
                    value={courseCategory}
                    onChange={(e) => {
                      if (e.target.value === '__new__') {
                        setCourseError('');
                        setAddingCategory(true);
                        setNewCategoryName('');
                      } else {
                        setCourseCategory(e.target.value);
                      }
                    }}
                    className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__new__">+ Tambah kategori baru...</option>
                  </select>
                )}
              </div>

              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                Tingkat
                <select
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value)}
                  className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                >
                  <option value="Pemula">Pemula</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Lanjutan">Lanjutan</option>
                </select>
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc] sm:col-span-2">
                Deskripsi singkat
                <textarea
                  required
                  minLength={10}
                  maxLength={300}
                  rows={2}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="Ringkas manfaat utama kursus ini dalam 1–2 kalimat."
                  className="rounded-lg border border-[#bcd1ed] bg-white p-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                />
              </label>
            </div>

            {/* Lessons builder */}
            <div className="grid gap-3 border-t border-[#cfe0f5] pt-5 dark:border-[#21447a]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                    Daftar Materi / Pelajaran ({lessons.length}/50)
                  </h3>
                  <p className="text-[11px] text-[#445978] dark:text-[#a3bad8]">
                    Semua materi di bawah ini tergabung dalam kursus di atas. Kamu juga bisa mengelompokkannya per Bab/Modul.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {lessons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (expandedLessons.size === lessons.length) {
                          setExpandedLessons(new Set());
                        } else {
                          setExpandedLessons(new Set(lessons.map((_, i) => i)));
                        }
                      }}
                      className="inline-flex h-9 items-center rounded-lg border border-[#cfe0f5] bg-white px-2.5 text-[11px] font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e] whitespace-nowrap"
                    >
                      {expandedLessons.size === lessons.length ? 'Ringkas semua' : 'Buka semua'}
                    </button>
                  )}
                  {lessons.length < 50 && (
                    <button
                      type="button"
                      onClick={addLessonDraft}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-3 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#332418] whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
                      Tambah materi
                    </button>
                  )}
                </div>
              </div>

              <datalist id="course-module-options">
                {lessonModuleSuggestions.map((mod) => (
                  <option key={mod} value={mod} />
                ))}
              </datalist>

              {lessons.map((lesson, idx) => {
                const isExpanded = expandedLessons.has(idx);
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#cfe0f5] bg-[#eef4fc] overflow-hidden dark:border-[#21447a] dark:bg-[#132b54]"
                  >
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleLessonExpanded(idx)}
                        aria-expanded={isExpanded}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span className="font-mono-code rounded bg-[#fde7eb] px-2 py-0.5 text-[11px] font-bold text-[#c8102e] dark:bg-[#17315e] dark:text-[#f49aa8] shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                            {lesson.title.trim() || `Materi ke-${idx + 1}`}
                          </span>
                          <span className="block truncate text-[11px] text-[#445978] dark:text-[#a3bad8]">
                            {lesson.module.trim() ? `${lesson.module.trim()} · ` : ''}
                            {lesson.minutes} menit
                            {lesson.youtubeUrl.trim() ? ' · Video' : ''}
                          </span>
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#445978] dark:text-[#a3bad8]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[#445978] dark:text-[#a3bad8]" />
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {lessons.length > 1 && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveLessonDraft(idx, -1)}
                              aria-label={`Pindah materi ${idx + 1} ke atas`}
                              className="inline-grid h-7 w-7 place-items-center rounded border border-[#cfe0f5] bg-white text-[#445978] hover:text-[#0b1f3f] disabled:opacity-35 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]"
                            >
                              <ChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === lessons.length - 1}
                              onClick={() => moveLessonDraft(idx, 1)}
                              aria-label={`Pindah materi ${idx + 1} ke bawah`}
                              className="inline-grid h-7 w-7 place-items-center rounded border border-[#cfe0f5] bg-white text-[#445978] hover:text-[#0b1f3f] disabled:opacity-35 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]"
                            >
                              <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeLessonDraft(idx)}
                              aria-label={`Hapus materi ${idx + 1}`}
                              className="inline-grid h-7 w-7 place-items-center rounded border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="grid gap-3 border-t border-[#cfe0f5] p-4 dark:border-[#21447a]">
                        <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
                          <input
                            type="text"
                            required
                            value={lesson.title}
                            onChange={(e) => updateLesson(idx, { title: e.target.value })}
                            placeholder="Judul pelajaran (mis. Pengenalan HTML & Struktur)"
                            className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                          />
                          <input
                            type="number"
                            required
                            min={1}
                            max={180}
                            value={lesson.minutes}
                            onChange={(e) =>
                              updateLesson(idx, { minutes: Number(e.target.value) || 5 })
                            }
                            aria-label="Durasi menit"
                            className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] tabular-nums focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="grid gap-1">
                            <label className="text-[11px] font-semibold text-[#445978] dark:text-[#a3bad8]">
                              Kelompok / Bab (opsional)
                            </label>
                            <input
                              type="text"
                              list="course-module-options"
                              maxLength={60}
                              value={lesson.module}
                              onChange={(e) => updateLesson(idx, { module: e.target.value })}
                              placeholder="Contoh: Bab 1 · Dasar Website"
                              className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                            />
                          </div>

                          <div className="grid gap-1">
                            <label className="text-[11px] font-semibold text-[#445978] dark:text-[#a3bad8]">
                              Link YouTube materi (opsional)
                            </label>
                            <input
                              type="url"
                              value={lesson.youtubeUrl}
                              onChange={(e) => updateLesson(idx, { youtubeUrl: e.target.value })}
                              placeholder="https://www.youtube.com/watch?v=..."
                              className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                            />
                          </div>
                        </div>

                        <textarea
                          required={!lesson.youtubeUrl.trim()}
                          rows={2}
                          value={lesson.paragraph1}
                          onChange={(e) => updateLesson(idx, { paragraph1: e.target.value })}
                          placeholder="Materi / ringkasan utama (wajib jika tanpa link YouTube)"
                          className="rounded-lg border border-[#bcd1ed] bg-white p-2.5 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                        />

                        <textarea
                          rows={2}
                          value={lesson.paragraph2}
                          onChange={(e) => updateLesson(idx, { paragraph2: e.target.value })}
                          placeholder="Paragraf materi lanjutan / catatan praktik (opsional)"
                          className="rounded-lg border border-[#bcd1ed] bg-white p-2.5 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                        />

                        <input
                          type="text"
                          value={lesson.exercise}
                          onChange={(e) => updateLesson(idx, { exercise: e.target.value })}
                          placeholder="Latihan singkat untuk pembaca (opsional)"
                          className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {lessons.length < 50 && (
                <button
                  type="button"
                  onClick={addLessonDraft}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#e6c656] bg-[#eef4fc] text-xs font-bold text-[#c8102e] hover:border-[#c8102e] hover:bg-[#fde7eb] dark:border-[#6e5508] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:border-[#facc15] dark:hover:bg-[#17315e]"
                >
                  <Plus className="h-4 w-4 text-[#8a6100] dark:text-[#facc15]" />
                  Tambah materi ke-{lessons.length + 1}
                </button>
              )}
            </div>

            {courseError && (
              <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                {courseError}
              </p>
            )}

            {lastCreatedCourseId && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#eaf6ee] px-4 py-3 text-xs font-bold text-[#246047] dark:border dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  {wasEdited ? 'Perubahan kursus berhasil disimpan!' : 'Kursus berhasil disimpan!'}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCourse(lastCreatedCourseId)}
                  className="inline-flex items-center gap-1 underline"
                >
                  Lihat di Semua Kelas
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={courseBusy}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
              >
                <BookPlus className="h-4 w-4" />
                {courseBusy
                  ? 'Menyimpan...'
                  : editingCourseId
                    ? 'Simpan Perubahan Kursus'
                    : 'Simpan & Terbitkan Kursus'}
              </button>
              {editingCourseId && (
                <button
                  type="button"
                  onClick={cancelEditCourse}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e] whitespace-nowrap"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          {/* List of Admin-Created Interactive Courses */}
          <div className="grid gap-3 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                Daftar Kursus ({customCourses.length})
              </h3>
              {editingCourseId && (
                <button
                  type="button"
                  onClick={cancelEditCourse}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#c8102e] px-2.5 text-xs font-bold text-white hover:bg-[#a80d26] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5 text-[#facc15]" />
                  Buat Kursus Baru
                </button>
              )}
            </div>
            {customCourses.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                Belum ada kursus yang diinput. Kursus yang kamu tambahkan lewat formulir di samping akan langsung muncul di sini dan di halaman Semua Kelas.
              </p>
            ) : (
              <div className="grid gap-2.5">
                {customCourses.map((course) => {
                  const isBeingEdited = editingCourseId === course.id;
                  return (
                    <div
                      key={course.id}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                        isBeingEdited
                          ? 'border-[#c8102e] bg-[#fde7eb] dark:border-[#facc15] dark:bg-[#17315e]'
                          : 'border-[#cfe0f5] bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#8a6100] dark:text-[#facc15]">
                          {course.category} · {course.lessons.length} pelajaran
                        </p>
                        <p className="mt-0.5 truncate text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                          {course.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenCourse(course.id)}
                          className="inline-flex h-8 items-center rounded-lg border border-[#cfe0f5] bg-white px-2.5 text-xs font-bold text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#f49aa8] dark:hover:bg-[#17315e]"
                        >
                          Buka
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditCourse(course)}
                          aria-label={`Edit ${course.title}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-2.5 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#332418]"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course.id, course.title)}
                          aria-label={`Hapus ${course.title}`}
                          className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'ecourse' ? (
        /* TAB 2: Categorized eCourse / Digital Catalog Item Input */
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-start">
          <form
            onSubmit={handleCreateCatalogItem}
            className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <div>
              <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                Tambah eCourse / Item Produk Digital
              </h2>
              <p className="mt-1 text-xs text-[#445978] dark:text-[#a3bad8]">
                Cocok untuk menambahkan tautan eCourse (Google Drive, Notion, halaman kelas), web tools, eBook, atau aset desain ke kategori tertentu.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                Kategori utama
                <select
                  value={sectionId}
                  onChange={(e) => {
                    setSectionId(e.target.value);
                    setSubIndex(0);
                  }}
                  className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                >
                  {CATALOG_SECTIONS.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                Sub-kategori
                <select
                  value={subIndex}
                  onChange={(e) => setSubIndex(Number(e.target.value))}
                  className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                >
                  {selectedSectionMeta.subs.map((sub, idx) => (
                    <option key={sub} value={idx}>
                      {sub}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Judul item / eCourse
              <input
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder="Contoh: Meta Ads Mastery 2026"
                className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Deskripsi singkat
              <textarea
                required
                minLength={10}
                maxLength={350}
                rows={3}
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                placeholder="Jelaskan isi materi, format folder, atau kegunaan produk ini."
                className="rounded-lg border border-[#bcd1ed] bg-white p-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Tautan sumber (URL https://)
              <input
                type="url"
                required
                value={itemUrl}
                onChange={(e) => setItemUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            {itemError && (
              <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                {itemError}
              </p>
            )}

            {lastCreatedSectionId && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#eaf6ee] px-4 py-3 text-xs font-bold text-[#246047] dark:border dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Item ditambahkan ke kategori!
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCatalogSection(lastCreatedSectionId)}
                  className="inline-flex items-center gap-1 underline"
                >
                  Lihat di Produk Digital
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={itemBusy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60"
            >
              <FolderPlus className="h-4 w-4" />
              {itemBusy ? 'Menyimpan item...' : 'Tambahkan ke Kategori'}
            </button>
          </form>

          {/* List of Admin-Created Catalog Items */}
          <div className="grid gap-3 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
            <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
              Item Tambahan Admin ({customCatalogItems.length})
            </h3>
            {customCatalogItems.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                Belum ada item katalog tambahan. Setiap item yang kamu input akan langsung muncul di kategori terkait pada menu Produk Digital.
              </p>
            ) : (
              <div className="grid gap-2.5">
                {customCatalogItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-3.5 dark:border-[#21447a] dark:bg-[#132b54]"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#8a6100] dark:text-[#facc15]">
                        {item.sectionName} · {item.subName}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                        {item.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={getSafeHref(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Buka ${item.title}`}
                        className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#fde7eb] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#17315e]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteCatalogItem(item.id, item.title)}
                        aria-label={`Hapus ${item.title}`}
                        className="inline-grid h-8 w-8 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'users' ? (
        /* TAB 3: Registered Verified Users Directory (Gratis vs Full Akses) */
        (() => {
          const fullAccessEmailSet = new Set(
            fullAccessMembers.map((m) => m.email.trim().toLowerCase())
          );
          const enrichedUsers = registeredUsers.map((u) => {
            const cleanEmail = u.email.trim().toLowerCase();
            const isAdminRow = cleanEmail === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();
            const isFull = isAdminRow || fullAccessEmailSet.has(cleanEmail);
            return { ...u, isAdminRow, isFull };
          });
          const freeCount = enrichedUsers.filter((u) => !u.isFull).length;
          const fullCount = enrichedUsers.filter((u) => u.isFull).length;
          const q = userSearch.trim().toLowerCase();
          const filteredUsers = enrichedUsers.filter((u) => {
            if (userFilter === 'free' && u.isFull) return false;
            if (userFilter === 'full' && !u.isFull) return false;
            if (!q) return true;
            return (
              u.name.toLowerCase().includes(q) ||
              u.email.toLowerCase().includes(q) ||
              u.city.toLowerCase().includes(q) ||
              u.role.toLowerCase().includes(q)
            );
          });

          return (
            <div className="grid gap-6">
              {/* Summary Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                  <p className="text-xs font-bold text-[#445978] dark:text-[#a3bad8]">Total Terdaftar &amp; Aktif</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#0b1f3f] tabular-nums dark:text-[#edf3fc]">
                    {enrichedUsers.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                  <p className="text-xs font-bold text-[#246047] dark:text-emerald-300">Pengguna Gratis</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#246047] tabular-nums dark:text-emerald-300">
                    {freeCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 dark:border-[#6e5508] dark:bg-[#17253e]">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8a6100] dark:text-[#facc15]">
                    <Crown className="h-3.5 w-3.5" />
                    Member Full Akses
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#c8102e] tabular-nums dark:text-[#edf3fc]">
                    {fullCount}
                  </p>
                </div>
              </div>

              {/* Add / Edit User Form */}
              {showUserForm && (
                <form
                  ref={userFormRef}
                  onSubmit={handleSubmitUserForm}
                  className="scroll-mt-24 grid gap-4 rounded-2xl border border-[#e6c656] bg-white p-5 dark:border-[#6e5508] dark:bg-[#0e2244] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                        {editingUserUid ? 'Edit Data Pengguna' : 'Tambah Pengguna Baru'}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                        {editingUserUid
                          ? 'Perbarui nama, email, profil, metode masuk, atau status paket pengguna.'
                          : 'Tambahkan data pengguna baru ke direktori Admin sekaligus tentukan paket Gratis atau Full Akses.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeUserForm}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3 text-xs font-bold text-[#445978] hover:text-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:text-[#facc15] whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" />
                      Tutup
                    </button>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Nama lengkap
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={userFormName}
                        onChange={(e) => setUserFormName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                      />
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Alamat email
                      <input
                        type="email"
                        required
                        maxLength={120}
                        disabled={editingUserIsAdmin}
                        value={userFormEmail}
                        onChange={(e) => setUserFormEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none disabled:bg-[#eef4fc] disabled:text-[#445978] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15] dark:disabled:bg-[#091933] dark:disabled:text-[#6f86a6]"
                      />
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Paket akses
                      <select
                        disabled={editingUserIsAdmin}
                        value={editingUserIsAdmin ? 'full' : userFormAccess}
                        onChange={(e) =>
                          setUserFormAccess(e.target.value === 'full' ? 'full' : 'free')
                        }
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none disabled:bg-[#eef4fc] disabled:text-[#445978] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15] dark:disabled:bg-[#091933] dark:disabled:text-[#6f86a6]"
                      >
                        <option value="free">Gratis</option>
                        <option value="full">Full Akses</option>
                      </select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Metode login
                      <select
                        value={userFormProvider}
                        onChange={(e) =>
                          setUserFormProvider(
                            e.target.value === 'google' ? 'google' : 'password'
                          )
                        }
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                      >
                        <option value="password">Email &amp; Password</option>
                        <option value="google">Google</option>
                      </select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Status verifikasi email
                      <select
                        disabled={editingUserIsAdmin}
                        value={userFormVerified ? 'verified' : 'pending'}
                        onChange={(e) =>
                          setUserFormVerified(e.target.value === 'verified')
                        }
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none disabled:bg-[#eef4fc] disabled:text-[#445978] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:focus:border-[#facc15] dark:disabled:bg-[#091933] dark:disabled:text-[#6f86a6]"
                      >
                        <option value="verified">Aktif (Terverifikasi)</option>
                        <option value="pending">Belum Aktivasi</option>
                      </select>
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      No. HP / WhatsApp (opsional)
                      <input
                        type="text"
                        maxLength={20}
                        value={userFormPhone}
                        onChange={(e) => setUserFormPhone(e.target.value)}
                        placeholder="08123456789"
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                      />
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Peran / Profesi (opsional)
                      <input
                        type="text"
                        maxLength={60}
                        value={userFormRole}
                        onChange={(e) => setUserFormRole(e.target.value)}
                        placeholder="Contoh: Kreator Konten / UMKM"
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                      />
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc] sm:col-span-2">
                      Kota / Domisili (opsional)
                      <input
                        type="text"
                        maxLength={60}
                        value={userFormCity}
                        onChange={(e) => setUserFormCity(e.target.value)}
                        placeholder="Contoh: Bandung"
                        className="h-10 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                      />
                    </label>
                  </div>

                  {userFormError && (
                    <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                      {userFormError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="submit"
                      disabled={userFormBusy}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
                    >
                      <UserPlus className="h-4 w-4 text-[#facc15]" />
                      {userFormBusy
                        ? 'Menyimpan...'
                        : editingUserUid
                          ? 'Simpan Perubahan'
                          : 'Tambah Pengguna'}
                    </button>
                    <button
                      type="button"
                      onClick={closeUserForm}
                      className="inline-flex h-10 items-center rounded-lg border border-[#cfe0f5] bg-white px-4 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-[#17315e] whitespace-nowrap"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}

              {/* Filter + Search Bar */}
              <div className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Daftar Pengguna Terverifikasi
                    </h2>
                    <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                      Semua akun yang sudah melewati aktivasi email, login Google, atau ditambahkan admin tercatat di sini.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={openAddUserForm}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#c8102e] px-3.5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-[#facc15]" />
                      Tambah Pengguna
                    </button>

                    <button
                      type="button"
                      onClick={handleRefreshUsersList}
                      disabled={usersRefreshing}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e] whitespace-nowrap"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${usersRefreshing ? 'animate-spin' : ''}`} />
                      {usersRefreshing ? 'Memuat...' : 'Muat ulang'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#cfe0f5] pt-4 dark:border-[#21447a]">
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-1 dark:border-[#21447a] dark:bg-[#132b54]">
                    {(
                      [
                        { id: 'all', label: `Semua (${enrichedUsers.length})` },
                        { id: 'free', label: `Gratis (${freeCount})` },
                        { id: 'full', label: `Full Akses (${fullCount})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setUserFilter(tab.id)}
                        className={`h-8 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                          userFilter === tab.id
                            ? 'bg-white text-[#c8102e] shadow-xs dark:bg-[#0e2244] dark:text-[#facc15]'
                            : 'text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3 focus-within:border-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:focus-within:border-[#facc15] sm:w-72">
                    <Search className="h-4 w-4 shrink-0 text-[#5a7191] dark:text-[#6f86a6]" />
                    <input
                      type="search"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="w-full min-w-0 bg-transparent text-xs text-[#0b1f3f] placeholder:text-[#5a7191] focus:outline-none dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6]"
                    />
                  </div>
                </div>

                {userListError && (
                  <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                    {userListError}
                  </p>
                )}

                {filteredUsers.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#cfe0f5] bg-[#eef4fc] px-5 py-10 text-center text-xs text-[#445978] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8]">
                    {enrichedUsers.length === 0
                      ? 'Belum ada data pengguna terverifikasi yang tersimpan di cloud.'
                      : 'Tidak ada pengguna yang cocok dengan filter atau pencarian saat ini.'}
                  </div>
                ) : (
                  <div className="grid gap-2.5">
                    {filteredUsers.map((u) => {
                      const joinedStr = u.createdAtMs
                        ? new Date(u.createdAtMs).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Baru';
                      const isRowBusy = userBusyUid === u.uid;
                      const isConfirmingDelete = confirmDeleteUid === u.uid;

                      return (
                        <div
                          key={u.uid}
                          className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                            editingUserUid === u.uid
                              ? 'border-[#c8102e] bg-[#fde7eb] dark:border-[#facc15] dark:bg-[#17315e]'
                              : 'border-[#cfe0f5] bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#132b54]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                                {u.name}
                              </span>
                              <span aria-hidden="true" className="text-[#5a7191] dark:text-[#6f86a6]">·</span>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  u.emailVerified ? 'text-[#246047] dark:text-emerald-300' : 'text-[#8a6100] dark:text-[#facc15]'
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {u.emailVerified ? 'Aktif' : 'Belum Aktivasi'} ({u.authProvider === 'google' ? 'Google' : 'Email'})
                              </span>
                              <span aria-hidden="true" className="text-[#5a7191] dark:text-[#6f86a6]">·</span>
                              {u.isAdminRow ? (
                                <span className="font-bold text-[#c8102e] dark:text-[#f49aa8]">Admin</span>
                              ) : u.isFull ? (
                                <span className="inline-flex items-center gap-1 font-bold text-[#8a6100] dark:text-[#facc15]">
                                  <Crown className="h-3.5 w-3.5" />
                                  Full Akses
                                </span>
                              ) : (
                                <span className="font-bold text-[#445978] dark:text-[#a3bad8]">Gratis</span>
                              )}
                            </div>

                            <p className="mt-1 break-all text-xs font-semibold text-[#1e3a5f] dark:text-[#c9d9ee]">
                              {u.email}
                            </p>

                            <p className="mt-1 text-[11px] text-[#445978] tabular-nums dark:text-[#a3bad8]">
                              Daftar {joinedStr} · {u.completedLessonsCount} materi selesai
                              {u.role ? ` · ${u.role}` : ''}
                              {u.city ? ` · ${u.city}` : ''}
                              {u.phone ? ` · ${u.phone}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {!u.isAdminRow &&
                              (u.isFull ? (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleQuickRevokeUser(u)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-white px-3 text-xs font-bold text-[#c8102e] hover:bg-[#feecef] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50 whitespace-nowrap"
                                >
                                  {isRowBusy ? 'Memproses...' : 'Kembalikan ke Gratis'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleQuickGrantUser(u)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#c8102e] px-3 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
                                >
                                  <Crown className="h-3.5 w-3.5 text-[#facc15]" />
                                  {isRowBusy ? 'Memproses...' : 'Aktifkan Full Akses'}
                                </button>
                              ))}

                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => openEditUserForm(u)}
                              aria-label={`Edit ${u.name}`}
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#f4d35e] bg-[#fefce8] px-2.5 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] disabled:opacity-60 dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15] dark:hover:bg-[#332418] whitespace-nowrap"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>

                            {!u.isAdminRow &&
                              (isConfirmingDelete ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isRowBusy}
                                    onClick={() => handleConfirmDeleteUser(u)}
                                    className="inline-flex h-9 items-center rounded-lg bg-[#c8102e] px-2.5 text-xs font-bold text-white hover:bg-[#771e38] disabled:opacity-60 whitespace-nowrap"
                                  >
                                    {isRowBusy ? '...' : 'Yakin hapus'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isRowBusy}
                                    onClick={() => setConfirmDeleteUid(null)}
                                    className="inline-flex h-9 items-center rounded-lg border border-[#cfe0f5] bg-white px-2.5 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:bg-[#132b54] whitespace-nowrap"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => setConfirmDeleteUid(u.uid)}
                                  aria-label={`Hapus ${u.name}`}
                                  title="Hapus pengguna"
                                  className="inline-grid h-9 w-9 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()
      ) : adminTab === 'consultations' ? (
        /* TAB: Consultation Inbox */
        (() => {
          const baruCount = consultations.filter((c) => c.status === 'baru').length;
          const contactedCount = consultations.filter((c) => c.status === 'dihubungi').length;
          const doneCount = consultations.filter((c) => c.status === 'selesai').length;
          const q = consultSearch.trim().toLowerCase();
          const filteredConsults = consultations.filter((c) => {
            if (consultFilter !== 'all' && c.status !== consultFilter) return false;
            if (!q) return true;
            return (
              c.name.toLowerCase().includes(q) ||
              c.business.toLowerCase().includes(q) ||
              c.contact.toLowerCase().includes(q) ||
              c.services.join(' ').toLowerCase().includes(q) ||
              c.notes.toLowerCase().includes(q)
            );
          });

          const statusMeta: Record<
            ConsultationStatus,
            { label: string; colorClass: string }
          > = {
            baru: {
              label: 'Baru',
              colorClass: 'text-[#c8102e] dark:text-[#facc15]',
            },
            dihubungi: {
              label: 'Dihubungi',
              colorClass: 'text-[#8a6100] dark:text-amber-300',
            },
            selesai: {
              label: 'Selesai',
              colorClass: 'text-[#246047] dark:text-emerald-300',
            },
          };

          return (
            <div className="grid gap-6">
              {/* Summary Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                  <p className="text-xs font-bold text-[#445978] dark:text-[#a3bad8]">
                    Total Konsultasi Masuk
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#0b1f3f] tabular-nums dark:text-[#edf3fc]">
                    {consultations.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#f4d35e] bg-[#fefce8] p-5 dark:border-[#6e5508] dark:bg-[#17253e]">
                  <p className="text-xs font-bold text-[#8a6100] dark:text-[#facc15]">
                    Baru / Perlu Dihubungi
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#c8102e] tabular-nums dark:text-[#edf3fc]">
                    {baruCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                  <p className="text-xs font-bold text-[#246047] dark:text-emerald-300">
                    Konsultasi Selesai
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#246047] tabular-nums dark:text-emerald-300">
                    {doneCount}
                  </p>
                </div>
              </div>

              {/* Filter + Search + List */}
              <div className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Kotak Masuk Konsultasi Beranda
                    </h2>
                    <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                      Setiap pengunjung yang mengisi formulir Pembuat Ringkasan Konsultasi di beranda otomatis tercatat di sini agar bisa langsung ditindaklanjuti.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefreshConsultationsList}
                    disabled={consultRefreshing}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3 text-xs font-bold text-[#c8102e] hover:bg-[#fef08a] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#17315e] whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${consultRefreshing ? 'animate-spin' : ''}`}
                    />
                    {consultRefreshing ? 'Memuat...' : 'Muat ulang'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#cfe0f5] pt-4 dark:border-[#21447a]">
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-1 dark:border-[#21447a] dark:bg-[#132b54]">
                    {(
                      [
                        { id: 'all', label: `Semua (${consultations.length})` },
                        { id: 'baru', label: `Baru (${baruCount})` },
                        { id: 'dihubungi', label: `Dihubungi (${contactedCount})` },
                        { id: 'selesai', label: `Selesai (${doneCount})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setConsultFilter(tab.id)}
                        className={`h-8 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                          consultFilter === tab.id
                            ? 'bg-white text-[#c8102e] shadow-xs dark:bg-[#0e2244] dark:text-[#facc15]'
                            : 'text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-[#bcd1ed] bg-[#eef4fc] px-3 focus-within:border-[#c8102e] dark:border-[#21447a] dark:bg-[#132b54] dark:focus-within:border-[#facc15] sm:w-72">
                    <Search className="h-4 w-4 shrink-0 text-[#5a7191] dark:text-[#6f86a6]" />
                    <input
                      type="search"
                      value={consultSearch}
                      onChange={(e) => setConsultSearch(e.target.value)}
                      placeholder="Cari nama, usaha, kontak, layanan..."
                      className="w-full min-w-0 bg-transparent text-xs text-[#0b1f3f] placeholder:text-[#5a7191] focus:outline-none dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6]"
                    />
                  </div>
                </div>

                {consultError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                  >
                    {consultError}
                  </p>
                )}

                {filteredConsults.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#cfe0f5] bg-[#eef4fc] px-5 py-10 text-center text-xs text-[#445978] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8]">
                    {consultations.length === 0
                      ? 'Belum ada pengajuan konsultasi masuk dari formulir beranda.'
                      : 'Tidak ada data konsultasi yang cocok dengan filter atau pencarian saat ini.'}
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {filteredConsults.map((lead) => {
                      const createdStr = lead.createdAtMs
                        ? new Date(lead.createdAtMs).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Baru saja';
                      const isRowBusy = consultBusyId === lead.id;
                      const isConfirmingDelete = confirmDeleteConsultId === lead.id;
                      const reply = getConsultReplyLink(lead);
                      const meta = statusMeta[lead.status];

                      return (
                        <article
                          key={lead.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-4 dark:border-[#21447a] dark:bg-[#132b54] lg:flex-row lg:items-start"
                        >
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                                {lead.name}
                              </span>
                              {lead.business && (
                                <>
                                  <span aria-hidden="true" className="text-[#5a7191] dark:text-[#6f86a6]">
                                    ·
                                  </span>
                                  <span className="font-semibold text-[#1e3a5f] dark:text-[#c9d9ee]">
                                    {lead.business}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true" className="text-[#5a7191] dark:text-[#6f86a6]">
                                ·
                              </span>
                              <span className={`font-bold ${meta.colorClass}`}>
                                Status: {meta.label}
                              </span>
                            </div>

                            <p className="break-all text-xs font-semibold text-[#c8102e] dark:text-[#facc15]">
                              {lead.contact}
                            </p>

                            <p className="text-[11px] text-[#445978] tabular-nums dark:text-[#a3bad8]">
                              Masuk {createdStr} · {lead.stage || 'Umum'}
                            </p>

                            <p className="text-xs text-[#1e3a5f] dark:text-[#c9d9ee]">
                              <span className="font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                                Layanan:{' '}
                              </span>
                              {lead.services.length > 0
                                ? lead.services.join(' · ')
                                : 'Konsultasi Umum Digital'}
                            </p>

                            {lead.notes && (
                              <p className="rounded-lg border border-[#cfe0f5] bg-white px-3 py-2 text-xs leading-relaxed text-[#1e3a5f] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#c9d9ee]">
                                “{lead.notes}”
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              aria-label={`Ubah status ${lead.name}`}
                              disabled={isRowBusy}
                              value={lead.status}
                              onChange={(e) =>
                                handleChangeConsultStatus(
                                  lead,
                                  e.target.value as ConsultationStatus
                                )
                              }
                              className="h-9 rounded-lg border border-[#bcd1ed] bg-white px-2.5 text-xs font-bold text-[#0b1f3f] focus:border-[#c8102e] focus:outline-none disabled:opacity-60 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc] dark:focus:border-[#facc15]"
                            >
                              <option value="baru">Baru</option>
                              <option value="dihubungi">Dihubungi</option>
                              <option value="selesai">Selesai</option>
                            </select>

                            {reply && (
                              <a
                                href={reply.href}
                                target={reply.type === 'wa' ? '_blank' : undefined}
                                rel={reply.type === 'wa' ? 'noopener noreferrer' : undefined}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#c8102e] px-3 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] whitespace-nowrap"
                              >
                                {reply.type === 'wa' ? (
                                  <MessageCircle className="h-3.5 w-3.5 text-[#facc15]" />
                                ) : (
                                  <Mail className="h-3.5 w-3.5 text-[#facc15]" />
                                )}
                                {reply.type === 'wa' ? 'Balas WA' : 'Balas Email'}
                              </a>
                            )}

                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => handleConfirmDeleteConsult(lead)}
                                  className="inline-flex h-9 items-center rounded-lg bg-[#c8102e] px-2.5 text-xs font-bold text-white hover:bg-[#771e38] disabled:opacity-60 whitespace-nowrap"
                                >
                                  {isRowBusy ? '...' : 'Yakin hapus'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => setConfirmDeleteConsultId(null)}
                                  className="inline-flex h-9 items-center rounded-lg border border-[#cfe0f5] bg-white px-2.5 text-xs font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8] dark:hover:bg-[#132b54] whitespace-nowrap"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() => setConfirmDeleteConsultId(lead.id)}
                                aria-label={`Hapus konsultasi ${lead.name}`}
                                title="Hapus konsultasi"
                                className="inline-grid h-9 w-9 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()
      ) : adminTab === 'members' ? (
        /* TAB 4: Full Access Member Whitelist */
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
          <form
            onSubmit={handleGrantFullAccess}
            className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <div>
              <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                Aktifkan Member Full Akses
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                Masukkan email pembeli yang sudah menyelesaikan pembayaran di Lynk.id. Saat pembeli masuk menggunakan email tersebut (baik Google maupun Email teraktivasi), seluruh kelas dan 9 kategori Produk Digital otomatis terbuka.
              </p>
            </div>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Email Pembeli
              <input
                type="email"
                required
                maxLength={120}
                value={memberEmail}
                onChange={(e) => {
                  setMemberEmail(e.target.value);
                  setMemberError('');
                  setMemberSuccess('');
                }}
                placeholder="pembeli@gmail.com"
                className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Catatan pesanan (opsional)
              <input
                type="text"
                maxLength={140}
                value={memberNote}
                onChange={(e) => setMemberNote(e.target.value)}
                placeholder="Contoh: Order Lynk.id #1024 - Paket Full Akses"
                className="h-11 rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            {memberError && (
              <p role="alert" className="rounded-lg bg-[#feecef] px-3 py-2 text-xs font-medium text-[#c8102e] dark:border dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                {memberError}
              </p>
            )}

            {memberSuccess && (
              <div className="flex items-center gap-2 rounded-xl bg-[#eaf6ee] px-4 py-3 text-xs font-bold text-[#246047] dark:border dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{memberSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={memberBusy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#a80d26] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4 text-[#facc15]" />
              {memberBusy ? 'Mengaktifkan...' : 'Aktifkan Full Akses'}
            </button>
          </form>

          <div className="grid gap-3 rounded-2xl border border-[#cfe0f5] bg-white p-5 dark:border-[#21447a] dark:bg-[#0e2244]">
            <h3 className="text-base font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
              Daftar Whitelist Full Akses ({fullAccessMembers.length})
            </h3>
            {fullAccessMembers.length === 0 ? (
              <p className="text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                Belum ada email pembeli yang ditambahkan. Pengguna yang mendaftar gratis tanpa email di daftar ini hanya bisa mengakses E-Course KELAS EDITING TIKTOK dan 3 kategori Produk Digital gratis.
              </p>
            ) : (
              <div className="grid gap-2.5">
                {fullAccessMembers.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-3.5 dark:border-[#21447a] dark:bg-[#132b54]"
                  >
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#246047] dark:text-emerald-300">
                        <Crown className="h-3 w-3 text-[#8a6100] dark:text-[#facc15]" />
                        Full Akses Aktif
                      </p>
                      <p className="mt-0.5 truncate text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                        {m.email}
                      </p>
                      {m.note && (
                        <p className="mt-0.5 text-[11px] text-[#445978] dark:text-[#a3bad8]">{m.note}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevokeFullAccess(m)}
                      aria-label={`Cabut akses ${m.email}`}
                      title="Cabut Full Akses"
                      className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#cfe0f5] bg-white text-[#c8102e] hover:bg-[#feecef] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-rose-300 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'workspace' ? (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_1.15fr] lg:items-start">
          <form
            onSubmit={handleSaveWorkspaceApp}
            className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {wsEditingId ? 'Edit Aplikasi Ruang Kerja' : 'Tambah Aplikasi Ruang Kerja'}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  Setiap link akan tampil sebagai kartu launcher di menu Ruang Kerja dan dibuka di tab baru agar portal utama tetap ringan.
                </p>
              </div>
              {wsEditingId && (
                <button
                  type="button"
                  onClick={resetWorkspaceForm}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#d4e2f4] px-2.5 text-[11px] font-bold text-[#445978] hover:bg-[#eef4fc] dark:border-[#2b528c] dark:text-[#a3bad8]"
                >
                  <X className="h-3.5 w-3.5" />
                  Batal
                </button>
              )}
            </div>

            {wsError && (
              <div className="rounded-xl border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-xs font-semibold text-[#9f1239] dark:border-[#881337] dark:bg-[#3f0f1a] dark:text-[#fda4af]">
                {wsError}
              </div>
            )}

            <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
              Nama Aplikasi
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={wsTitle}
                onChange={(e) => setWsTitle(e.target.value)}
                placeholder="Contoh: Kalkulator HPP UMKM"
                className="h-10 rounded-xl border border-[#d4e2f4] bg-[#f7fafe] px-3.5 text-xs font-medium text-[#0b1f3f] focus:border-[#0b2e66] focus:outline-none dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#edf3fc]"
              />
            </label>

            <div className="grid gap-1.5">
              <label className="text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Kategori / Sub-judul
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={wsCategory}
                onChange={(e) => setWsCategory(e.target.value)}
                placeholder="Contoh: Bisnis & Keuangan"
                className="h-10 rounded-xl border border-[#d4e2f4] bg-[#f7fafe] px-3.5 text-xs font-medium text-[#0b1f3f] focus:border-[#0b2e66] focus:outline-none dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#edf3fc]"
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {WORKSPACE_CATEGORY_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWsCategory(preset)}
                    className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                      wsCategory === preset
                        ? 'bg-[#0b2e66] text-[#facc15]'
                        : 'border border-[#d4e2f4] bg-[#f7fafe] text-[#445978] hover:bg-[#eaf2fc] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
              Deskripsi Singkat (1–2 baris)
              <textarea
                required
                minLength={5}
                maxLength={160}
                rows={2}
                value={wsSubtitle}
                onChange={(e) => setWsSubtitle(e.target.value)}
                placeholder="Hitung modal produksi, margin profit, dan harga jual produk dengan cepat."
                className="rounded-xl border border-[#d4e2f4] bg-[#f7fafe] px-3.5 py-2.5 text-xs font-medium text-[#0b1f3f] focus:border-[#0b2e66] focus:outline-none dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#edf3fc]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
              Link Aplikasi (https://)
              <input
                type="url"
                required
                maxLength={500}
                value={wsUrl}
                onChange={(e) => setWsUrl(e.target.value)}
                placeholder="https://nama-aplikasi.web.app"
                className="h-10 rounded-xl border border-[#d4e2f4] bg-[#f7fafe] px-3.5 text-xs font-medium text-[#0b1f3f] focus:border-[#0b2e66] focus:outline-none dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#edf3fc]"
              />
            </label>

            <div className="grid gap-1.5">
              <span className="text-xs font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
                Akses Kartu
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWsAccess('free')}
                  className={`h-10 rounded-xl border text-xs font-bold transition-colors ${
                    wsAccess === 'free'
                      ? 'border-[#0b2e66] bg-[#0b2e66] text-white'
                      : 'border-[#d4e2f4] bg-[#f7fafe] text-[#445978] hover:bg-[#eaf2fc] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]'
                  }`}
                >
                  Gratis (Semua)
                </button>
                <button
                  type="button"
                  onClick={() => setWsAccess('full')}
                  className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
                    wsAccess === 'full'
                      ? 'border-[#c8102e] bg-[#c8102e] text-white'
                      : 'border-[#d4e2f4] bg-[#f7fafe] text-[#445978] hover:bg-[#eaf2fc] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]'
                  }`}
                >
                  <Crown className="h-3.5 w-3.5 text-[#facc15]" />
                  Full Akses
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={wsBusy}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0b2e66] px-5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#0d47a1] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#facc15]" />
              {wsBusy
                ? 'Menyimpan...'
                : wsEditingId
                  ? 'Simpan Perubahan'
                  : 'Tambah ke Ruang Kerja'}
            </button>
          </form>

          <div className="grid gap-4 rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                Daftar Aplikasi ({workspaceApps.length})
              </h2>
              <button
                type="button"
                onClick={onRefreshWorkspaceApps}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d4e2f4] px-3 text-[11px] font-bold text-[#0b2e66] hover:bg-[#eef4fc] dark:border-[#2b528c] dark:text-[#facc15]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Muat Ulang
              </button>
            </div>

            {workspaceApps.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cfe0f5] bg-[#f7fafe] px-4 py-10 text-center text-xs text-[#445978] dark:border-[#2b528c] dark:bg-[#132b54] dark:text-[#a3bad8]">
                Belum ada aplikasi ditambahkan. Isi formulir di samping untuk menampilkan kartu pertama di Ruang Kerja.
              </div>
            ) : (
              <div className="grid gap-3">
                {workspaceApps.map((app) => (
                  <div
                    key={app.id}
                    className="grid gap-2.5 rounded-xl border border-[#d4e2f4] bg-[#f9fbff] p-4 dark:border-[#2b528c] dark:bg-[#132b54]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-[#8a6100] dark:text-[#facc15]">
                            {app.category}
                          </span>
                          <span className="rounded-full bg-[#e6effb] px-2 py-0.5 text-[10px] font-bold text-[#0b2e66] dark:bg-[#0e2244] dark:text-[#c9d9ee]">
                            {app.access === 'full' ? 'Full Akses' : 'Gratis'}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                          {app.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#445978] dark:text-[#a3bad8]">
                          {app.subtitle}
                        </p>
                        <p className="mt-1 truncate text-[11px] font-medium text-[#5c7496] dark:text-[#8ea9ce]">
                          {app.url}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#e6eef8] pt-2.5 dark:border-[#1c3663]">
                      <a
                        href={getSafeHref(app.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#d4e2f4] bg-white px-2.5 text-[11px] font-bold text-[#0b2e66] hover:bg-[#eef4fc] dark:border-[#2b528c] dark:bg-[#0e2244] dark:text-[#facc15]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Buka
                      </a>
                      <button
                        type="button"
                        onClick={() => startEditWorkspaceApp(app)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#d4e2f4] bg-white px-2.5 text-[11px] font-bold text-[#0b1f3f] hover:bg-[#eef4fc] dark:border-[#2b528c] dark:bg-[#0e2244] dark:text-[#edf3fc]"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>

                      {wsConfirmDeleteId === app.id ? (
                        <div className="ml-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={wsBusy}
                            onClick={() => handleDeleteWorkspaceApp(app)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#c8102e] px-2.5 text-[11px] font-bold text-white hover:bg-[#a80d26]"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setWsConfirmDeleteId(null)}
                            className="inline-flex h-8 items-center rounded-lg border border-[#d4e2f4] bg-white px-2.5 text-[11px] font-bold text-[#445978]"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setWsConfirmDeleteId(app.id)}
                          className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg border border-[#fecdd3] bg-[#fff1f2] px-2.5 text-[11px] font-bold text-[#c8102e] hover:bg-[#ffe4e6] dark:border-[#881337] dark:bg-[#3f0f1a] dark:text-[#fda4af]"
                        >
                          <Trash2 className="h-3 w-3" />
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : adminTab === 'export' ? (
        <div className="grid gap-6">
          <div className="rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  Unduh Web 1 File HTML (Standalone)
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  Seluruh tampilan web Mesin Aset Digital (HTML, CSS, JavaScript, ikon, gambar, 1.420+ katalog, 427 Prompt AI, dan 68 Hook konten) dikemas menjadi 1 file HTML mandiri khusus Admin untuk backup atau dibuka langsung di browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadExportInfo()}
                disabled={exportInfoLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfe0f5] bg-[#eef4fc] px-3 text-xs font-bold text-[#c8102e] transition-colors hover:bg-[#f3ebde] disabled:opacity-60 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#facc15] dark:hover:bg-[#2e1c21]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${exportInfoLoading ? 'animate-spin' : ''}`} />
                Perbarui Info
              </button>
            </div>

            {exportError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                {exportError}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-4 dark:border-[#21447a] dark:bg-[#132b54]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#445978] dark:text-[#a3bad8]">
                  Nama File
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc] break-all">
                  {exportInfo?.fileName ?? 'mesin-digital-web.html'}
                </p>
              </div>
              <div className="rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-4 dark:border-[#21447a] dark:bg-[#132b54]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#445978] dark:text-[#a3bad8]">
                  Ukuran File
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {exportInfoLoading
                    ? 'Memuat...'
                    : exportInfo?.exists
                      ? `${(exportInfo.sizeBytes / (1024 * 1024)).toFixed(2)} MB`
                      : 'Belum tersedia'}
                </p>
              </div>
              <div className="rounded-xl border border-[#cfe0f5] bg-[#eef4fc] p-4 dark:border-[#21447a] dark:bg-[#132b54]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#445978] dark:text-[#a3bad8]">
                  Pembaruan Terakhir
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  {exportInfoLoading
                    ? 'Memuat...'
                    : exportInfo?.updatedAt
                      ? new Date(exportInfo.updatedAt).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '-'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={exportDownloading || exportInfoLoading || !exportInfo?.exists}
                onClick={() => void handleDownloadSingleHtml()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#c8102e] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#a80d26] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="h-4 w-4 text-[#facc15]" />
                {exportDownloading ? 'Menyiapkan unduhan...' : 'Unduh 1 File HTML Web'}
              </button>
              <span className="text-[11px] font-medium text-[#445978] dark:text-[#a3bad8]">
                Dilindungi akses Admin — file tidak dapat diunduh dari tautan publik.
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-[#f4d35e] bg-[#eef4fc] p-4 text-xs leading-relaxed text-[#1e3a5f] dark:border-[#6e5508] dark:bg-[#231a12] dark:text-[#e5d8c5]">
              <p className="font-bold text-[#c8102e] dark:text-[#facc15]">Catatan Penggunaan</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                <li>
                  File dapat dibuka langsung di browser (Chrome/Edge/Safari) dari komputer atau HP sebagai backup tampilan penuh.
                </li>
                <li>
                  Fitur yang terhubung ke server/database (login Google, simpan data pengguna, sinkronisasi Firestore) tetap memerlukan koneksi internet dan domain resmi aplikasi.
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 5: Social Media Promo Downloads */
        (() => {
          const promoAssets = [
            {
              id: 'radena-feed-1x1',
              label: 'Radena Feed Kotak (1:1)',
              channels: 'Instagram Feed · Facebook · LinkedIn · Threads',
              fileName: 'promo-radena-digital-feed-1x1.jpg',
              src: promoRadenaFeedImg,
              aspectClass: 'aspect-square',
              caption:
                'Usaha UMKM Anda butuh website profil, katalog produk, atau belajar AI praktis tanpa pusing teknis?\n\nDi Radena Digital, semuanya dimulai pelan tapi pasti:\n✅ Pembuatan Website UMKM, Profil Usaha & Katalog\n✅ Akses Portal Mesin Aset Digital (1.420+ Tools, eBook & eCourse)\n✅ Gratis Konsultasi Kebutuhan Bisnis Digital\n\nKunjungi https://mesindigital.web.id atau konsultasi via WA 0858-1139-1953.',
            },
            {
              id: 'radena-story-9x16',
              label: 'Radena Story & Reels (9:16)',
              channels: 'IG Story · TikTok · Status WhatsApp · YouTube Shorts',
              fileName: 'promo-radena-digital-story-9x16.jpg',
              src: promoRadenaStoryImg,
              aspectClass: 'aspect-[9/16] max-h-[420px] mx-auto',
              caption:
                'Bangun Bisnis Digital, Pelan Tapi Pasti bersama Radena Digital & Mesin Aset Digital!\n\n1. Jasa Website & Branding UMKM\n2. Belajar AI & Editing Praktis\n3. 1.420+ Tools, eBook & Aset Digital Siap Pakai\n\nCoba gratis sekarang di https://mesindigital.web.id atau chat WA 0858-1139-1953.',
            },
            {
              id: 'radena-banner-16x9',
              label: 'Radena Banner Lebar (16:9)',
              channels: 'Header Facebook · X/Twitter · YouTube · Website Blog',
              fileName: 'promo-radena-digital-banner-16x9.jpg',
              src: promoRadenaBannerImg,
              aspectClass: 'aspect-video',
              caption:
                'Radena Digital (Bogor) — Solusi Website UMKM & 3.420+ Aset Digital Siap Pakai dalam 1 Portal.\n\nLengkap dengan Tools Bisnis, eCourse Video, Direktori AI, serta Affiliate & Referensi.\nMulai gratis di https://mesindigital.web.id · Konsultasi WA: 0858-1139-1953.',
            },
            {
              id: 'feed-1x1',
              label: 'Portal Klasik Feed (1:1)',
              channels: 'Instagram Feed · Facebook · Threads',
              fileName: 'promo-mesin-digital-feed-1x1.jpg',
              src: promoFeedImg,
              aspectClass: 'aspect-square',
              caption:
                'Masih cari tools, eCourse, dan aset digital secara terpisah? Sekarang semua sudah rapi di 1 portal: Mesin Aset Digital!\n\n✅ Daftar GRATIS (aktivasi email): langsung dapat akses E-Course Editing TikTok + 3 kategori (Direktori AI, Portofolio, Affiliate & Referensi).\n👑 Upgrade FULL AKSES: buka 3.423+ koleksi (14 Tools Web, 24 eBook, 660 eCourse, 1.576 Aset Digital & Bonus).\n\nCoba gratis sekarang di: https://mesindigital.web.id',
            },
            {
              id: 'story-9x16',
              label: 'Portal Klasik Story (9:16)',
              channels: 'IG Story · TikTok · Status WhatsApp',
              fileName: 'promo-mesin-digital-story-9x16.jpg',
              src: promoStoryImg,
              aspectClass: 'aspect-[9/16] max-h-[420px] mx-auto',
              caption:
                'Buat kamu yang lagi bangun bisnis atau konten digital, coba dulu paket GRATIS di Mesin Aset Digital (cukup aktivasi email): langsung kebuka E-Course Editing TikTok + Direktori AI & Portofolio!\n\nMau buka semua 3.423+ produk & eCourse? Tinggal upgrade ke Full Akses.\nCek langsung di: https://mesindigital.web.id',
            },
            {
              id: 'banner-16x9',
              label: 'Portal Klasik Banner (16:9)',
              channels: 'Header Facebook · X/Twitter · YouTube · Blog',
              fileName: 'promo-mesin-digital-banner-16x9.jpg',
              src: promoBannerImg,
              aspectClass: 'aspect-video',
              caption:
                'Satu Portal Lengkap untuk Tools Bisnis, eCourse Video & Aset Digital Siap Pakai. Jelajahi 3.423+ koleksi terkurasi di https://mesindigital.web.id — daftar gratis sekarang!',
            },
          ];

          async function handleCopyCaption(id: string, text: string) {
            try {
              await navigator.clipboard.writeText(text);
              setCopiedPromoId(id);
              onNotify('Teks caption berhasil disalin.');
              setTimeout(() => setCopiedPromoId(null), 2000);
            } catch {
              setCopiedPromoId(null);
            }
          }

          async function handleDownloadPromo(asset: (typeof promoAssets)[number]) {
            setDownloadingPromoId(asset.id);
            try {
              const ok = await downloadImageSafely({
                src: asset.src,
                fileName: asset.fileName,
                imgEl: promoImgRefs.current[asset.id] ?? null,
                mimeType: 'image/jpeg',
              });
              if (ok) {
                onNotify(`Gambar ${asset.fileName} berhasil diunduh.`);
              } else {
                onNotify('Gagal mengunduh gambar. Coba klik kanan pada gambar lalu pilih Simpan gambar.');
              }
            } finally {
              setDownloadingPromoId(null);
            }
          }

          return (
            <div className="grid gap-6">
              <div className="rounded-2xl border border-[#cfe0f5] bg-white p-6 dark:border-[#21447a] dark:bg-[#0e2244]">
                <h2 className="text-lg font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                  Materi Promosi Media Sosial
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
                  Unduh gambar promosi siap pakai di bawah ini untuk dibagikan di Instagram, TikTok, Status WhatsApp, Facebook, atau banner website. Kamu juga bisa langsung menyalin caption-nya.
                </p>

                <div className="mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
                  {promoAssets.map((asset) => {
                    const isDownloading = downloadingPromoId === asset.id;
                    return (
                      <article
                        key={asset.id}
                        className="flex flex-col gap-3.5 rounded-2xl border border-[#cfe0f5] bg-[#eef4fc] p-4 dark:border-[#21447a] dark:bg-[#132b54]"
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                            {asset.label}
                          </p>
                          <p className="text-[11px] font-medium text-[#445978] dark:text-[#a3bad8]">
                            {asset.channels}
                          </p>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-[#cfe0f5] bg-[#0b1f3f] p-2 dark:border-[#21447a]">
                          <img
                            ref={(el) => {
                              promoImgRefs.current[asset.id] = el;
                            }}
                            src={asset.src}
                            alt={`Gambar promosi ${asset.label} Mesin Aset Digital`}
                            referrerPolicy="no-referrer"
                            className={`w-full rounded-lg object-contain ${asset.aspectClass}`}
                          />
                        </div>

                        <div className="rounded-xl border border-[#cfe0f5] bg-white p-3 dark:border-[#21447a] dark:bg-[#0e2244]">
                          <p className="text-[11px] font-bold text-[#8a6100] dark:text-[#facc15]">
                            Saran Caption
                          </p>
                          <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-[#1e3a5f] line-clamp-5 dark:text-[#c9d9ee]">
                            {asset.caption}
                          </p>
                        </div>

                        <div className="mt-auto grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isDownloading}
                            onClick={() => handleDownloadPromo(asset)}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#c8102e] px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
                          >
                            <Download className="h-3.5 w-3.5 text-[#facc15]" />
                            {isDownloading ? 'Mengunduh...' : 'Unduh Gambar'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyCaption(asset.id, asset.caption)}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#f4d35e] bg-white px-3 text-xs font-bold text-[#c8102e] transition-colors hover:bg-[#fefce8] dark:border-[#6e5508] dark:bg-[#0e2244] dark:text-[#facc15] dark:hover:bg-[#17253e] whitespace-nowrap"
                          >
                            {copiedPromoId === asset.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#246047] dark:text-emerald-300" />
                                Tersalin
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Salin Caption
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()
      )}
    </section>
  );
}
