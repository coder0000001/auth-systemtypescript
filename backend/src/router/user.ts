import { z } from 'zod';
import { router, protectedProcedure } from '../utils/trpc';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';

const saltRounds = 10;

export const userRouter = router({
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const user = await prisma.user.findUnique({
        where: { id: ctx.user.id },
        select: {
          id: true,
          username: true,
          email: true,
          name: true
        }
      });
      
      if (!user) {
        throw new Error('User not found');
      }
      
      return user;
    }),

  updateProfile: protectedProcedure
    .input(z.object({
      name: z.string().optional(),
      email: z.string().email().optional()
    }))
    .mutation(async ({ input, ctx }) => {
      const { name, email } = input;
      
      if (email) {
        const existing = await prisma.user.findFirst({
          where: {
            email,
            NOT: { id: ctx.user.id }
          }
        });
        
        if (existing) {
          throw new Error('Email already in use');
        }
      }

      const updatedUser = await prisma.user.update({
        where: { id: ctx.user.id },
        data: {
          name: name !== undefined ? name : undefined,
          email: email !== undefined ? email : undefined
        },
        select: {
          id: true,
          username: true,
          email: true,
          name: true
        }
      });

      return updatedUser;
    }),

  changePassword: protectedProcedure
    .input(z.object({
      currentPassword: z.string().min(6),
      newPassword: z.string().min(6)
    }))
    .mutation(async ({ input, ctx }) => {
      const { currentPassword, newPassword } = input;
      
      const user = await prisma.user.findUnique({
        where: { id: ctx.user.id }
      });
      
      if (!user) {
        throw new Error('User not found');
      }

      const passwordMatch = await bcrypt.compare(currentPassword, user.password);
      if (!passwordMatch) {
        throw new Error('Current password is incorrect');
      }

      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      await prisma.user.update({
        where: { id: ctx.user.id },
        data: { password: hashedPassword }
      });

      return { success: true };
    })
});