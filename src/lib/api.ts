import ky, { isHTTPError, isNetworkError, isTimeoutError } from 'ky';

/**
 * Cliente HTTP do lado do cliente (React Query usa este client em todas as queries/mutations).
 * Ex.: api.get('works', { searchParams: { search: 'pia' } }).json<Work[]>()
 */
export const api = ky.create({
  prefix: '/api',
  credentials: 'same-origin',
  timeout: 20_000,
  retry: { limit: 1 },
});

export type ApiErrorBody = {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function errorBody(error: unknown): ApiErrorBody | undefined {
  if (!isHTTPError(error)) return undefined;
  const data = error.data;
  return data && typeof data === 'object' ? (data as ApiErrorBody) : undefined;
}

/** Mensagem amigável para exibir em toasts/formulários. */
export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.') {
  if (isTimeoutError(error)) return 'O servidor demorou para responder. Tente novamente.';
  if (isNetworkError(error)) return 'Sem conexão com o servidor. Verifique sua internet.';
  return errorBody(error)?.message ?? fallback;
}

/** Erros por campo devolvidos pela API (status 422). */
export function getFieldErrors(error: unknown) {
  return errorBody(error)?.fieldErrors ?? {};
}

export function isUnauthorized(error: unknown) {
  return isHTTPError(error) && error.response.status === 401;
}
