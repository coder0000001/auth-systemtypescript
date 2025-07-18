import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '../../../backend/src/router/_app';
export const trpc = createTRPCReact<AppRouter>();