import { useState } from 'react';
import { BbtChart } from '@/components/cycle/BbtChart';
import { CycleFacts } from '@/components/cycle/CycleFacts';
import { CycleNotes } from '@/components/cycle/CycleNotes';
import { CycleStartControls } from '@/components/cycle/CycleStartControls';
import { MucusRow } from '@/components/cycle/MucusRow';
import { Card, Eyebrow } from '@/components/ui/Card';
import { useAssessment } from '@/hooks/useAssessment';
import { useCycles } from '@/hooks/useCycles';
import { formatCalendarDate } from '@/lib/dates';
import { Loading, SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { LineChart } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * The cycle chart. Every value shown is decided by the API's rule engine —
 * this screen contains no cycle math of its own.
 */
export default function Cycle() {
  const cycles = useCycles();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // A selection can vanish (a removed start); fall back to the newest cycle.
  const selected = cycles.data?.find((c) => c.id === selectedId) ?? cycles.data?.[0];
  const cycleId = selected?.id;
  const assessment = useAssessment(cycleId);

  if (cycles.isPending) {
    return (
      <Loading label="Opening your chart">
        <SkeletonCard lines={1} />
        <SkeletonCard lines={5} />
      </Loading>
    );
  }

  if (!cycles.data?.length) {
    return (
      <section aria-labelledby="cycle-title" className="space-y-5">
        <header>
          <Eyebrow>Your chart</Eyebrow>
          <h1 id="cycle-title" className="mt-2 font-display text-display text-ink">
            Not started yet
          </h1>
        </header>
        <EmptyState
          icon={LineChart}
          title="Your chart begins with your first period start"
          body="Log one from the daily log and it will appear here."
          action={
            <Link to="/app/log" className="font-medium text-primary underline underline-offset-4">
              Go to the daily log
            </Link>
          }
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="cycle-title" className="space-y-5">
      <header>
        <Eyebrow>Your chart</Eyebrow>
        <h1 id="cycle-title" className="mt-2 font-display text-display text-ink">
          Reading the pattern
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Ovulation is only ever confirmed after it has happened — never predicted.
        </p>
      </header>

      <label className="block">
        <span className="eyebrow mb-2 block text-muted">Cycle</span>
        <select
          value={cycleId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-h-12 w-full rounded-pill bg-surface px-4 text-base text-ink ring-1 ring-line focus:ring-2 focus:ring-primary focus:outline-none"
        >
          {cycles.data.map((cycle) => (
            <option key={cycle.id} value={cycle.id}>
              {formatCalendarDate(cycle.startDate)}
              {cycle.endDate ? '' : ' · current'}
            </option>
          ))}
        </select>
      </label>

      {assessment.isPending && (
        <Card tone="quiet" className="p-5">
          <p className="text-muted">Reading your chart…</p>
        </Card>
      )}

      {assessment.isError && (
        <Card className="p-5">
          <p role="alert" className="text-primary">
            Couldn't load this cycle. Check your connection and try again.
          </p>
        </Card>
      )}

      {assessment.data && (
        <>
          <BbtChart assessment={assessment.data.assessment} />
          <MucusRow series={assessment.data.assessment.series} />
          <CycleFacts cycle={assessment.data.cycle} assessment={assessment.data.assessment} />
          <CycleNotes {...assessment.data} />
        </>
      )}

      {selected && (
        <CycleStartControls
          key={selected.id}
          cycle={selected}
          hasEarlier={cycles.data.some((c) => c.startDate < selected.startDate)}
          onDeleted={() => setSelectedId(null)}
        />
      )}
    </section>
  );
}
