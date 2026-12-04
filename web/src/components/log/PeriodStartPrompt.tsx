import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { formatCalendarDate } from '@/lib/dates';

/**
 * A period start is always her decision, never inferred from a flow log (D3).
 * Three honest answers: yes (a cycle starts), no (remembered, never asked
 * again), or closing the sheet — not sure yet, so Home asks once more later.
 * The bleeding day stays exactly as logged whichever she picks.
 */
export function PeriodStartPrompt({
  open,
  date,
  saving,
  onConfirm,
  onDecline,
  onDismiss,
}: {
  open: boolean;
  date: string;
  saving: boolean;
  onConfirm: () => void;
  onDecline: () => void;
  onDismiss: () => void;
}) {
  return (
    <Sheet open={open} onClose={onDismiss} title="Is this the start of your period?">
      <p className="text-[15px] leading-relaxed text-ink-soft">
        You logged bleeding on {formatCalendarDate(date)}. If that was the first day of your period,
        knowHer will start a new cycle from it.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Not sure? Just close this — the day stays logged, and knowHer will check with you once more
        later.
      </p>
      <div className="mt-6 space-y-3">
        <Button onClick={onConfirm} loading={saving}>
          Yes, my period started
        </Button>
        <Button variant="secondary" onClick={onDecline} disabled={saving}>
          No, it wasn't
        </Button>
      </div>
    </Sheet>
  );
}
