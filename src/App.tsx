/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  ChevronDown,
  Coffee,
  Compass,
  Crown,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Home,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Package,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { AdminView } from './components/AdminView';
import { AuthModal, type AuthMode, type MemberUser } from './components/AuthModal';
import { CatalogItemModal } from './components/CatalogItemModal';
import { CoursesView, lessonKey } from './components/CoursesView';
import { FloatingWhatsAppContact } from './components/FloatingWhatsAppContact';
import { HooksView } from './components/HooksView';
import { IntroView } from './components/IntroView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProductsView, type SelectedProductSection } from './components/ProductsView';
import { PromptsView } from './components/PromptsView';
import { PWAInstallModal } from './components/PWAInstallModal';
import { ThemeToggleButton, type ThemeMode } from './components/ThemeToggleButton';
import { TraktirKopiModal } from './components/TraktirKopiModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  AccountView,
  DisclaimerView,
  HelpView,
  MyLearningView,
} from './components/SecondaryViews';
import { WorkspaceView } from './components/WorkspaceView';
import {
  CATALOG_ITEMS,
  CATALOG_SECTIONS,
  COURSES,
  type CatalogResourceItem,
  type CourseItem,
} from './data/catalog';
import { auth, checkIsAdminUser } from './firebase';
import { UPGRADE_FULL_ACCESS_URL, isProductSectionFree } from './utils/access';
import {
  checkUserHasFullAccess,
  fetchFirestoreCatalogItems,
  fetchFirestoreConsultations,
  fetchFirestoreCourses,
  fetchFirestoreWorkspaceApps,
  fetchFullAccessMembers,
  fetchRegisteredUsers,
  loadCloudUserAccount,
  syncCloudUserAccount,
  type ConsultationLeadItem,
  type FullAccessMemberItem,
  type RegisteredUserItem,
  type WorkspaceAppItem,
} from './utils/firebaseContent';
import {
  DEFAULT_MEMBER_PROFILE,
  loadMemberProfile,
  saveMemberProfile,
  type MemberProfile,
} from './utils/profile';
import { applyPageSeo } from './utils/seo';

type NavTab =
  | 'intro'
  | 'products'
  | 'prompts'
  | 'hooks'
  | 'explore'
  | 'learning'
  | 'workspace'
  | 'account'
  | 'help'
  | 'disclaimer'
  | 'admin';

const PATH_BY_TAB: Record<NavTab, string> = {
  intro: '/',
  products: '/produk-digital',
  prompts: '/pustaka-prompt',
  hooks: '/bank-hook',
  explore: '/jelajahi-kelas',
  learning: '/pembelajaran-saya',
  workspace: '/ruang-kerja',
  account: '/akun-saya',
  help: '/bantuan',
  disclaimer: '/disclaimer',
  admin: '/admin',
};

function getInitialTab(): NavTab {
  if (typeof window === 'undefined' || window.location.protocol === 'file:') {
    return 'intro';
  }
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/produk-digital') return 'products';
  if (path === '/pustaka-prompt') return 'prompts';
  if (path === '/bank-hook') return 'hooks';
  if (path === '/jelajahi-kelas') return 'explore';
  if (path === '/pembelajaran-saya') return 'learning';
  if (path === '/ruang-kerja') return 'workspace';
  if (path === '/akun-saya') return 'account';
  if (path === '/bantuan') return 'help';
  if (path === '/disclaimer') return 'disclaimer';
  if (path === '/admin') return 'admin';
  const params = new URLSearchParams(window.location.search);
  if (params.has('kategori')) return 'products';
  return 'intro';
}

function getInitialSection(): SelectedProductSection {
  const params = new URLSearchParams(window.location.search);
  const kat = params.get('kategori');
  if (!kat) return 'all';
  if (CATALOG_SECTIONS.some((s) => s.id === kat)) return kat;
  return 'all';
}

function getInitialSubIndex(sectionId: SelectedProductSection): number {
  if (sectionId === 'all') return -1;
  const sec = CATALOG_SECTIONS.find((s) => s.id === sectionId);
  if (!sec || sec.subs.length <= 1) return -1;
  const raw = new URLSearchParams(window.location.search).get('sub');
  if (raw === null) return -1;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 0 && parsed < sec.subs.length ? parsed : -1;
}

function getInitialProductQuery(): string {
  try {
    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(getInitialTab);
  const [selectedSection, setSelectedSection] =
    useState<SelectedProductSection>(getInitialSection);
  const [selectedSubIndex, setSelectedSubIndex] = useState<number>(() =>
    getInitialSubIndex(getInitialSection())
  );
  const [expandedSidebarSection, setExpandedSidebarSection] = useState<string | null>(() => {
    const initial = getInitialSection();
    return initial !== 'all' ? initial : null;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [pwaInstallOpen, setPwaInstallOpen] = useState(false);
  const pwa = usePWAInstall();
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('rb_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#07142b' : '#0b2e66');
    try {
      localStorage.setItem('rb_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [hasPaidFullAccess, setHasPaidFullAccess] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [fullAccessMembers, setFullAccessMembers] = useState<FullAccessMemberItem[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserItem[]>([]);
  const [consultations, setConsultations] = useState<ConsultationLeadItem[]>([]);
  const [customCourses, setCustomCourses] = useState<CourseItem[]>([]);
  const [customCatalogItems, setCustomCatalogItems] = useState<CatalogResourceItem[]>([]);
  const [workspaceApps, setWorkspaceApps] = useState<WorkspaceAppItem[]>([]);
  const [pendingAdminTab, setPendingAdminTab] = useState<
    'course' | 'ecourse' | 'users' | 'consultations' | 'members' | 'workspace' | 'promo' | 'export' | null
  >(null);

  const hasFullAccess = isFirebaseAdmin || hasPaidFullAccess;

  async function refreshWorkspaceApps() {
    try {
      const list = await fetchFirestoreWorkspaceApps();
      setWorkspaceApps(list);
    } catch {
      // Ignore transient load error
    }
  }

  async function refreshCustomContent() {
    try {
      const [coursesList, catalogList, wsList] = await Promise.all([
        fetchFirestoreCourses(),
        fetchFirestoreCatalogItems(),
        fetchFirestoreWorkspaceApps(),
      ]);
      setCustomCourses(coursesList);
      setCustomCatalogItems(catalogList);
      setWorkspaceApps(wsList);
    } catch {
      // Ignore transient load error
    }
  }

  async function refreshFullAccessMembers() {
    try {
      const list = await fetchFullAccessMembers();
      setFullAccessMembers(list);
    } catch {
      setFullAccessMembers([]);
    }
  }

  async function refreshRegisteredUsers() {
    try {
      const list = await fetchRegisteredUsers();
      setRegisteredUsers(list);
    } catch {
      setRegisteredUsers([]);
    }
  }

  async function refreshConsultations() {
    try {
      const list = await fetchFirestoreConsultations();
      setConsultations(list);
    } catch {
      setConsultations([]);
    }
  }

  useEffect(() => {
    refreshCustomContent();
  }, []);

  const allCourses = [...customCourses, ...COURSES];
  const totalLessonsCount = allCourses.reduce((sum, c) => sum + c.lessons.length, 0);
  const totalCatalogCount =
    customCatalogItems.length +
    CATALOG_SECTIONS.reduce((sum, s) => sum + s.count, 0);

  const sectionCountsMap = new Map<string, number>();
  for (const s of CATALOG_SECTIONS) sectionCountsMap.set(s.id, s.count);
  for (const item of customCatalogItems) {
    sectionCountsMap.set(item.sectionId, (sectionCountsMap.get(item.sectionId) ?? 0) + 1);
  }

  const sectionSubCountsMap = new Map<string, Map<number, number>>();
  for (const item of [...CATALOG_ITEMS, ...customCatalogItems]) {
    let inner = sectionSubCountsMap.get(item.sectionId);
    if (!inner) {
      inner = new Map<number, number>();
      sectionSubCountsMap.set(item.sectionId, inner);
    }
    inner.set(item.subIndex, (inner.get(item.subIndex) ?? 0) + 1);
  }

  const [member, setMember] = useState<MemberUser | null>(() => {
    try {
      const raw = localStorage.getItem('rb_member_session');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as MemberUser;
      return parsed.authSource === 'google' || parsed.authSource === 'email' ? parsed : null;
    } catch {
      return null;
    }
  });
  const [memberProfile, setMemberProfile] = useState<MemberProfile>(() => {
    try {
      const raw = localStorage.getItem('rb_member_session');
      if (!raw) return { ...DEFAULT_MEMBER_PROFILE };
      const parsed = JSON.parse(raw) as MemberUser;
      return parsed && (parsed.authSource === 'google' || parsed.authSource === 'email')
        ? loadMemberProfile(parsed.id)
        : { ...DEFAULT_MEMBER_PROFILE };
    } catch {
      return { ...DEFAULT_MEMBER_PROFILE };
    }
  });

  const [authModalMode, setAuthModalMode] = useState<AuthMode | null>(null);
  const [inspectItem, setInspectItem] = useState<CatalogResourceItem | null>(null);
  const [traktirOpen, setTraktirOpen] = useState(false);
  const [notice, setNotice] = useState<string>('');

  const [productQuery, setProductQuery] = useState(getInitialProductQuery);
  const [promptQuery, setPromptQuery] = useState('');
  const [hookQuery, setHookQuery] = useState('');
  const [courseQuery, setCourseQuery] = useState('');

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mobileSearchOpen) {
      const t = window.setTimeout(() => mobileSearchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [mobileSearchOpen]);

  function navigateTo(
    tab: NavTab,
    courseId: string | null = null,
    lessonId: string | null = null,
    sectionOverride?: SelectedProductSection,
    subOverride = -1
  ) {
    setActiveTab(tab);
    setSelectedCourseId(courseId);
    setSelectedLessonId(lessonId);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);

    const nextSection = sectionOverride ?? (tab === 'products' ? selectedSection : 'all');
    const nextSub = sectionOverride !== undefined ? subOverride : selectedSubIndex;
    if (sectionOverride !== undefined) {
      setSelectedSection(sectionOverride);
      setSelectedSubIndex(subOverride);
      setExpandedSidebarSection(sectionOverride !== 'all' ? sectionOverride : null);
    }

    const basePath = PATH_BY_TAB[tab];
    const params = new URLSearchParams();
    if (tab === 'products' && nextSection !== 'all') {
      params.set('kategori', nextSection);
      if (nextSub >= 0) params.set('sub', String(nextSub));
    }
    const queryStr = params.toString();
    const targetUrl = queryStr ? `${basePath}?${queryStr}` : basePath;

    if (
      window.location.protocol !== 'file:' &&
      `${window.location.pathname}${window.location.search}` !== targetUrl
    ) {
      try {
        window.history.pushState({ tab, section: nextSection, sub: nextSub }, '', targetUrl);
      } catch {
        // Ignore history errors on restricted origins
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectProductSection(sectionId: SelectedProductSection, subIndex = -1) {
    const cleanSub = sectionId === 'all' ? -1 : subIndex;
    setSelectedSection(sectionId);
    setSelectedSubIndex(cleanSub);
    setExpandedSidebarSection(sectionId !== 'all' ? sectionId : null);
    setActiveTab('products');
    setMobileMenuOpen(false);

    const params = new URLSearchParams();
    if (sectionId !== 'all') {
      params.set('kategori', sectionId);
      if (cleanSub >= 0) params.set('sub', String(cleanSub));
    }
    const queryStr = params.toString();
    const targetUrl = queryStr ? `/produk-digital?${queryStr}` : '/produk-digital';

    if (
      window.location.protocol !== 'file:' &&
      `${window.location.pathname}${window.location.search}` !== targetUrl
    ) {
      try {
        window.history.pushState(
          { tab: 'products', section: sectionId, sub: cleanSub },
          '',
          targetUrl
        );
      } catch {
        // Ignore history errors on restricted origins
      }
    }
  }

  useEffect(() => {
    function onPopState() {
      const nextTab = getInitialTab();
      const nextSection = getInitialSection();
      setActiveTab(nextTab);
      setSelectedSection(nextSection);
      setSelectedSubIndex(getInitialSubIndex(nextSection));
      setExpandedSidebarSection(nextSection !== 'all' ? nextSection : null);
      setProductQuery(getInitialProductQuery());
      setSelectedCourseId(null);
      setSelectedLessonId(null);
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  async function activateVerifiedFirebaseUser(user: FirebaseUser) {
    setPendingVerificationEmail(null);

    let adminStatus = false;
    try {
      adminStatus = await checkIsAdminUser(user);
      setIsFirebaseAdmin(adminStatus);
    } catch {
      setIsFirebaseAdmin(false);
    }

    if (adminStatus) {
      void refreshFullAccessMembers();
      void refreshRegisteredUsers();
      void refreshConsultations();
    } else {
      setFullAccessMembers([]);
      setRegisteredUsers([]);
      setConsultations([]);
    }

    if (user.emailVerified && user.email) {
      try {
        const paid = await checkUserHasFullAccess(user.email);
        setHasPaidFullAccess(paid);
      } catch {
        setHasPaidFullAccess(false);
      }
    } else {
      setHasPaidFullAccess(false);
    }

    try {
      const localProfile = loadMemberProfile(user.uid);
      const cloudAccount = await loadCloudUserAccount(user.uid);
      const resolvedName =
        cloudAccount?.name ||
        user.displayName?.trim() ||
        user.email?.split('@')[0] ||
        'Anggota Mesin Aset Digital';
      const resolvedEmail = (
        user.email ||
        cloudAccount?.email ||
        ''
      ).toLowerCase();
      const mergedProfile: MemberProfile = cloudAccount?.profile
        ? {
            ...localProfile,
            ...cloudAccount.profile,
          }
        : localProfile;

      if (cloudAccount?.profile) {
        saveMemberProfile(user.uid, mergedProfile);
      }

      const authProvider: 'google' | 'password' = user.providerData.some(
        (p) => p.providerId === 'google.com'
      )
        ? 'google'
        : 'password';

      let localLessons: string[] = [];
      try {
        const rawLessons = localStorage.getItem(`rb_lessons_${user.uid}`);
        localLessons = rawLessons ? (JSON.parse(rawLessons) as string[]) : [];
      } catch {
        localLessons = [];
      }

      const mergedLessons = Array.from(
        new Set([...(cloudAccount?.completedLessons ?? []), ...localLessons])
      );

      if (
        resolvedEmail &&
        (!cloudAccount ||
          cloudAccount.emailVerified !== true ||
          cloudAccount.authProvider !== authProvider)
      ) {
        void syncCloudUserAccount(user.uid, {
          name: resolvedName,
          email: resolvedEmail,
          emailVerified: true,
          authProvider,
          profile: mergedProfile,
          completedLessons: mergedLessons,
        }).catch(() => {
          // Keep session smooth even if cloud write fails transiently
        });
      }

      const verifiedMember: MemberUser = {
        id: user.uid,
        name: resolvedName,
        email: resolvedEmail,
        joinedAt: 'Hari ini',
        avatarDataUrl: localProfile.avatarDataUrl || user.photoURL || undefined,
        authSource: authProvider === 'google' ? 'google' : 'email',
      };
      setMember(verifiedMember);
      setMemberProfile(mergedProfile);
      localStorage.setItem('rb_member_session', JSON.stringify(verifiedMember));

      if (mergedLessons.length > 0) {
        const nextSet = new Set(mergedLessons);
        setCompletedLessons(nextSet);
        localStorage.setItem(
          `rb_lessons_${user.uid}`,
          JSON.stringify([...nextSet])
        );
      }
    } catch {
      // Fallback cleanly to local session
    } finally {
      setAuthReady(true);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setMember(null);
        localStorage.removeItem('rb_member_session');
        setIsFirebaseAdmin(false);
        setHasPaidFullAccess(false);
        setFullAccessMembers([]);
        setRegisteredUsers([]);
        setConsultations([]);
        setPendingVerificationEmail(null);
        setAuthReady(true);
        return;
      }

      if (!user.emailVerified) {
        setMember(null);
        localStorage.removeItem('rb_member_session');
        setIsFirebaseAdmin(false);
        setHasPaidFullAccess(false);
        setFullAccessMembers([]);
        setRegisteredUsers([]);
        setConsultations([]);
        setPendingVerificationEmail((user.email || 'email-kamu').toLowerCase());
        setAuthReady(true);
        return;
      }

      await activateVerifiedFirebaseUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!member) {
      setCompletedLessons(new Set());
      setMemberProfile({ ...DEFAULT_MEMBER_PROFILE });
      return;
    }
    setMemberProfile(loadMemberProfile(member.id));
    try {
      const savedLessons = localStorage.getItem(`rb_lessons_${member.id}`);
      setCompletedLessons(savedLessons ? new Set(JSON.parse(savedLessons)) : new Set());
    } catch {
      setCompletedLessons(new Set());
    }
  }, [member]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key !== '/' ||
        authModalMode ||
        inspectItem ||
        traktirOpen ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.matches('input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [authModalMode, inspectItem, traktirOpen]);

  function handleAuthSuccess(loggedInMember: MemberUser, message?: string) {
    const existingProfile = loadMemberProfile(loggedInMember.id);
    const syncedMember: MemberUser = {
      ...loggedInMember,
      avatarDataUrl: existingProfile.avatarDataUrl || loggedInMember.avatarDataUrl,
    };
    setMember(syncedMember);
    setMemberProfile(existingProfile);
    localStorage.setItem('rb_member_session', JSON.stringify(syncedMember));
    setPendingVerificationEmail(null);
    setAuthModalMode(null);
    if (message) setNotice(message);

    if (auth.currentUser?.emailVerified) {
      void activateVerifiedFirebaseUser(auth.currentUser);
    }
  }

  function handleSaveMemberProfile(updates: {
    name: string;
    email: string;
    profile: MemberProfile;
  }) {
    if (!member) return;
    const savedProfile = saveMemberProfile(member.id, updates.profile);
    const verifiedEmail = (firebaseUser?.email || member.email).toLowerCase();
    const updatedMember: MemberUser = {
      ...member,
      name: updates.name,
      email: verifiedEmail,
      avatarDataUrl: savedProfile.avatarDataUrl || undefined,
    };
    setMember(updatedMember);
    setMemberProfile(savedProfile);
    localStorage.setItem('rb_member_session', JSON.stringify(updatedMember));

    if (firebaseUser && member.id === firebaseUser.uid && firebaseUser.emailVerified) {
      const authProvider: 'google' | 'password' = firebaseUser.providerData.some(
        (p) => p.providerId === 'google.com'
      )
        ? 'google'
        : 'password';
      void syncCloudUserAccount(firebaseUser.uid, {
        name: updatedMember.name,
        email: verifiedEmail,
        emailVerified: true,
        authProvider,
        profile: savedProfile,
        completedLessons: [...completedLessons],
      }).catch(() => {
        // Local profile already saved
      });
    }

    setNotice('Profil akun kamu berhasil diperbarui.');
  }

  function handleLogout() {
    setMember(null);
    localStorage.removeItem('rb_member_session');
    if (firebaseUser) {
      void signOut(auth);
    }
    setNotice('Kamu telah keluar dari akun Mesin Aset Digital.');
  }

  function handleToggleLesson(courseId: string, lessonId: string) {
    if (!member) {
      setAuthModalMode('login');
      return;
    }
    const key = lessonKey(courseId, lessonId);
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      const nextList = [...next];
      localStorage.setItem(`rb_lessons_${member.id}`, JSON.stringify(nextList));
      if (firebaseUser && member.id === firebaseUser.uid) {
        void syncCloudUserAccount(firebaseUser.uid, {
          name: member.name,
          email: member.email,
          profile: memberProfile,
          completedLessons: nextList,
        }).catch(() => {
          // Local progress already saved
        });
      }
      return next;
    });
  }

  const activeSectionObj = CATALOG_SECTIONS.find((s) => s.id === selectedSection) ?? null;
  const activeCategoryLabel = activeSectionObj?.name ?? 'Produk Digital';
  const activeSubLabel =
    activeSectionObj && selectedSubIndex >= 0
      ? activeSectionObj.subs[selectedSubIndex] ?? null
      : null;

  const isCourseDetail = activeTab === 'explore' && Boolean(selectedCourseId);
  const topbarTitle = isCourseDetail
    ? 'Detail Kelas'
    : activeTab === 'products'
      ? selectedSection === 'all'
        ? 'Produk Digital'
        : activeSubLabel
          ? `Produk Digital · ${activeCategoryLabel} · ${activeSubLabel}`
          : `Produk Digital · ${activeCategoryLabel}`
      : activeTab === 'prompts'
        ? 'Pustaka Prompt AI'
        : activeTab === 'hooks'
          ? 'Bank Hook & Script'
          : activeTab === 'explore'
          ? 'Semua Kelas'
          : activeTab === 'learning'
            ? 'Kelas Belajar Saya'
            : activeTab === 'workspace'
              ? 'Ruang Kerja'
              : activeTab === 'account'
              ? 'Akun Saya'
              : activeTab === 'disclaimer'
                ? 'Disclaimer'
                : activeTab === 'admin'
                  ? 'Panel Admin'
                  : 'Bantuan';

  useEffect(() => {
    const activeCourse = selectedCourseId
      ? allCourses.find((c) => c.id === selectedCourseId)
      : undefined;
    const formattedTotal = totalCatalogCount.toLocaleString('id-ID');

    if (activeTab === 'intro') {
      applyPageSeo({
        title: 'Radena Digital — Jasa Digital UMKM & Portal Mesin Aset Digital',
        description: `Radena Digital menyediakan jasa website UMKM, edukasi digital & AI, serta portal Mesin Aset Digital berisi ${formattedTotal}+ tools, eBook, dan eCourse. Jelajahi!`,
        canonicalPath: '/',
        breadcrumbs: [{ name: 'Beranda', path: '/' }],
      });
      return;
    }

    if (activeTab === 'products') {
      if (selectedSection === 'all') {
        applyPageSeo({
          title: 'Katalog Produk Digital — Mesin Aset Digital',
          description: `Jelajahi ${formattedTotal}+ koleksi Mesin Aset Digital siap pakai: tools web, eBook, eCourse, aset desain, direktori AI, dan portofolio.`,
          canonicalPath: '/produk-digital',
          breadcrumbs: [
            { name: 'Beranda', path: '/' },
            { name: 'Produk Digital', path: '/produk-digital' },
          ],
        });
      } else {
        const sectionTitle = activeSubLabel
          ? `${activeCategoryLabel} (${activeSubLabel}) — Mesin Aset Digital`
          : `${activeCategoryLabel} — Mesin Aset Digital`;
        const canonicalParams = new URLSearchParams({ kategori: selectedSection });
        if (selectedSubIndex >= 0) canonicalParams.set('sub', String(selectedSubIndex));
        const sectionPath = `/produk-digital?${canonicalParams.toString()}`;
        applyPageSeo({
          title: sectionTitle,
          description:
            activeSectionObj?.desc ||
            `Koleksi ${activeCategoryLabel} terkurasi di portal Mesin Aset Digital Radena Digital.`,
          canonicalPath: sectionPath,
          breadcrumbs: [
            { name: 'Beranda', path: '/' },
            { name: 'Produk Digital', path: '/produk-digital' },
            { name: activeCategoryLabel, path: sectionPath },
          ],
        });
      }
      return;
    }

    if (activeTab === 'prompts') {
      applyPageSeo({
        title: 'Pustaka Prompt AI UMKM & Kreator — Mesin Aset Digital',
        description:
          '427 prompt AI terkurasi Bahasa Indonesia & Inggris siap salin untuk bisnis UMKM, WhatsApp marketing, funnel checkout, copywriting (AIDA/PAS/BAB), email marketing, affiliate jujur, LinkedIn, YouTube, podcast, SEO praktis, akuntansi, penjualan high-ticket, edukasi, karier, dan web development.',
        canonicalPath: '/pustaka-prompt',
        breadcrumbs: [
          { name: 'Beranda', path: '/' },
          { name: 'Pustaka Prompt AI', path: '/pustaka-prompt' },
        ],
      });
      return;
    }

    if (activeTab === 'hooks') {
      applyPageSeo({
        title: 'Bank Hook & Script Konten UMKM — Mesin Aset Digital',
        description:
          '68 template hook pembuka, mini-script video 30 detik, dan arahan visual dalam 8 formula copywriting terkurasi untuk TikTok, Instagram Reels, Ads, dan WhatsApp.',
        canonicalPath: '/bank-hook',
        breadcrumbs: [
          { name: 'Beranda', path: '/' },
          { name: 'Bank Hook & Script', path: '/bank-hook' },
        ],
      });
      return;
    }

    if (activeTab === 'explore') {
      applyPageSeo({
        title: activeCourse
          ? `${activeCourse.title} — Mesin Aset Digital`
          : 'Semua Kelas Video & Materi — Mesin Aset Digital',
        description:
          activeCourse?.description ||
          'Belajar desain visual, editing video, dan produktivitas digital lewat kelas terstruktur di portal Mesin Aset Digital.',
        canonicalPath: '/jelajahi-kelas',
        breadcrumbs: [
          { name: 'Beranda', path: '/' },
          { name: 'Semua Kelas', path: '/jelajahi-kelas' },
        ],
      });
      return;
    }

    if (activeTab === 'help') {
      applyPageSeo({
        title: 'Pusat Bantuan & FAQ — Mesin Aset Digital',
        description:
          'Panduan lengkap akses gratis, aktivasi member Full Akses, kelas video, dan penggunaan katalog Mesin Aset Digital.',
        canonicalPath: '/bantuan',
        breadcrumbs: [
          { name: 'Beranda', path: '/' },
          { name: 'Bantuan', path: '/bantuan' },
        ],
      });
      return;
    }

    if (activeTab === 'disclaimer') {
      applyPageSeo({
        title: 'Disclaimer & Ketentuan — Mesin Aset Digital',
        description:
          'Ketentuan penggunaan katalog aset digital, tautan eksternal, dan hak cipta di portal Mesin Aset Digital.',
        canonicalPath: '/disclaimer',
        breadcrumbs: [
          { name: 'Beranda', path: '/' },
          { name: 'Disclaimer', path: '/disclaimer' },
        ],
      });
      return;
    }

    applyPageSeo({
      title: `${topbarTitle} — Mesin Aset Digital`,
      description: 'Halaman pengelolaan akun dan pembelajaran anggota Mesin Aset Digital.',
      canonicalPath: PATH_BY_TAB[activeTab],
      noIndex: true,
    });
  }, [
    activeTab,
    selectedSection,
    selectedSubIndex,
    selectedCourseId,
    activeCategoryLabel,
    activeSubLabel,
    activeSectionObj,
    topbarTitle,
    totalCatalogCount,
    allCourses,
  ]);

  const isProductsContext = activeTab === 'products';
  const isPromptsContext = activeTab === 'prompts';
  const isHooksContext = activeTab === 'hooks';
  const searchValue = isProductsContext
    ? productQuery
    : isPromptsContext
      ? promptQuery
      : isHooksContext
        ? hookQuery
        : courseQuery;
  const searchPlaceholder = isProductsContext
    ? 'Cari produk, tools, eCourse Download...'
    : isPromptsContext
      ? 'Cari prompt AI, peran, topik...'
      : isHooksContext
        ? 'Cari hook, formula, atau contoh...'
        : 'Cari kelas...';

  function handleSearchChange(value: string) {
    if (isProductsContext) {
      setProductQuery(value);
    } else if (isPromptsContext) {
      setPromptQuery(value);
    } else if (isHooksContext) {
      setHookQuery(value);
    } else {
      setCourseQuery(value);
      if (activeTab !== 'explore' || selectedCourseId) {
        setActiveTab('explore');
        setSelectedCourseId(null);
        setSelectedLessonId(null);
      }
    }
  }

  const memberInitials = member
    ? member.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : '';

  const menuNav: Array<{ id: NavTab; label: string; icon: typeof Package }> = [
    { id: 'intro', label: 'Beranda', icon: Home },
    { id: 'explore', label: 'Semua Kelas', icon: Compass },
    { id: 'learning', label: 'Kelas Belajar Saya', icon: GraduationCap },
    { id: 'products', label: 'Produk Digital', icon: Package },
    { id: 'prompts', label: 'Pustaka Prompt AI', icon: MessageSquareQuote },
    { id: 'hooks', label: 'Bank Hook & Script', icon: Megaphone },
    { id: 'workspace', label: 'Ruang Kerja', icon: Briefcase },
  ];

  const secondaryNav: Array<{ id: NavTab; label: string; icon: typeof User }> = [
    { id: 'account', label: 'Akun Saya', icon: User },
    { id: 'help', label: 'Bantuan', icon: HelpCircle },
    { id: 'disclaimer', label: 'Disclaimer', icon: AlertTriangle },
    ...(isFirebaseAdmin
      ? [{ id: 'admin' as const, label: 'Panel Admin', icon: ShieldCheck }]
      : []),
  ];

  const introSectionsSummary = CATALOG_SECTIONS.map((sec) => ({
    id: sec.id,
    name: sec.name,
    count: sectionCountsMap.get(sec.id) ?? sec.count,
    isFree: isProductSectionFree(sec.id),
  }));

  return (
    <div className="min-h-screen bg-[#f3f7fd] text-[#0b1f3f] dark:bg-[#07142b] dark:text-[#edf3fc]">
      {activeTab === 'intro' ? (
        <IntroView
          totalCatalogCount={totalCatalogCount}
          totalCoursesCount={allCourses.length}
          sectionsSummary={introSectionsSummary}
          member={member}
          hasFullAccess={hasFullAccess}
          theme={theme}
          onToggleTheme={toggleTheme}
          onEnterProducts={(sectionId) =>
            navigateTo('products', null, null, sectionId ?? 'all')
          }
          onEnterCourses={() => navigateTo('explore')}
          onRequireAuth={(mode) => setAuthModalMode(mode)}
          onOpenHelp={() => navigateTo('help')}
          onOpenDisclaimer={() => navigateTo('disclaimer')}
          onOpenTraktir={() => setTraktirOpen(true)}
          onOpenInstall={!pwa.isInstalled ? () => setPwaInstallOpen(true) : undefined}
        />
      ) : (
        <>
          {/* Mobile Drawer Backdrop */}
          {mobileMenuOpen && (
            <button
              type="button"
              aria-label="Tutup menu samping"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-30 bg-[#05142d]/55 lg:hidden"
            />
          )}

          {/* Fixed Deep Cyclops Blue Sidebar */}
          <aside
            aria-label="Navigasi utama"
            className={`sidebar-scroll fixed inset-y-0 left-0 z-40 flex w-[min(280px,86vw)] flex-col overflow-x-hidden overflow-y-auto border-r border-[#16448c] bg-[#0b2e66] px-2.5 py-4 text-[#edf3fc] transition-transform duration-200 lg:w-[264px] lg:translate-x-0 ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            {/* Brand Lockup */}
            <div className="flex items-center justify-between px-1.5">
              <button
                type="button"
                onClick={() => navigateTo('intro')}
                className="flex items-center gap-2.5 rounded-lg text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-[#facc15]/50 bg-[#c8102e] text-[#facc15] shadow-xs">
                  <Sparkles className="h-[17px] w-[17px]" />
                </span>
                <span className="grid">
                  <span className="font-display-serif text-[15.5px] font-bold leading-tight tracking-tight text-[#facc15] whitespace-nowrap">
                    Mesin Aset Digital
                  </span>
                  <span className="text-[9.5px] font-bold tracking-[0.16em] text-[#e2ecfa]/75 uppercase whitespace-nowrap">
                    Digital Hub Portal
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="inline-grid h-9 w-9 place-items-center rounded-lg text-[#e2ecfa]/80 hover:bg-white/10 hover:text-white lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Integrated Sidebar Search Bar */}
            <div className="mt-4">
              <div className="flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-[#661921]/75 px-3 transition-colors focus-within:border-[#facc15] focus-within:bg-[#6d1b24]">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#e2ecfa]/65" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchValue}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full min-w-0 bg-transparent text-xs text-white placeholder:text-[#e2ecfa]/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {searchValue ? (
                  <button
                    type="button"
                    onClick={() => handleSearchChange('')}
                    aria-label="Hapus pencarian"
                    className="text-[#e2ecfa]/70 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="font-mono-code hidden h-5 w-5 shrink-0 place-items-center rounded border border-white/20 bg-white/10 text-[10px] text-[#e2ecfa]/70 sm:grid">
                    /
                  </kbd>
                )}
              </div>
            </div>

            <nav className="mt-5 grid w-full min-w-0 gap-5" aria-label="Menu Mesin Aset Digital">
              <div className="min-w-0">
                <p className="mb-1.5 px-2.5 text-[10.5px] font-bold tracking-[0.12em] text-[#facc15]/75 uppercase">
                  Menu
                </p>
                <div className="grid min-w-0 gap-1">
                  {menuNav.map(({ id, label, icon: Icon }) => {
                    const isActive =
                      activeTab === id && (id !== 'products' || selectedSection === 'all');
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() =>
                          id === 'products'
                            ? navigateTo('products', null, null, 'all')
                            : navigateTo(id)
                        }
                        className={`flex min-h-[38px] w-full min-w-0 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[12.5px] transition-colors duration-150 whitespace-nowrap ${
                          isActive
                            ? 'bg-[#facc15] font-extrabold text-[#0b1f3f] shadow-xs'
                            : 'font-medium text-[#e8f0fc]/90 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-[16px] w-[16px] shrink-0 ${
                            isActive ? 'text-[#8f0a1f]' : 'text-[#facc15]/85'
                          }`}
                        />
                        <span className="min-w-0 truncate">{label}</span>
                        {id === 'products' && (
                          <span
                            className={`font-mono-code ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                              isActive
                                ? 'bg-[#8f0a1f]/15 text-[#0b1f3f]'
                                : 'bg-[#071e44]/85 text-[#e2ecfa]/85'
                            }`}
                          >
                            {totalCatalogCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Categorized Digital Products Index */}
              <div className="min-w-0">
                <p className="mb-1.5 px-2.5 text-[10.5px] font-bold tracking-[0.12em] text-[#facc15]/75 uppercase">
                  Kategori Produk
                </p>
                <div className="grid min-w-0 gap-1">
                  {CATALOG_SECTIONS.map((sec) => {
                    const isActive =
                      activeTab === 'products' && selectedSection === sec.id;
                    const hasSubs = sec.subs.length > 1;
                    const isExpanded = hasSubs && expandedSidebarSection === sec.id;
                    const subCounts = sectionSubCountsMap.get(sec.id);

                    return (
                      <div key={sec.id} className="min-w-0">
                        <div
                          className={`flex min-h-[36px] w-full min-w-0 items-center rounded-[10px] transition-colors ${
                            isActive
                              ? 'bg-[#facc15] text-[#0b1f3f] shadow-xs'
                              : 'text-[#e8f0fc]/90 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <button
                            type="button"
                            aria-current={isActive && selectedSubIndex === -1 ? 'page' : undefined}
                            onClick={() => handleSelectProductSection(sec.id, -1)}
                            className={`flex min-w-0 flex-1 items-center gap-1.5 py-1.5 pl-2.5 pr-1 text-left text-[12px] whitespace-nowrap ${
                              isActive ? 'font-extrabold' : 'font-medium'
                            }`}
                          >
                            <span
                              className={`font-mono-code w-5 shrink-0 text-[10px] font-bold ${
                                isActive ? 'text-[#8f0a1f]' : 'text-[#facc15]'
                              }`}
                            >
                              {sec.code}
                            </span>
                            <span className="min-w-0 truncate">{sec.name}</span>
                            {!isProductSectionFree(sec.id) && !hasFullAccess && (
                              <Lock
                                className={`h-3 w-3 shrink-0 ${
                                  isActive ? 'text-[#8f0a1f]/80' : 'text-[#facc15]/80'
                                }`}
                                aria-label="Khusus Member Full Akses"
                              />
                            )}
                            <span
                              className={`font-mono-code ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                isActive
                                  ? 'bg-[#8f0a1f]/15 text-[#0b1f3f]'
                                  : 'bg-[#071e44]/85 text-[#e2ecfa]/85'
                              }`}
                            >
                              {sectionCountsMap.get(sec.id) ?? sec.count}
                            </span>
                          </button>

                          {hasSubs ? (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-label={`${isExpanded ? 'Tutup' : 'Buka'} sub kategori ${sec.name}`}
                              onClick={() =>
                                setExpandedSidebarSection((prev) =>
                                  prev === sec.id ? null : sec.id
                                )
                              }
                              className={`mr-1 inline-grid h-6 w-6 shrink-0 place-items-center rounded-md ${
                                isActive
                                  ? 'text-[#0b1f3f] hover:bg-[#8f0a1f]/10'
                                  : 'text-[#e2ecfa]/75 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          ) : (
                            <span className="w-1.5 shrink-0" />
                          )}
                        </div>

                        {isExpanded && (
                          <div className="ml-3.5 mt-1 mb-1.5 grid min-w-0 gap-0.5 border-l border-white/15 pl-2">
                            <button
                              type="button"
                              aria-current={
                                isActive && selectedSubIndex === -1 ? 'page' : undefined
                              }
                              onClick={() => handleSelectProductSection(sec.id, -1)}
                              className={`flex min-h-[30px] w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 text-left text-[11.5px] transition-colors ${
                                isActive && selectedSubIndex === -1
                                  ? 'bg-[#071e44] font-bold text-[#facc15]'
                                  : 'font-medium text-[#e2ecfa]/80 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <span className="min-w-0 truncate">Semua</span>
                              <span className="font-mono-code shrink-0 text-[10px] opacity-80 tabular-nums">
                                {sectionCountsMap.get(sec.id) ?? sec.count}
                              </span>
                            </button>

                            {sec.subs.map((subName, idx) => {
                              const isSubActive = isActive && selectedSubIndex === idx;
                              const subCount = subCounts?.get(idx) ?? 0;
                              return (
                                <button
                                  key={`${sec.id}-sub-${idx}`}
                                  type="button"
                                  aria-current={isSubActive ? 'page' : undefined}
                                  onClick={() => handleSelectProductSection(sec.id, idx)}
                                  className={`flex min-h-[30px] w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 text-left text-[11.5px] transition-colors ${
                                    isSubActive
                                      ? 'bg-[#071e44] font-bold text-[#facc15]'
                                      : 'font-medium text-[#e2ecfa]/80 hover:bg-white/10 hover:text-white'
                                  }`}
                                >
                                  <span className="min-w-0 truncate">{subName}</span>
                                  <span className="font-mono-code shrink-0 text-[10px] opacity-80 tabular-nums">
                                    {subCount}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0">
                <p className="mb-1.5 px-2.5 text-[10.5px] font-bold tracking-[0.12em] text-[#facc15]/75 uppercase">
                  Lainnya
                </p>
                <div className="grid min-w-0 gap-1">
                  {secondaryNav.map(({ id, label, icon: Icon }) => {
                    const isActive = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => navigateTo(id)}
                        className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[12.5px] transition-colors duration-150 whitespace-nowrap ${
                          isActive
                            ? 'bg-[#facc15] font-extrabold text-[#0b1f3f] shadow-xs'
                            : 'font-medium text-[#e8f0fc]/90 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-[16px] w-[16px] shrink-0 ${
                            isActive ? 'text-[#8f0a1f]' : 'text-[#facc15]/85'
                          }`}
                        />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                  {!pwa.isInstalled && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setPwaInstallOpen(true);
                      }}
                      className="flex min-h-[38px] w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[12.5px] font-medium text-[#e8f0fc]/90 transition-colors duration-150 hover:bg-white/10 hover:text-[#facc15] whitespace-nowrap"
                    >
                      <Smartphone className="h-[16px] w-[16px] shrink-0 text-[#facc15]" />
                      <span className="truncate">Pasang di HP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setTraktirOpen(true);
                    }}
                    className="flex min-h-[38px] w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[12.5px] font-medium text-[#e8f0fc]/90 transition-colors duration-150 hover:bg-white/10 hover:text-[#facc15] whitespace-nowrap"
                  >
                    <Coffee className="h-[16px] w-[16px] shrink-0 text-[#facc15]" />
                    <span className="truncate">Traktir Kopi</span>
                  </button>
                  {member && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex min-h-[38px] w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[12.5px] font-medium text-[#ffb8c2] transition-colors duration-150 hover:bg-white/10 hover:text-white whitespace-nowrap"
                    >
                      <LogOut className="h-[16px] w-[16px] shrink-0" />
                      <span className="truncate">Keluar</span>
                    </button>
                  )}
                </div>
              </div>
            </nav>

            <div className="mt-auto pt-6">
              <div className="side-promo rounded-[14px] border border-[#facc15]/30 bg-[#08234d]/90 p-4">
                <div className="mb-2.5 grid h-8 w-8 place-items-center rounded-lg bg-[#facc15] text-[#08234d] shadow-xs">
                  {member && !hasFullAccess ? (
                    <Crown className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </div>
                <strong className="block text-xs font-extrabold text-white">
                  {member
                    ? hasFullAccess
                      ? 'Progres belajarmu'
                      : 'Paket Gratis Aktif'
                    : 'Akses kelas & produk'}
                </strong>
                <p className="mt-1 text-[11px] leading-relaxed text-[#e2ecfa]/75">
                  {member
                    ? hasFullAccess
                      ? totalLessonsCount > 0
                        ? `${completedLessons.size} dari ${totalLessonsCount} pelajaran selesai.`
                        : 'Akses penuh ke seluruh kelas dan 9 kategori aktif.'
                      : 'Terbatas ke E-Course Editing TikTok & 3 kategori produk. Upgrade untuk Full Akses.'
                    : 'Daftar gratis untuk 1 kelas & 3 kategori pilihan, atau beli Full Akses.'}
                </p>
                {member && !hasFullAccess ? (
                  <a
                    href={UPGRADE_FULL_ACCESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#facc15] hover:underline whitespace-nowrap"
                  >
                    Upgrade Full Akses
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      member ? navigateTo('learning') : setAuthModalMode('signup')
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#facc15] hover:underline whitespace-nowrap"
                  >
                    {member ? 'Lihat progres' : 'Daftar gratis'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <small className="mt-4 block px-1 text-[11px] text-[#e2ecfa]/55">
                © {new Date().getFullYear()} Mesin Aset Digital
              </small>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="lg:pl-[264px]">
            {/* Slim Warm-Cream / Elegant Dark Utility Bar */}
            <header className="sticky top-0 z-20 border-b border-[#c6d9f1] bg-[#f3f7fd]/95 backdrop-blur-xs dark:border-[#21447a] dark:bg-[#0b1c38]/95">
              <div className="flex h-[48px] items-center justify-between gap-2 px-3 sm:h-[50px] sm:gap-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    aria-label="Buka menu navigasi"
                    className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-lg text-[#c8102e] hover:bg-[#e0ebfa] lg:hidden dark:text-[#facc15] dark:hover:bg-[#17315e]"
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                  <span className="truncate text-xs font-bold tracking-wide text-[#c8102e] sm:text-[13px] dark:text-[#edf3fc]">
                    {topbarTitle}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((prev) => !prev)}
                    aria-expanded={mobileSearchOpen}
                    aria-label={mobileSearchOpen ? 'Tutup pencarian' : 'Cari di portal'}
                    className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors lg:hidden ${
                      mobileSearchOpen || searchValue
                        ? 'border-[#c8102e] bg-[#c8102e] text-[#facc15] dark:border-[#facc15]/45'
                        : 'border-[#c6d9f1] bg-white text-[#c8102e] hover:bg-[#fef9c3] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#facc15]'
                    }`}
                  >
                    {mobileSearchOpen ? (
                      <X className="h-4 w-4" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </button>

                  <ThemeToggleButton
                    theme={theme}
                    onToggle={toggleTheme}
                    compactOnMobile
                  />

                  <button
                    type="button"
                    onClick={() => navigateTo('intro')}
                    className="hidden h-8 items-center gap-1.5 rounded-full border border-[#c6d9f1] bg-white px-3 text-[11.5px] font-bold text-[#c8102e] transition-colors hover:border-[#e6c656] hover:bg-[#fef9c3] sm:inline-flex whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#facc15]/45 dark:hover:bg-[#1b3664]"
                  >
                    <Home className="h-3.5 w-3.5 text-[#8a6100] dark:text-[#facc15]" />
                    Beranda
                  </button>

                  {member ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigateTo('account')}
                        className="flex h-9 items-center gap-2 rounded-full border border-[#c6d9f1] bg-white pl-1 pr-1 text-[11.5px] font-extrabold text-[#c8102e] transition-colors duration-150 hover:border-[#e6c656] hover:bg-[#fef9c3] whitespace-nowrap shrink-0 sm:h-8 sm:pr-2.5 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#facc15]/45 dark:hover:bg-[#1b3664]"
                      >
                        {memberProfile.avatarDataUrl || member.avatarDataUrl ? (
                          <img
                            src={memberProfile.avatarDataUrl || member.avatarDataUrl}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="h-7 w-7 rounded-full object-cover sm:h-6 sm:w-6"
                          />
                        ) : (
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#c8102e] text-[#facc15] text-[10px] font-extrabold sm:h-6 sm:w-6">
                            {memberInitials || 'MD'}
                          </span>
                        )}
                        <span className="hidden max-w-[120px] truncate sm:inline">
                          {member.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Keluar dari akun"
                        title="Keluar"
                        className="hidden h-8 items-center gap-1 rounded-full border border-[#c6d9f1] bg-white px-2.5 text-[11.5px] font-bold text-[#445978] transition-colors duration-150 hover:border-[#f7b4be] hover:bg-[#feecef] hover:text-[#c8102e] whitespace-nowrap shrink-0 sm:inline-flex dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:border-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAuthModalMode('login')}
                      className="inline-flex h-9 items-center justify-center rounded-full bg-[#c8102e] px-3.5 text-[11.5px] font-extrabold text-[#facc15] shadow-xs transition-colors duration-150 hover:bg-[#9e0b22] whitespace-nowrap shrink-0 sm:h-8"
                    >
                      Masuk
                    </button>
                  )}
                </div>
              </div>

              {mobileSearchOpen && (
                <div className="border-t border-[#c6d9f1] px-3 py-2 lg:hidden dark:border-[#21447a]">
                  <div className="flex h-10 items-center gap-2 rounded-full border border-[#e6c656] bg-white px-3.5 focus-within:border-[#c8102e] dark:border-[#6e5508] dark:bg-[#132b54] dark:focus-within:border-[#facc15]">
                    <Search className="h-4 w-4 shrink-0 text-[#445978] dark:text-[#a3bad8]" />
                    <input
                      ref={mobileSearchInputRef}
                      type="search"
                      value={searchValue}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder={searchPlaceholder}
                      aria-label={searchPlaceholder}
                      className="w-full min-w-0 bg-transparent text-sm text-[#0b1f3f] placeholder:text-[#445978]/70 focus:outline-none dark:text-[#edf3fc] dark:placeholder:text-[#a3bad8]/60 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {searchValue && (
                      <button
                        type="button"
                        onClick={() => handleSearchChange('')}
                        aria-label="Hapus pencarian"
                        className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#445978] hover:bg-[#e0ebfa] dark:text-[#a3bad8]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </header>

            {/* Main Content */}
            <main className="w-full px-3.5 pt-4 pb-28 sm:px-6 sm:pt-5 lg:pb-16">
              {pendingVerificationEmail && !member && (
                <div
                  role="status"
                  className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f4d35e] bg-[#fef9c3] px-4 py-3 text-xs text-[#1e3a5f] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#c9d9ee]"
                >
                  <div>
                    <p className="font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
                      Aktivasi email diperlukan untuk {pendingVerificationEmail}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#445978] dark:text-[#a3bad8]">
                      Klik tautan aktivasi di kotak masuk emailmu (cek juga folder Spam), lalu tekan tombol Verifikasi Email.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setAuthModalMode('verify')}
                      className="inline-flex h-9 items-center rounded-lg bg-[#c8102e] px-3.5 text-xs font-bold text-white hover:bg-[#9e0b22] whitespace-nowrap"
                    >
                      Verifikasi Email
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void signOut(auth);
                        setPendingVerificationEmail(null);
                      }}
                      className="inline-flex h-9 items-center rounded-lg border border-[#f4d35e] bg-white px-3 text-xs font-bold text-[#445978] hover:text-[#c8102e] whitespace-nowrap dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#a3bad8]"
                    >
                      Keluar
                    </button>
                  </div>
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#f4d35e] bg-[#fef9c3] px-4 py-2.5 text-xs font-bold text-[#c8102e] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#facc15]"
                >
                  <span>{notice}</span>
                  <button
                    type="button"
                    onClick={() => setNotice('')}
                    aria-label="Tutup pemberitahuan"
                    className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-md hover:bg-white/60 dark:hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

          {activeTab === 'products' && (
            <ProductsView
              customCatalogItems={customCatalogItems}
              query={productQuery}
              onClearQuery={() => setProductQuery('')}
              selectedSection={selectedSection}
              onSelectSection={(secId) => handleSelectProductSection(secId, -1)}
              selectedSubIndex={selectedSubIndex}
              onSelectSubIndex={(subIdx) =>
                handleSelectProductSection(selectedSection, subIdx)
              }
              member={member}
              hasFullAccess={hasFullAccess}
              onInspectCatalogItem={(item) => setInspectItem(item)}
              onRequireLogin={() => setAuthModalMode('login')}
              onNavigateCourses={() => navigateTo('explore')}
            />
          )}

          {activeTab === 'prompts' && (
            <PromptsView
              query={promptQuery}
              onQueryChange={setPromptQuery}
              onNavigateProducts={() => navigateTo('products', null, null, 'ai')}
            />
          )}

          {activeTab === 'hooks' && (
            <HooksView
              query={hookQuery}
              onQueryChange={setHookQuery}
              onNavigatePrompts={() => navigateTo('prompts')}
            />
          )}

          {activeTab === 'explore' && (
            <CoursesView
              courses={allCourses}
              query={courseQuery}
              onClearQuery={() => setCourseQuery('')}
              member={member}
              hasFullAccess={hasFullAccess}
              completedLessons={completedLessons}
              selectedCourseId={selectedCourseId}
              selectedLessonId={selectedLessonId}
              onSelectCourse={(courseId, lessonId = null) => {
                setSelectedCourseId(courseId);
                setSelectedLessonId(lessonId);
              }}
              onToggleLesson={handleToggleLesson}
              onRequireSignup={() => setAuthModalMode('signup')}
              onNavigateProducts={() => navigateTo('products', null, null, 'all')}
              isAdmin={isFirebaseAdmin}
              firebaseUid={firebaseUser?.uid ?? null}
              onCourseUpdated={refreshCustomContent}
              onNotify={(msg) => setNotice(msg)}
            />
          )}

          {activeTab === 'learning' && (
            <MyLearningView
              courses={allCourses}
              member={member}
              hasFullAccess={hasFullAccess}
              completedLessons={completedLessons}
              onLogin={() => setAuthModalMode('login')}
              onExploreCourses={() => navigateTo('explore')}
              onExploreProducts={() => navigateTo('products', null, null, 'all')}
              onOpenCourse={(courseId) => navigateTo('explore', courseId)}
            />
          )}

          {activeTab === 'workspace' && (
            <WorkspaceView
              apps={workspaceApps}
              hasFullAccess={hasFullAccess}
              isSignedIn={Boolean(member)}
              isAdmin={isFirebaseAdmin}
              onLogin={() => setAuthModalMode('login')}
              onManageInAdmin={() => {
                setPendingAdminTab('workspace');
                navigateTo('admin');
              }}
              onNavigateLearning={() => navigateTo('learning')}
              onExploreProducts={() => navigateTo('products', null, null, 'all')}
            />
          )}

          {activeTab === 'account' && (
            <AccountView
              member={member}
              hasFullAccess={hasFullAccess}
              isAdmin={isFirebaseAdmin}
              profile={memberProfile}
              completedLessonsCount={completedLessons.size}
              onSaveProfile={handleSaveMemberProfile}
              onNavigateLearning={() => navigateTo('learning')}
              onNavigateProducts={() => navigateTo('products', null, null, 'all')}
              onLogin={() => setAuthModalMode('login')}
              onLogout={handleLogout}
            />
          )}

          {activeTab === 'help' && (
            <HelpView
              hasFullAccess={hasFullAccess}
              onNavigateDisclaimer={() => navigateTo('disclaimer')}
            />
          )}

          {activeTab === 'disclaimer' && (
            <DisclaimerView onNavigateHelp={() => navigateTo('help')} />
          )}

          {activeTab === 'admin' && (
            <AdminView
              authReady={authReady}
              firebaseUser={firebaseUser}
              isAdmin={isFirebaseAdmin}
              customCourses={customCourses}
              customCatalogItems={customCatalogItems}
              registeredUsers={registeredUsers}
              fullAccessMembers={fullAccessMembers}
              consultations={consultations}
              workspaceApps={workspaceApps}
              initialAdminTab={pendingAdminTab}
              onConsumeInitialTab={() => setPendingAdminTab(null)}
              onRefreshCustomContent={refreshCustomContent}
              onRefreshRegisteredUsers={refreshRegisteredUsers}
              onRefreshFullAccessMembers={refreshFullAccessMembers}
              onRefreshConsultations={refreshConsultations}
              onRefreshWorkspaceApps={refreshWorkspaceApps}
              onOpenCourse={(courseId) => navigateTo('explore', courseId)}
              onOpenCatalogSection={(secId) =>
                navigateTo('products', null, null, secId)
              }
              onNotify={(msg) => setNotice(msg)}
            />
          )}
        </main>
          </div>

          {/* Mobile Fixed Bottom Navigation Bar */}
          <nav
            aria-label="Navigasi bawah seluler"
            className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#c6d9f1] bg-[#f3f7fd]/95 backdrop-blur-md lg:hidden dark:border-[#21447a] dark:bg-[#0b1c38]/95"
          >
            <div className="grid grid-cols-5 items-center">
              {(
                [
                  { id: 'products', label: 'Produk', icon: Package },
                  { id: 'prompts', label: 'Prompt', icon: MessageSquareQuote },
                  { id: 'hooks', label: 'Hook', icon: Megaphone },
                  { id: 'explore', label: 'Kelas', icon: Compass },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() =>
                      id === 'products'
                        ? navigateTo('products', null, null, 'all')
                        : navigateTo(id)
                    }
                    className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] transition-colors ${
                      isActive
                        ? 'font-extrabold text-[#c8102e] dark:text-[#facc15]'
                        : 'font-medium text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-11 place-items-center rounded-full transition-colors ${
                        isActive ? 'bg-[#c8102e]/12 dark:bg-[#facc15]/15' : ''
                      }`}
                    >
                      <Icon className="h-[19px] w-[19px]" />
                    </span>
                    <span className="truncate whitespace-nowrap">{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-label="Buka semua menu"
                onClick={() => setMobileMenuOpen(true)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] transition-colors ${
                  mobileMenuOpen ||
                  activeTab === 'learning' ||
                  activeTab === 'workspace' ||
                  activeTab === 'account' ||
                  activeTab === 'help' ||
                  activeTab === 'disclaimer' ||
                  activeTab === 'admin'
                    ? 'font-extrabold text-[#c8102e] dark:text-[#facc15]'
                    : 'font-medium text-[#445978] hover:text-[#0b1f3f] dark:text-[#a3bad8] dark:hover:text-[#edf3fc]'
                }`}
              >
                <span className="grid h-7 w-11 place-items-center rounded-full">
                  <Menu className="h-[19px] w-[19px]" />
                </span>
                <span className="truncate whitespace-nowrap">Menu</span>
              </button>
            </div>
          </nav>
        </>
      )}

      {/* Interactive Modals */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          pendingVerificationEmail={
            authModalMode === 'verify' ? pendingVerificationEmail : null
          }
          onClose={() => setAuthModalMode(null)}
          onSuccess={handleAuthSuccess}
        />
      )}

      <CatalogItemModal
        item={inspectItem}
        member={member}
        hasFullAccess={hasFullAccess}
        onClose={() => setInspectItem(null)}
        onRequireLogin={() => setAuthModalMode('login')}
      />

      <TraktirKopiModal
        open={traktirOpen}
        onClose={() => setTraktirOpen(false)}
      />

      <PWAInstallModal
        open={pwaInstallOpen}
        onClose={() => setPwaInstallOpen(false)}
        isInstallable={pwa.isInstallable}
        onInstall={pwa.install}
        isIOS={pwa.isIOS}
      />

      <OfflineIndicator hasBottomNav={activeTab !== 'intro'} />

      <FloatingWhatsAppContact
        hidden={Boolean(authModalMode || inspectItem || traktirOpen || pwaInstallOpen)}
        hasBottomNav={activeTab !== 'intro'}
      />
    </div>
  );
}
