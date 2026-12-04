import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, Eyebrow } from '@/components/ui/Card';
import { useStartCycle } from '@/hooks/useCycles';
import { useDeclinePeriodStart } from '@/hooks/useLogs';
import { formatCalendarDate, todayIsoDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/**
 * D3's reconciliation nudge: bleeding she logged that no cycle starts on and
 * that she never answered for. Asked once more, gently, as a question — the
 * API picks the day; either answer makes the card go away for good.
 */
export function UnexplainedBleeding({ date }: { date: string | null }) {
  const startCycle = useStartCycle();
  const decline = useDeclinePeriodStart();
  if (!date) return null;
  const busy = startCycle.isPending || decline.isPending;

  async function answer(yes: boolean) {
    if (!date) return;
    try {
      if (yes) {
        await startCycle.mutateAsync({ startDate: date, today: todayIsoDate() });
        toast.success('New cycle started.');
      } else {
        await decline.mutateAsync(date);
        toast.success("Noted — we won't ask about that day again.");
      }
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <Card as="section" aria-labelledby="unexplained-title" className="space-y-4 p-5">
      <div>
        <Eyebrow className="text-menstrual">A quick check</Eyebrow>
        <h2 id="unexplained-title" className="mt-1.5 font-display text-title text-ink">
          Was {formatCalendarDate(date)} the start of a period?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          You logged bleeding that day, and no cycle starts there yet. Either answer is fine — the
          day stays logged as it is.
        </p>
      </div>
      <div className="space-y-3">
        <Button onClick={() => answer(true)} loading={startCycle.isPending} disabled={busy}>
          Yes, it started then
        </Button>
        <Button
          variant="secondary"
          onClick={() => answer(false)}
          loading={decline.isPending}
          disabled={busy}
        >
          No, it wasn't
        </Button>
      </div>
    </Card>
  );
}
