import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export type Database = NeonHttpDatabase<typeof schema>;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', 'host.docker.internal', 'postgres', 'db']);

/** Postgres local (Docker etc.) usa driver TCP; qualquer outro host usa o driver HTTP da Neon. */
export function isLocalDatabase(url: string) {
  try {
    return LOCAL_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * Cria o client do Drizzle. Usado pelo app (via `db`) e pelos scripts de seed.
 * Na Vercel/Neon usamos o driver HTTP (ideal para serverless).
 */
export function createDb(url: string): Database {
  if (isLocalDatabase(url)) {
    const pool = new Pool({ connectionString: url, max: 5 });
    // Mesma API de query do driver HTTP — o cast unifica os tipos.
    return drizzlePg({ client: pool, schema }) as unknown as Database;
  }
  return drizzleNeon({ client: neon(url), schema });
}

export function getDatabaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL não definida. Configure a variável de ambiente (veja .env.example).',
    );
  }
  return url;
}
