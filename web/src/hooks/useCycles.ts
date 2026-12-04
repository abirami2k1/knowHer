import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CycleDto } from '@shared/types';
import { useAuth } from '@/hooks/useAuth';
import { getCycles, postCycleStart } from '@/lib/api/cycles';

export function useCycles() {
  const { status } = useAuth();
  return useQuery({ queryKey: ['cycles'], queryFn: getCycles, enabled: status === 'authed' });
}

/** True when a cycle already starts on this date — a lookup, not a rule. */
export function isCycleStart(cycles: CycleDto[] | undefined, date: string): boolean {
  return (cycles ?? []).some((c) => c.startDate === date);
}

export function useStartCycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ startDate, today }: { startDate: string; today: string }) =>
      postCycleStart(startDate, today),
    onSuccess: () => {
      // A new boundary changes every read built on cycles, not only the list.
      for (const key of ['cycles', 'logs', 'dashboard', 'assessment', 'history', 'trends']) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
}
