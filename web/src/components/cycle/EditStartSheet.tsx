import type { CycleDto } from '@shared/types';
import { useState } from 'react';
import { toast } from 'sonner';
import { DateSwitcher } from '@/components/log/DateSwitcher';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { useEditCycleStart } from '@/hooks/useCycles';
import { todayIsoDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/**
 * Move a period start that went in a day or two off. The cycle before it ends
 * the day before the new date; a date that would cross a neighbouring cycle is
 * refused by the API with words she can act on.
 */
export function EditStartSheet({
  open,
  cycle,
  onClose,
}: {
  open: boolean;
  cycle: CycleDto;
  onClose: () => void;
}) {
  const [date, setDate] = useState(cycle.startDate);
  const edit = useEditCycleStart();
  const unchanged = date === cycle.startDate;

  async function onSave() {
    try {
      await edit.mutateAsync({ id: cycle.id, startDate: date, today: todayIsoDate() });
      onClose();
      toast.success('Start date changed.');
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        setDate(cycle.startDate);
        onClose();
      }}
      title="Change the start date"
      footer={
        <Button onClick={onSave} loading={edit.isPending} disabled={unchanged}>
          Save
        </Button>
      }
    >
      <p className="text-[15px] leading-relaxed text-ink-soft">
        Pick the first day of real bleeding. The cycle before this one will end the day before. Your
        logged days don't change — only which cycle they count towards.
      </p>
      <div className="mt-5">
        <DateSwitcher date={date} onChange={setDate} label="First day of this period" />
      </div>
    </Sheet>
  );
}
