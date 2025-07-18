import { router, protectedProcedure } from '../utils/trpc';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { TRPCError } from '@trpc/server';

export const workRouter = router({
  // Create new work
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1, "Title is required"),
      description: z.string().optional(),
      date: z.string().datetime()
    }))
    .mutation(async ({ input, ctx }) => {
      const work = await prisma.work.create({
        data: {
          title: input.title,
          description: input.description,
          date: new Date(input.date),
          userId: ctx.user.id
        }
      });
      return work;
    }),

  // Update work
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      completed: z.boolean().optional(),
      date: z.string().datetime().optional()
    }))
    .mutation(async ({ input, ctx }) => {
      const work = await prisma.work.update({
        where: {
          id: input.id,
          userId: ctx.user.id
        },
        data: {
          title: input.title,
          description: input.description,
          completed: input.completed,
          date: input.date ? new Date(input.date) : undefined
        }
      });
      return work;
    }),

  // Delete work
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.work.delete({
        where: {
          id: input.id,
          userId: ctx.user.id
        }
      });
      return { success: true };
    }),

  // Get daily works
  getDaily: protectedProcedure
    .input(z.object({ date: z.string().datetime() }))
    .query(async ({ input, ctx }) => {
      const startDate = new Date(input.date);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(input.date);
      endDate.setHours(23, 59, 59, 999);

      return await prisma.work.findMany({
        where: {
          userId: ctx.user.id,
          date: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });
    }),

  // Get all works (for calendar view)
  getAll: protectedProcedure
    .query(async ({ ctx }) => {
      return await prisma.work.findMany({
        where: {
          userId: ctx.user.id
        },
        select: {
          id: true,
          title: true,
          date: true,
          completed: true
        }
      });
    })
});