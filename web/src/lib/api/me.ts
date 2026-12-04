import type { UserProfile } from '@shared/types';
import { apiFetch } from './client';

export function getMe(): Promise<UserProfile> {
  return apiFetch<UserProfile>('/me');
}

/** Any subset of the profile. null cycle lengths mean "not sure" again. */
export type ProfilePatch = Partial<
  Pick<
    UserProfile,
    | 'displayName'
    | 'conditions'
    | 'goals'
    | 'trackingBBT'
    | 'trackingMucus'
    | 'avgCycleLength'
    | 'avgPeriodLength'
  > & { ageBand: NonNullable<UserProfile['ageBand']> }
>;

export function patchMe(body: ProfilePatch): Promise<UserProfile> {
  return apiFetch<UserProfile>('/me', { method: 'PATCH', body: JSON.stringify(body) });
}
