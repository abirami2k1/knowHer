import type { CycleDto } from '@shared/types';
import { apiFetch } from './client';

export function getCycles(): Promise<CycleDto[]> {
  return apiFetch<CycleDto[]>('/cycles');
}

/** Record a period start — always an explicit choice, never inferred from a log. */
export function postCycleStart(startDate: string, today: string): Promise<CycleDto> {
  return apiFetch<CycleDto>('/cycles', {
    method: 'POST',
    body: JSON.stringify({ startDate, today }),
  });
}

/** Undo a period start recorded by mistake. Its days go back to the cycle before it. */
export function deleteCycle(id: string): Promise<{ id: string }> {
  return apiFetch<{ id: string }>(`/cycles/${id}`, { method: 'DELETE' });
}

/** Correct a start date that went in a day or two off. Logs are never reassigned. */
export function patchCycleStart(id: string, startDate: string, today: string): Promise<CycleDto> {
  return apiFetch<CycleDto>(`/cycles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ startDate, today }),
  });
}
