import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from './auth/session';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message);
  }
}

export type ErrorBody = { message: string; fieldErrors?: Record<string, string[] | undefined> };

/** Código de erro do Postgres (o Drizzle embrulha o erro do driver em `cause`). */
function pgErrorCode(error: unknown): string | undefined {
  const e = error as { code?: unknown; cause?: { code?: unknown } } | null;
  const code = e?.code ?? e?.cause?.code;
  return typeof code === 'string' ? code : undefined;
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json<ErrorBody>(
      { message: error.message, fieldErrors: error.fieldErrors },
      { status: error.status },
    );
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json<ErrorBody>(
      { message: 'Confira os campos destacados.', fieldErrors: z.flattenError(error).fieldErrors },
      { status: 422 },
    );
  }
  switch (pgErrorCode(error)) {
    case '23505':
      return NextResponse.json<ErrorBody>(
        { message: 'Já existe um registro com esse identificador (slug ou e-mail).' },
        { status: 409 },
      );
    case '23503':
      return NextResponse.json<ErrorBody>(
        { message: 'Este item está em uso por outros registros e não pode ser removido.' },
        { status: 409 },
      );
  }
  console.error('[api] erro inesperado', error);
  return NextResponse.json<ErrorBody>(
    { message: 'Erro interno. Tente novamente em instantes.' },
    { status: 500 },
  );
}

/** Envolve um handler com tratamento padronizado de erros. */
export function handle<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      return await fn(req, ctx);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Igual a `handle`, mas exige sessão de admin. */
export function adminHandle<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return handle<C>(async (req, ctx) => {
    await requireAdmin();
    return fn(req, ctx);
  });
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new ApiError(401, 'Sessão expirada. Faça login novamente.');
  return session;
}

export async function parseJson<T extends z.ZodType>(req: Request, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, 'Corpo da requisição inválido.');
  }
  return schema.parse(body);
}

export function parseId(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError(400, 'ID inválido.');
  return id;
}

export type IdParams = { params: Promise<{ id: string }> };
export type SlugParams = { params: Promise<{ slug: string }> };

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);

/** Cache de CDN curto para endpoints públicos de leitura. */
export const publicCache: ResponseInit = {
  headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' },
};
