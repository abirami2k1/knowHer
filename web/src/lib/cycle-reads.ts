import type { QueryClient } from '@tanstack/react-query';

/**
 * Every query whose answer is built from her logs or her cycle boundaries. A
 * saved day can move a coverline, a phase, a calendar cell or a trend, so a
 * write refreshes them all — otherwise the chart opened straight after logging
 * a temperature would still show the reading missing.
 */
const CYCLE_READS = ['logs', 'cycles', 'dashboard', 'assessment', 'history', 'trends'] as const;

export function refreshCycleReads(queryClient: QueryClient): void {
  for (const key of CYCLE_READS) void queryClient.invalidateQueries({ queryKey: [key] });
}
