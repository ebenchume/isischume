import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-lg border border-[var(--color-line-strong)] bg-[#7d1142] px-3.5 py-2 text-xs font-medium text-white shadow-md md:bottom-6"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#ffd98f]" aria-hidden="true" />
      <span>Modo offline · A mostrar memórias guardadas</span>
    </div>
  );
}
