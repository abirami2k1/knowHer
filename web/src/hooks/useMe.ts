import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getMe, patchMe } from '@/lib/api/me';
import { refreshCycleReads } from '@/lib/cycle-reads';
import { useAuth } from './useAuth';

/** The signed-in user's profile from GET /me. Only runs once auth has a session. */
export function useMe() {
  const { status } = useAuth();
  return useQuery({ queryKey: ['me'], queryFn: getMe, enabled: status === 'authed' });
}

/**
 * Edit the profile. Her typical cycle length feeds the dashboard's estimate
 * before she has history of her own, so the cycle reads refresh too.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchMe,
    onSuccess: (profile) => {
      queryClient.setQueryData(['me'], profile);
      refreshCycleReads(queryClient);
    },
  });
}
