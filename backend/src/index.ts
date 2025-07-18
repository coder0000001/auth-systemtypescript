import express from 'express';
import * as trpcExpress from '@trpc/server/adapters/express';
import { appRouter } from './router/_app';
import { createContext } from './utils/trpc';
import cors from 'cors';

const app = express();

app.use(cors());

// Fix: Ensure the route path is properly formatted
app.use(
  '/trpc', // Simple, clean path
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});