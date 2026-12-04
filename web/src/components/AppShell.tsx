import { useOffline } from '@/hooks/useOffline';
import { BottomNav } from './BottomNav';
import { OfflineBanner } from './OfflineBanner';
import { PageTransition } from './PageTransition';
import { SyncedPeriodPrompt } from './SyncedPeriodPrompt';

/**
 * Mobile-first shell: a single centered column (narrow on desktop too) with the
 * bottom nav pinned. The grain layer keeps the warm page from reading as flat.
 */
export function AppShell() {
  // Called once here: it owns the sync, so a second caller would replay twice.
  const offline = useOffline();
  return (
    <div className="grain min-h-dvh">
      <div aria-hidden className="grain-after" />
      <main className="mx-auto w-full max-w-md px-5 pt-8 pb-32">
        <OfflineBanner isOnline={offline.isOnline} pending={offline.pending} />
        <PageTransition />
      </main>
      <BottomNav />
      <SyncedPeriodPrompt date={offline.periodQuestion} onSettled={offline.settlePeriodQuestion} />
    </div>
  );
}
