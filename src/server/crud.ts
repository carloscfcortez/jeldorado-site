import 'server-only';
import { asc, eq, type SQL } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import type { z } from 'zod';
import { db } from './db';
import { revalidateSite } from './cache';
import { ApiError, adminHandle, ok, parseId, parseJson, type IdParams } from './http';

type TableWithId = PgTable & { id: PgColumn };

type CrudOptions<T extends TableWithId, S extends z.ZodObject> = {
  table: T;
  schema: S;
  /** Ordenação da listagem do admin. Padrão: id. */
  orderBy?: (PgColumn | SQL)[];
  /** Nome amigável usado nas mensagens de erro. */
  label?: string;
};

/*
 * O Drizzle não consegue inferir tipos de insert/update para uma tabela genérica,
 * por isso usamos `any` aqui dentro. A validação é garantida pelo schema Zod.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

/** Handlers de coleção: GET (lista) e POST (cria). Exigem sessão de admin. */
export function collectionHandlers<T extends TableWithId, S extends z.ZodObject>(
  options: CrudOptions<T, S>,
) {
  const { table, schema, orderBy = [asc(options.table.id)] } = options;

  return {
    GET: adminHandle(async () => {
      const rows = await (db.select().from(table as any) as any).orderBy(...orderBy);
      return ok(rows);
    }),
    POST: adminHandle(async (req) => {
      const data = await parseJson(req, schema);
      const [row] = await (db.insert(table) as any).values(data).returning();
      revalidateSite();
      return ok(row, { status: 201 });
    }),
  };
}

/** Handlers de item: GET, PUT (substitui), PATCH (parcial) e DELETE. */
export function itemHandlers<T extends TableWithId, S extends z.ZodObject>(
  options: CrudOptions<T, S>,
) {
  const { table, schema, label = 'Registro' } = options;
  const notFound = () => new ApiError(404, `${label} não encontrado.`);

  const update = (partial: boolean) =>
    adminHandle<IdParams>(async (req, { params }) => {
      const id = parseId((await params).id);
      const data = await parseJson(req, partial ? schema.partial() : schema);
      const [row] = await (db.update(table) as any).set(data).where(eq(table.id, id)).returning();
      if (!row) throw notFound();
      revalidateSite();
      return ok(row);
    });

  return {
    GET: adminHandle<IdParams>(async (_req, { params }) => {
      const id = parseId((await params).id);
      const [row] = await (db.select().from(table as any) as any).where(eq(table.id, id));
      if (!row) throw notFound();
      return ok(row);
    }),
    PUT: update(false),
    PATCH: update(true),
    DELETE: adminHandle<IdParams>(async (_req, { params }) => {
      const id = parseId((await params).id);
      const [row] = await (db.delete(table) as any).where(eq(table.id, id)).returning();
      if (!row) throw notFound();
      revalidateSite();
      return ok({ id });
    }),
  };
}
