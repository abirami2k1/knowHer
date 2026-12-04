import type { CycleDto } from '@shared/types';
import { useState } from 'react';
import { EditStartSheet } from '@/components/cycle/EditStartSheet';
import { RemoveStartSheet } from '@/components/cycle/RemoveStartSheet';
import { Button } from '@/components/ui/Button';
import { Card, Eyebrow } from '@/components/ui/Card';
import { formatCalendarDate } from '@/lib/dates';

/**
 * Fixing a period start that went in wrong. A start is her own record (D3), so
 * she can always move it or take it back; her logged days are never touched.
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
  const [open, setOpen] = useState<'edit' | 'remove' | null>(null);
  const close = () => setOpen(null);

  return (
    <Card className="space-y-3 p-5">
      <div>
        <Eyebrow>Period start</Eyebrow>
        <p className="mt-1.5 text-ink">{formatCalendarDate(cycle.startDate)}</p>
      </div>
      <Button variant="secondary" onClick={() => setOpen('edit')}>
        Change start date
      </Button>
      <Button variant="ghost" onClick={() => setOpen('remove')} className="text-primary">
        This wasn't a period start
      </Button>

      <EditStartSheet open={open === 'edit'} cycle={cycle} onClose={close} />
      <RemoveStartSheet
        open={open === 'remove'}
        cycle={cycle}
        hasEarlier={hasEarlier}
        onClose={close}
        onRemoved={() => {
          close();
          onDeleted();
        }}
      />
    </Card>
  );
}
