'use client';

import { useQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { workCategoriesQueryOptions, worksQueryOptions } from '@/queries/works';
import { WorkCard } from './work-card';

/**
 * Busca e filtro do portfólio (React Query + API /api/works).
 * Os filtros ficam na URL (?busca=…&categoria=…) para poder compartilhar o link.
 */
export function WorksExplorer() {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState('');
  const [urlRead, setUrlRead] = useState(false);

  // Lê os filtros da URL depois de hidratar (o HTML estático mostra todos os trabalhos).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('busca') ?? '';
    setSearch(q);
    setDebounced(q);
    setCategory(params.get('categoria') ?? '');
    setUrlRead(true);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  // Mantém a URL sincronizada sem recarregar a página.
  useEffect(() => {
    if (!urlRead) return;
    const params = new URLSearchParams();
    if (debounced) params.set('busca', debounced);
    if (category) params.set('categoria', category);
    const qs = params.toString();
    if (qs !== window.location.search.replace(/^\?/, '')) {
      window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    }
  }, [debounced, category, urlRead]);

  const filters = useMemo(() => ({ search: debounced, category }), [debounced, category]);
  const works = useQuery(worksQueryOptions(filters));
  const categories = useQuery(workCategoriesQueryOptions());

  const hasFilters = Boolean(debounced || category);
  const clear = () => {
    setSearch('');
    setDebounced('');
    setCategory('');
  };

  const list = works.data ?? [];
  const activeCategory = categories.data?.find((c) => c.slug === category);

  return (
    <section className="container-site py-12 lg:py-16" aria-label="Portfólio">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="search" className="relative w-full lg:max-w-sm">
          <label htmlFor="busca-trabalhos" className="sr-only">
            Buscar trabalhos
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone" aria-hidden />
          <input
            id="busca-trabalhos"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar: bancada, mármore, escada…"
            className="h-12 w-full rounded-[3px] border border-line bg-paper pr-10 pl-10 text-[0.9375rem] outline-none placeholder:text-stone-light focus:border-ink focus:ring-2 focus:ring-gold/40"
          />
          {works.isFetching && (
            <Spinner className="absolute top-1/2 right-3.5 -translate-y-1/2 text-stone" />
          )}
        </div>

        <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filtrar por tipo">
          {[{ slug: '', name: 'Todos' }, ...(categories.data ?? [])].map((c) => (
            <button
              key={c.slug || 'todos'}
              type="button"
              onClick={() => setCategory(c.slug)}
              aria-pressed={category === c.slug}
              className={cn(
                'h-10 shrink-0 rounded-full border px-4 text-sm transition-colors',
                category === c.slug
                  ? 'border-ink bg-ink text-white'
                  : 'border-line text-ink hover:border-ink',
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-8 text-sm text-stone" aria-live="polite">
        {works.isPending
          ? 'Carregando trabalhos…'
          : `${list.length} ${list.length === 1 ? 'trabalho' : 'trabalhos'}${
              activeCategory ? ` em ${activeCategory.name.toLowerCase()}` : ''
            }${debounced ? ` para “${debounced}”` : ''}`}
      </p>

      {works.isError ? (
        <div className="mt-8 border border-line p-8">
          <p>{getErrorMessage(works.error, 'Não foi possível carregar os trabalhos.')}</p>
          <Button variant="outline" className="mt-4" onClick={() => works.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : list.length === 0 && !works.isPending ? (
        <div className="mt-8 border border-dashed border-line p-10 text-center">
          <p className="font-serif text-2xl">Nenhum trabalho encontrado</p>
          <p className="mt-2 text-stone">Tente outra palavra ou veja todos os tipos de projeto.</p>
          {hasFilters && (
            <Button variant="outline" className="mt-6" onClick={clear}>
              <X /> Limpar filtros
            </Button>
          )}
        </div>
      ) : (
        <ul
          className={cn(
            'mt-6 grid gap-x-6 gap-y-12 transition-opacity sm:grid-cols-2 lg:grid-cols-3',
            works.isPlaceholderData && 'opacity-60',
          )}
        >
          {list.map((work) => (
            <li key={work.id}>
              <WorkCard work={work} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
