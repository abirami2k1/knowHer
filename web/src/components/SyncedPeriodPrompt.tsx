import { toast } from 'sonner';
import { PeriodStartPrompt } from '@/components/log/PeriodStartPrompt';
import { useStartCycle } from '@/hooks/useCycles';
import { useDeclinePeriodStart } from '@/hooks/useLogs';
import { todayIsoDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/**
 * The period-start question for a day that was saved offline (D3). Online, the
 * Log page asks the moment she saves; offline that moment passed, so it is
 * asked here once the day has synced — exactly once, whatever she answers.
 */
export function SyncedPeriodPrompt({
  date,
  onSettled,
}: {
  date: string | null;
  onSettled: () => void;
}) {
  const startCycle = useStartCycle();
  const decline = useDeclinePeriodStart();

  async function onConfirm() {
    if (!date) return;
    try {
      await startCycle.mutateAsync({ startDate: date, today: todayIsoDate() });
      toast.success('New cycle started.');
      onSettled();
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  async function onDecline() {
    if (!date) return;
    try {
      await decline.mutateAsync(date);
      onSettled();
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <PeriodStartPrompt
      open={date !== null}
      date={date ?? todayIsoDate()}
      saving={startCycle.isPending || decline.isPending}
      onConfirm={onConfirm}
      onDecline={onDecline}
      onDismiss={onSettled}
    />
  );
}
