import { Droplet } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { DateSwitcher } from '@/components/log/DateSwitcher';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { isCycleStart, useCycles, useStartCycle } from '@/hooks/useCycles';
import { todayIsoDate } from '@/lib/dates';
import { friendlyError } from '@/lib/errors';

/**
 * "My period started" — the explicit way to begin a cycle (D3). She doesn't have
 * to log bleeding first or wait for a prompt: one tap opens the sheet on `date`,
 * a second confirms. The current cycle closes the day before.
 */
export function PeriodStartAction({
  date = todayIsoDate(),
  offerLogLink = false,
}: {
  /** The day the sheet opens on; she can move it back. */
  date?: string;
  /** After starting, offer a shortcut to log that day's flow (Home only — Log is already there). */
  offerLogLink?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState(date);
  const cycles = useCycles();
  const startCycle = useStartCycle();
  const navigate = useNavigate();
  const alreadyStart = isCycleStart(cycles.data, chosen);

  function openSheet() {
    setChosen(date);
    setOpen(true);
  }

  async function onConfirm() {
    try {
      await startCycle.mutateAsync({ startDate: chosen, today: todayIsoDate() });
      setOpen(false);
      toast.success(
        'New cycle started.',
        offerLogLink
          ? {
              action: {
                label: 'Log the flow',
                onClick: () => navigate(`/app/log?date=${chosen}`),
              },
            }
          : undefined,
      );
    } catch (error) {
      toast.error(friendlyError(error));
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={openSheet}>
        <Droplet aria-hidden className="mr-2 size-4" strokeWidth={1.8} />
        My period started
      </Button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="When did your period start?"
        footer={
          <Button onClick={onConfirm} loading={startCycle.isPending} disabled={alreadyStart}>
            Start a new cycle
          </Button>
        }
      >
        <p className="text-[15px] leading-relaxed text-ink-soft">
          Pick the first day of real bleeding — not spotting. Your current cycle ends the day
          before, and a new one begins.
        </p>
        <div className="mt-5">
          <DateSwitcher date={chosen} onChange={setChosen} label="First day of your period" />
        </div>
        {alreadyStart && (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            A cycle already starts on this day.
          </p>
        )}
      </Sheet>
    </>
  );
}
