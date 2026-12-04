import type { CycleDto } from '@shared/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { useDeleteCycle } from '@/hooks/useCycles';
import { formatCalendarDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/** Confirm taking back a period start. Says where its days go; her logs stay put. */
export function RemoveStartSheet({
  open,
  cycle,
  hasEarlier,
  onClose,
  onRemoved,
}: {
  open: boolean;
  cycle: CycleDto;
  hasEarlier: boolean;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const remove = useDeleteCycle();

  async function onRemove() {
    try {
      await remove.mutateAsync(cycle.id);
      onRemoved();
      toast.success('Period start removed.');
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Remove this period start?"
      footer={
        <div className="space-y-3">
          <Button onClick={onRemove} loading={remove.isPending}>
            Remove it
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={remove.isPending}>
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
  );
}
