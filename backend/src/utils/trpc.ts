import { initTRPC, TRPCError } from '@trpc/server';
import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import prisma from './prisma';
import { verifyToken } from './jwt';

export interface Context {
  user?: {
    id: number;
    username: string;
    email: string;
  };
  req: CreateExpressContextOptions['req'];
  res: CreateExpressContextOptions['res'];
}

export const createContext = async ({ req, res }: CreateExpressContextOptions): Promise<Context> => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return { req, res };

    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { 
        id: decoded.userId,
        jwtToken: token
      },
      select: {
        id: true,
        username: true,
        email: true
      }
    });

    return user ? { user, req, res } : { req, res };
  } catch (error) {
    return { req, res };
  }
};

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

const isAuthenticated = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      user: ctx.user
    }
  });
});

export const protectedProcedure = t.procedure.use(isAuthenticated);