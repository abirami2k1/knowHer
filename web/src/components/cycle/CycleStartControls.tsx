import type { CycleDto } from '@shared/types';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, Eyebrow } from '@/components/ui/Card';
import { Sheet } from '@/components/ui/Sheet';
import { useDeleteCycle } from '@/hooks/useCycles';
import { formatCalendarDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/**
 * Fixing a period start that went in wrong. A start is her own record (D3), so
 * she can always take one back; her logged days are never touched by it.
 */
export function CycleStartControls({
  cycle,
  hasEarlier,
  onDeleted,
}: {
  cycle: CycleDto;
  /** Whether an earlier cycle exists to take this one's days back. */
  hasEarlier: boolean;
  onDeleted: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteCycle();

  async function onRemove() {
    try {
      await remove.mutateAsync(cycle.id);
      setConfirming(false);
      onDeleted();
      toast.success('Period start removed.');
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <Card className="space-y-3 p-5">
      <div>
        <Eyebrow>Period start</Eyebrow>
        <p className="mt-1.5 text-ink">{formatCalendarDate(cycle.startDate)}</p>
      </div>
      <Button variant="ghost" onClick={() => setConfirming(true)} className="text-primary">
        This wasn't a period start
      </Button>

      <Sheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Remove this period start?"
        footer={
          <div className="space-y-3">
            <Button onClick={onRemove} loading={remove.isPending}>
              Remove it
            </Button>
            <Button
              variant="secondary"
              onClick={() => setConfirming(false)}
              disabled={remove.isPending}
            >
              Keep it
            </Button>
          </div>
        }
      >
        <p className="text-[15px] leading-relaxed text-ink-soft">
          {hasEarlier
            ? `The days from ${formatCalendarDate(cycle.startDate)} go back to the cycle before it, as if this start had never been recorded.`
            : `This is your earliest cycle, so its days won't belong to any cycle until you record another period start.`}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Everything you logged on those days stays exactly as it is.
        </p>
      </Sheet>
    </Card>
  );
}
