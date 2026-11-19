import {
  defaultShouldDehydrateQuery,
  isServer,
  MutationCache,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';
import { isUnauthorized } from './api';

/** Sessão do admin expirou → volta para o login preservando a página atual. */
function redirectToLoginOn401(error: unknown) {
  if (typeof window === 'undefined' || !isUnauthorized(error)) return;
  const { pathname, search } = window.location;
  if (!pathname.startsWith('/admin') || pathname === '/admin/login') return;
  window.location.href = `/admin/login?next=${encodeURIComponent(pathname + search)}`;
}

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: redirectToLoginOn401 }),
    mutationCache: new MutationCache({ onError: redirectToLoginOn401 }),
    defaultOptions: {
      queries: {
        // Com SSR, evita refetch imediato do que já veio hidratado do servidor.
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: (count, error) => !isUnauthorized(error) && count < 1,
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** Um client novo por requisição no servidor; um único client no navegador. */
export function getQueryClient() {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
