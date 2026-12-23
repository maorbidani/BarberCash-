import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 sm:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-40 flex items-center gap-2.5 rounded-2xl bg-[#F7F0E2] border border-[#DCCAA6] px-4 py-3 text-xs font-medium text-[#6C5225] shadow-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>אין חיבור לאינטרנט — מוצגים הנתונים האחרונים שנשמרו במכשיר.</span>
    </div>
  );
}
