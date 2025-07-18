import { z } from 'zod';
import { router, publicProcedure } from '../utils/trpc';
import { generateToken } from '../utils/jwt';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { TRPCError } from '@trpc/server';

const saltRounds = 10;

export const authRouter = router({
  register: publicProcedure
    .input(z.object({
      username: z.string().min(3),
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { username, email, password, name } = input;
      
      const existingUser = await prisma.user.findUnique({
        where: { username }
      });
      
      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Username already exists'
        });
      }

      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      const user = await prisma.user.create({
        data: {
          username,
          email,
          password: hashedPassword,
          name,
          jwtToken: null
        }
      });

      const token = generateToken({ 
        userId: user.id,
        username: user.username 
      });
      
      await prisma.user.update({
        where: { id: user.id },
        data: { jwtToken: token }
      });

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name
        },
        token
      };
    }),

  login: publicProcedure
    .input(z.object({
      username: z.string().min(3),
      password: z.string().min(6)
    }))
    .mutation(async ({ input }) => {
      const { username, password } = input;
      
      const user = await prisma.user.findUnique({
        where: { username }
      });
      
      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials'
        });
      }

      const token = generateToken({
        userId: user.id,
        username: user.username
      });

      await prisma.user.update({
        where: { id: user.id },
        data: { jwtToken: token }
      });

      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          name: user.name
        },
        token
      };
    })
});