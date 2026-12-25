import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#eef4fc] p-6 text-[#0b1f3f] dark:bg-[#07142b] dark:text-[#edf3fc]">
          <div className="max-w-md rounded-2xl border border-[#cfe0f5] bg-white p-7 text-center shadow-sm dark:border-[#21447a] dark:bg-[#0e2244]">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#feecef] text-[#c8102e] dark:bg-rose-950/50 dark:text-rose-200">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#0b1f3f] dark:text-[#edf3fc]">
              Terjadi Gangguan Memuat Halaman
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#445978] dark:text-[#a3bad8]">
              Silakan muat ulang halaman. Jika kendala terus berulang, periksa konfigurasi atau akses akun Anda.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#c8102e] px-4 text-xs font-bold text-white hover:bg-[#a80d26]"
            >
              <RotateCcw className="h-4 w-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
