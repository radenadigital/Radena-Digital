import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  hasBottomNav?: boolean;
}

export function OfflineIndicator({ hasBottomNav = false }: OfflineIndicatorProps) {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border border-[#facc15]/45 bg-[#0b1f3f]/95 px-3.5 py-2.5 text-[12.5px] font-medium text-[#f3f7fd] shadow-lg backdrop-blur-sm ${
        hasBottomNav ? 'bottom-[calc(76px+env(safe-area-inset-bottom))] lg:bottom-5' : 'bottom-5'
      }`}
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#facc15]" />
      <span>Mode offline — menampilkan konten tersimpan.</span>
    </div>
  );
}
