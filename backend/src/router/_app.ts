import { router } from '../utils/trpc';
import { authRouter } from './auth';
import { userRouter } from './user';
import { workRouter } from './work';

export const appRouter = router({
  auth: authRouter,
  user: userRouter,
  work: workRouter
});

export type AppRouter = typeof appRouter;