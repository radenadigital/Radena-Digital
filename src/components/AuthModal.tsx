import React, { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  MailCheck,
  RefreshCw,
  X,
} from 'lucide-react';
import { FIREBASE_PROJECT_ID, auth, googleProvider } from '../firebase';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'forgot-email' | 'verify';

export interface MemberUser {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  avatarDataUrl?: string;
  authSource?: 'google' | 'email';
}

interface AuthModalProps {
  initialMode: AuthMode;
  pendingVerificationEmail?: string | null;
  onClose: () => void;
  onSuccess: (member: MemberUser, notice?: string) => void;
}

const COPY: Record<AuthMode, { title: string; subtitle: string; submit: string }> = {
  login: {
    title: 'Selamat datang kembali',
    subtitle: 'Masuk dengan akun terverifikasi untuk mengakses kelas dan katalog.',
    submit: 'Masuk',
  },
  signup: {
    title: 'Buat akun gratis',
    subtitle: 'Masukkan email aktifmu. Kami akan mengirim tautan aktivasi agar hanya email asli yang dapat menjadi anggota.',
    submit: 'Daftar & Kirim Aktivasi Email',
  },
  forgot: {
    title: 'Lupa kata sandi?',
    subtitle: 'Masukkan email terdaftar untuk menerima tautan pengaturan ulang kata sandi.',
    submit: 'Kirim tautan pemulihan',
  },
  'forgot-email': {
    title: 'Lupa Nama Email?',
    subtitle: 'Temukan kembali email yang kamu gunakan untuk mendaftar atau masuk ke Mesin Aset Digital.',
    submit: 'Lanjutkan dengan Google',
  },
  verify: {
    title: 'Aktivasi Email Diperlukan',
    subtitle: 'Keanggotaan hanya aktif setelah kamu menekan tautan verifikasi yang kami kirim ke kotak masuk emailmu.',
    submit: 'Saya Sudah Aktivasi Email',
  },
};

export function AuthModal({
  initialMode,
  pendingVerificationEmail = null,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<AuthMode>(
    pendingVerificationEmail ? 'verify' : initialMode
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState(pendingVerificationEmail || '');
  const [password, setPassword] = useState('');
  const [pendingEmail, setPendingEmail] = useState(pendingVerificationEmail || '');
  const [error, setError] = useState('');
  const [unauthorizedHost, setUnauthorizedHost] = useState('');
  const [providerDisabled, setProviderDisabled] = useState(false);
  const [copiedHost, setCopiedHost] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError('');
    setSuccessMsg('');
    setUnauthorizedHost('');
    setProviderDisabled(false);
  }

  function mapFirebaseAuthError(err: unknown): string {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/popup-closed-by-user') {
      return 'Login Google dibatalkan.';
    }
    if (code === 'auth/unauthorized-domain') {
      setUnauthorizedHost(window.location.hostname || 'domain-ini');
      return 'Domain situs ini perlu didaftarkan sekali di Firebase Console agar autentikasi diizinkan.';
    }
    if (code === 'auth/operation-not-allowed') {
      setProviderDisabled(true);
      return 'Metode login Email/Password belum diaktifkan di Firebase Console.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa kata sandi.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Email atau kata sandi tidak cocok.';
    }
    if (code === 'auth/weak-password') {
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    }
    if (code === 'auth/invalid-email') {
      return 'Masukkan alamat email yang valid.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    }
    return 'Terjadi kendala saat memproses akun. Silakan coba lagi.';
  }

  async function handleGoogleSignIn() {
    setError('');
    setUnauthorizedHost('');
    setProviderDisabled(false);
    setCopiedHost(false);
    setSuccessMsg('');
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const googleMember: MemberUser = {
        id: user.uid,
        name:
          user.displayName?.trim() ||
          user.email?.split('@')[0] ||
          'Anggota Mesin Aset Digital',
        email: (user.email || '').toLowerCase(),
        joinedAt: 'Hari ini',
        avatarDataUrl: user.photoURL || undefined,
        authSource: 'google',
      };
      onSuccess(
        googleMember,
        `Berhasil masuk dengan Google sebagai ${googleMember.name}.`
      );
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyUnauthorizedHost() {
    if (!unauthorizedHost) return;
    try {
      await navigator.clipboard.writeText(unauthorizedHost);
      setCopiedHost(true);
      setTimeout(() => setCopiedHost(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  async function handleCheckVerification() {
    setError('');
    setSuccessMsg('');
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setError('Sesi pendaftaran tidak ditemukan. Silakan masuk kembali.');
      return;
    }

    setBusy(true);
    try {
      await currentUser.reload();
      const refreshed = auth.currentUser;
      if (!refreshed?.emailVerified) {
        setError(
          'Email belum terverifikasi. Klik tautan aktivasi di kotak masuk (atau folder Spam/Promosi), lalu tekan tombol ini lagi.'
        );
        return;
      }

      const verifiedMember: MemberUser = {
        id: refreshed.uid,
        name:
          refreshed.displayName?.trim() ||
          refreshed.email?.split('@')[0] ||
          'Anggota Mesin Aset Digital',
        email: (refreshed.email || pendingEmail).toLowerCase(),
        joinedAt: 'Hari ini',
        avatarDataUrl: refreshed.photoURL || undefined,
        authSource: 'email',
      };
      onSuccess(
        verifiedMember,
        `Email berhasil diaktivasi! Selamat datang, ${verifiedMember.name}.`
      );
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResendVerification() {
    setError('');
    setSuccessMsg('');
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setError('Silakan masuk kembali dengan email dan kata sandimu untuk mengirim ulang link aktivasi.');
      return;
    }
    setBusy(true);
    try {
      await sendEmailVerification(currentUser);
      setSuccessMsg(
        `Tautan aktivasi baru dikirim ke ${currentUser.email || pendingEmail}. Periksa kotak masuk atau folder Spam.`
      );
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelVerification() {
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      await signOut(auth);
      setPendingEmail('');
      setMode('login');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (mode === 'verify') {
      await handleCheckVerification();
      return;
    }

    setError('');
    setSuccessMsg('');
    setUnauthorizedHost('');
    setProviderDisabled(false);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (mode === 'forgot') {
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setSuccessMsg(
          `Tautan reset kata sandi telah dikirim ke ${trimmedEmail}. Periksa kotak masuk atau folder Spam.`
        );
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const trimmedName = name.trim();
        if (trimmedName.length < 2) {
          setError('Nama lengkap minimal 2 karakter.');
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: trimmedName });
        await sendEmailVerification(cred.user);
        setPendingEmail(trimmedEmail);
        setMode('verify');
        setSuccessMsg(
          `Link aktivasi dikirim ke ${trimmedEmail}. Buka emailmu dan klik tautannya untuk mengaktifkan keanggotaan.`
        );
        return;
      }

      // Mode: login
      const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      if (!cred.user.emailVerified) {
        setPendingEmail((cred.user.email || trimmedEmail).toLowerCase());
        setMode('verify');
        setError(
          'Email ini belum diaktivasi. Klik tautan aktivasi di kotak masukmu atau kirim ulang email aktivasi.'
        );
        return;
      }

      const memberUser: MemberUser = {
        id: cred.user.uid,
        name:
          cred.user.displayName?.trim() ||
          cred.user.email?.split('@')[0] ||
          'Anggota Mesin Aset Digital',
        email: (cred.user.email || trimmedEmail).toLowerCase(),
        joinedAt: 'Hari ini',
        avatarDataUrl: cred.user.photoURL || undefined,
        authSource: 'email',
      };
      onSuccess(memberUser, `Selamat datang kembali, ${memberUser.name}.`);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  const copy = COPY[mode];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(430px,calc(100%-32px))] max-h-[90dvh] rounded-2xl border border-[#cfe0f5] bg-white p-6 text-[#0b1f3f] shadow-2xl backdrop:bg-[#05142d]/60 backdrop:backdrop-blur-xs dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#c8102e] text-[#facc15] shadow-xs">
          {mode === 'verify' ? (
            <MailCheck className="h-5 w-5" />
          ) : (
            <BookOpen className="h-5 w-5" />
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Tutup jendela akun"
          className="inline-grid h-10 w-10 place-items-center rounded-lg text-[#445978] transition-colors duration-150 hover:bg-[#fde7eb] hover:text-[#c8102e] dark:text-[#a3bad8] dark:hover:bg-[#17315e] dark:hover:text-[#facc15]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <h2
        id="auth-dialog-title"
        className="mt-4 text-2xl font-extrabold tracking-tight text-[#0b1f3f] dark:text-[#edf3fc]"
      >
        {copy.title}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#445978] dark:text-[#a3bad8]">
        {copy.subtitle}
      </p>

      {mode === 'verify' ? (
        <div className="mt-5 grid gap-3.5">
          <div className="rounded-xl border border-[#f4d35e] bg-[#fefce8] p-4 text-xs leading-relaxed text-[#1e3a5f] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#c9d9ee]">
            <p className="font-bold text-[#0b1f3f] dark:text-[#edf3fc]">
              Email menunggu aktivasi:
            </p>
            <p className="mt-0.5 break-all font-extrabold text-[#c8102e] dark:text-[#facc15]">
              {pendingEmail || auth.currentUser?.email || email}
            </p>
            <p className="mt-2">
              1. Buka kotak masuk atau folder <strong>Spam / Promosi</strong>.<br />
              2. Klik tautan verifikasi dari Firebase / Mesin Aset Digital.<br />
              3. Kembali ke sini dan tekan tombol aktivasi di bawah.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#f7b4be] bg-[#feecef] px-3 py-2.5 text-xs font-medium text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {error}
            </p>
          )}

          {successMsg && (
            <p
              role="status"
              className="rounded-lg border border-[#c7e2cf] bg-[#eaf6ee] px-3 py-2.5 text-xs font-medium text-[#246047] dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              {successMsg}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleCheckVerification}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-4 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
            {busy ? 'Memeriksa status...' : 'Saya Sudah Aktivasi Email'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#bcd1ed] bg-white px-3 text-xs font-bold text-[#0b1f3f] hover:bg-[#eef4fc] disabled:opacity-60 whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:bg-[#1b3664]"
            >
              Kirim Ulang Link
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleCancelVerification}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#cfe0f5] bg-white px-3 text-xs font-bold text-[#445978] hover:bg-[#feecef] hover:text-[#c8102e] disabled:opacity-60 whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#a3bad8] dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
            >
              Ganti Email
            </button>
          </div>
        </div>
      ) : mode === 'forgot-email' ? (
        <div className="mt-5 grid gap-3.5">
          <div className="grid gap-2.5 rounded-xl border border-[#f4d35e] bg-[#f3f7fd] p-4 text-xs leading-relaxed text-[#1e3a5f] dark:border-[#6e5508] dark:bg-[#17253e] dark:text-[#c9d9ee]">
            <p className="font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
              Cara menemukan email akunmu:
            </p>
            <p>
              <strong>1. Cek Kotak Masuk Gmail / Email:</strong> Ketik kata kunci{' '}
              <span className="font-semibold text-[#c8102e] dark:text-[#facc15]">
                Mesin Aset Digital
              </span>{' '}
              atau{' '}
              <span className="font-semibold text-[#c8102e] dark:text-[#facc15]">
                noreply
              </span>{' '}
              di pencarian email untuk melihat email aktivasi yang pernah dikirim.
            </p>
            <p>
              <strong>2. Pilih Akun Google Langsung:</strong> Tekan tombol Google di bawah untuk melihat daftar akun Google yang aktif di perangkat ini.
            </p>
            <p>
              <strong>3. Khusus Pembeli / Admin:</strong> Jika masih lupa, hubungi admin atau cek langsung di daftar akun Firebase Console.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#f7b4be] bg-[#feecef] px-3 py-2.5 text-xs font-medium text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
          >
            {busy ? 'Membuka Google...' : 'Cek & Lanjutkan dengan Google'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => switchMode('login')}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#bcd1ed] bg-white px-4 text-xs font-bold text-[#0b1f3f] hover:bg-[#eef4fc] whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:bg-[#1b3664]"
          >
            Kembali ke masuk
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-5 grid gap-3.5">
            {mode === 'signup' && (
              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                Nama lengkap
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap kamu"
                  className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                />
              </label>
            )}

            <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
              Email aktif
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
              />
            </label>

            {mode !== 'forgot' && (
              <label className="grid gap-1.5 text-xs font-semibold text-[#0b1f3f] dark:text-[#edf3fc]">
                Kata sandi
                <input
                  type="password"
                  name="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="h-11 w-full rounded-lg border border-[#bcd1ed] bg-white px-3 text-sm text-[#0b1f3f] placeholder:text-[#5a7191] focus:border-[#c8102e] focus:outline-none dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:placeholder:text-[#6f86a6] dark:focus:border-[#facc15]"
                />
              </label>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => switchMode('forgot-email')}
                  className="text-xs font-bold text-[#8a6100] hover:underline dark:text-[#facc15]"
                >
                  Lupa nama email?
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                >
                  Lupa kata sandi?
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="grid gap-2 rounded-lg border border-[#f7b4be] bg-[#feecef] px-3 py-2.5 text-xs text-[#c8102e] dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <p className="font-medium">{error}</p>
                {providerDisabled && (
                  <div className="grid gap-1.5 border-t border-[#f7b4be] pt-2 text-[11px] text-[#1e3a5f] dark:border-rose-800 dark:text-rose-100">
                    <p>
                      Aktifkan provider <strong>Email/Password</strong> di Firebase Console agar pendaftaran email berjalan.
                    </p>
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-1 font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                    >
                      Buka Sign-in Method di Firebase Console
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                {unauthorizedHost && (
                  <div className="grid gap-2 border-t border-[#f7b4be] pt-2 text-[11px] text-[#1e3a5f] dark:border-rose-800 dark:text-rose-100">
                    <div className="flex items-center gap-2">
                      <code className="font-mono-code min-w-0 flex-1 truncate rounded-md border border-[#d4e2f4] bg-white px-2 py-1 font-semibold text-[#0b1f3f] dark:border-[#21447a] dark:bg-[#0e2244] dark:text-[#edf3fc]">
                        {unauthorizedHost}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyUnauthorizedHost}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-[#d4e2f4] bg-white px-2 text-[11px] font-bold text-[#c8102e] hover:bg-[#fde7eb] whitespace-nowrap shrink-0 dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#facc15]"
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

            {successMsg && (
              <p
                role="status"
                className="rounded-lg bg-[#eaf6ee] px-3 py-2 text-xs font-medium text-[#246047] dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || (mode === 'forgot' && Boolean(successMsg))}
              className="mt-1 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#c8102e] px-4 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-[#a80d26] disabled:opacity-60 whitespace-nowrap"
            >
              {busy ? 'Memproses...' : copy.submit}
            </button>
          </form>

          {mode !== 'forgot' && (
            <div className="mt-4 grid gap-2 border-t border-[#cfe0f5] pt-4 dark:border-[#21447a]">
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#bcd1ed] bg-white px-4 text-xs font-bold text-[#0b1f3f] transition-colors duration-150 hover:bg-[#eef4fc] disabled:opacity-60 whitespace-nowrap dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:bg-[#1b3664]"
              >
                Lanjutkan dengan Google (Otomatis Terverifikasi)
              </button>
            </div>
          )}

          <p className="mt-4 text-center text-xs text-[#445978] dark:text-[#a3bad8]">
            {mode === 'login' ? (
              <>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                >
                  Daftar gratis
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-[#c8102e] hover:underline dark:text-[#facc15]"
                >
                  Kembali ke masuk
                </button>
              </>
            )}
          </p>
        </>
      )}
    </dialog>
  );
}
