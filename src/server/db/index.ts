import 'server-only';
import { createDb, getDatabaseUrl, type Database } from './client';

const globalForDb = globalThis as unknown as { __db?: Database };

/** Client único do banco (reutilizado entre hot reloads em dev). */
export const db: Database = globalForDb.__db ?? createDb(getDatabaseUrl());

if (process.env.NODE_ENV !== 'production') globalForDb.__db = db;

export * as schema from './schema';
