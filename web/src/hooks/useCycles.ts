import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CycleDto } from '@shared/types';
import { useAuth } from '@/hooks/useAuth';
import { deleteCycle, getCycles, patchCycleStart, postCycleStart } from '@/lib/api/cycles';

export function useCycles() {
  const { status } = useAuth();
  return useQuery({ queryKey: ['cycles'], queryFn: getCycles, enabled: status === 'authed' });
}

/** True when a cycle already starts on this date — a lookup, not a rule. */
export function isCycleStart(cycles: CycleDto[] | undefined, date: string): boolean {
  return (cycles ?? []).some((c) => c.startDate === date);
}

/** A boundary change alters every read built on cycles, not only the list. */
function useRefreshCycleReads() {
  const queryClient = useQueryClient();
  return () => {
    for (const key of ['cycles', 'logs', 'dashboard', 'assessment', 'history', 'trends']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };
}

export function useStartCycle() {
  const refresh = useRefreshCycleReads();
  return useMutation({
    mutationFn: ({ startDate, today }: { startDate: string; today: string }) =>
      postCycleStart(startDate, today),
    onSuccess: refresh,
  });
}

export function useDeleteCycle() {
  const refresh = useRefreshCycleReads();
  return useMutation({ mutationFn: deleteCycle, onSuccess: refresh });
}

export function useEditCycleStart() {
  const refresh = useRefreshCycleReads();
  return useMutation({
    mutationFn: ({ id, startDate, today }: { id: string; startDate: string; today: string }) =>
      patchCycleStart(id, startDate, today),
    onSuccess: refresh,
  });
}
