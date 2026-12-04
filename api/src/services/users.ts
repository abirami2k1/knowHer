import { createHash } from 'node:crypto';
import type { UserProfile } from '../../../shared/types';
import type { User } from '../generated/prisma/client';
import { AppError } from '../lib/errors';
import { prisma } from '../lib/prisma';
import type { UpdateProfileInput } from '../schemas/users';

/** How a deleted account's subject is remembered: hashed, never the sub itself. */
export function hashSub(cognitoSub: string): string {
  return createHash('sha256').update(cognitoSub).digest('hex');
}

/**
 * The User row for a verified Cognito subject, created on first sight.
 *
 * Found first, since that is nearly every request. Only an unknown subject is
 * checked against deleted accounts: a token issued before a deletion is still
 * valid for its lifetime, and must be refused rather than quietly given a new,
 * empty account. The create is an upsert so two first requests racing can't
 * both insert.
 */
export async function findOrCreateUserByCognitoSub(cognitoSub: string): Promise<User> {
  const existing = await prisma.user.findUnique({ where: { cognitoSub } });
  if (existing) return existing;

  const deleted = await prisma.deletedIdentity.findUnique({
    where: { subHash: hashSub(cognitoSub) },
  });
  if (deleted) throw new AppError(401, 'account_deleted', 'This account has been deleted.');

  return prisma.user.upsert({ where: { cognitoSub }, create: { cognitoSub }, update: {} });
}

/** PATCH /me — writes only the fields the request actually sent. */
export function updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
  return prisma.user.update({ where: { id: userId }, data: input });
}

/** What the client is allowed to see about a user. Never includes cognitoSub. */
export function toProfile(user: User): UserProfile {
  return {
    id: user.id,
    displayName: user.displayName,
    ageBand: user.ageBand,
    conditions: user.conditions,
    goals: user.goals,
    trackingBBT: user.trackingBBT,
    trackingMucus: user.trackingMucus,
    avgCycleLength: user.avgCycleLength,
    avgPeriodLength: user.avgPeriodLength,
    tempUnit: user.tempUnit,
    role: user.role,
    onboardedAt: user.onboardedAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}
