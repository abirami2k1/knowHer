import { Router } from 'express';
import { ok } from '../lib/respond';
import { parseBody } from '../lib/validate';
import { knowledgeQuerySchema } from '../schemas/content';
import { listKnowledge } from '../services/content';

export const knowledgeRouter = Router();

/**
 * Public (no requireAuth). Knowledge articles are published writing, not user
 * data — nothing here is hers. Keeping them behind sign-in meant the one thing
 * a stranger might arrive for could not be read or indexed by anyone who had
 * not already signed up.
 */
knowledgeRouter.get('/knowledge', async (req, res) => {
  const { category } = parseBody(knowledgeQuerySchema, req.query);
  ok(res, await listKnowledge(category));
});
