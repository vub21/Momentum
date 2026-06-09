import { z } from "zod";

export const taskCreateSchema = z.object({
  groupId: z.string().uuid(),
  title: z.string().min(1).max(180),
  description: z.string().max(2000).optional(),
  priority: z.enum(["critical", "high", "medium", "low"]).default("medium"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  recurrence: z
    .object({
      type: z.enum(["none", "daily", "weekdays", "weekly", "monthly", "custom"]),
      interval: z.number().int().min(1).max(365).optional(),
      daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
      dayOfMonth: z.number().int().min(1).max(31).optional()
    })
    .default({ type: "none" }),
  tags: z.array(z.string().max(48)).default([])
});

export const searchSchema = z.object({
  query: z.string().min(1).max(120)
});
