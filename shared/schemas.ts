import { z } from 'zod';

export const DispatchRequestSchema = z.object({
  scenarioId: z.string().trim().min(1).max(64),
  prompt: z.string().trim().min(1).max(2000),
});

export const DispatchResponseSchema = z.object({
  status: z.literal('ok'),
  route: z.string().min(1),
  allocatedUnits: z.number().int().nonnegative(),
  summary: z.string().min(1),
  modelUsed: z.string().min(1),
});
