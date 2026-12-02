import { Pool } from 'pg';

const globalForDb = globalThis as typeof globalThis & { __kadPool?: Pool };

export const pool =
  globalForDb.__kadPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

if (process.env.NODE_ENV !== 'production') globalForDb.__kadPool = pool;
