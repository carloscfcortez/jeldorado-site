'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { GalleryHorizontalEnd, Gem, Hammer, Inbox, Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/api';
import { meQueryOptions } from '@/queries/auth';
import { dashboardStatsQueryOptions, revalidateSiteNow } from '@/queries/stats';
import { formatDateTime, LEAD_STATUS } from '../lead-status';
import { Badge, EmptyState, PageTitle } from '../ui';

export function DashboardScreen() {
  const stats = useQuery(dashboardStatsQueryOptions());
  const me = useQuery(meQueryOptions());
  const refreshSite = useMutation({
    mutationFn: revalidateSiteNow,
    onSuccess: () => toast.success('Pronto! O site será regenerado na próxima visita.'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const s = stats.data;

  const cards = [
    { label: 'Orçamentos novos', value: s?.leads.novos, href: '/admin/orcamentos', icon: Inbox, highlight: !!s?.leads.novos },
    { label: 'Em atendimento', value: s?.leads.emAtendimento, href: '/admin/orcamentos', icon: Inbox },
    { label: 'Trabalhos publicados', value: s ? `${s.works.published} de ${s.works.total}` : undefined, href: '/admin/trabalhos', icon: Hammer },
    { label: 'Materiais', value: s?.materials, href: '/admin/materiais', icon: Gem },
  ];

  return (
    <>
      <PageTitle
        title={me.data ? `Olá, ${me.data.name.split(' ')[0]}` : 'Painel'}
        description="Resumo do site e dos pedidos de orçamento."
        actions={
          <>
            <ButtonLink href="/admin/trabalhos?novo=1" size="sm">
              <Plus /> Novo trabalho
            </ButtonLink>
            <ButtonLink href="/admin/banner" size="sm" variant="outline">
              <GalleryHorizontalEnd /> Banner
            </ButtonLink>
          </>
        }
      />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <li key={c.label}>
            <Link
              href={c.href}
              className={`block rounded-[4px] border bg-paper p-5 transition-colors hover:border-ink ${c.highlight ? 'border-gold' : 'border-line'}`}
            >
              <c.icon className="size-5 text-stone" />
              <p className="mt-4 text-2xl font-semibold tabular-nums">
                {c.value ?? <span className="inline-block h-7 w-10 animate-pulse rounded bg-carrara" />}
              </p>
              <p className="text-sm text-stone">{c.label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-lg font-semibold">Últimos pedidos de orçamento</h2>
          <Link href="/admin/orcamentos" className="text-sm text-stone hover:text-ink">
            Ver todos
          </Link>
        </div>
        {s && s.recentLeads.length === 0 ? (
          <EmptyState
            title="Nenhum pedido ainda"
            description="Os pedidos enviados pelo formulário do site aparecem aqui."
          />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-paper">
            {(s?.recentLeads ?? []).map((lead) => (
              <li key={lead.id}>
                <Link href={`/admin/orcamentos?id=${lead.id}`} className="flex items-center gap-4 p-4 hover:bg-carrara/50">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{lead.name}</span>
                      <Badge tone={LEAD_STATUS[lead.status].tone}>{LEAD_STATUS[lead.status].label}</Badge>
                    </span>
                    <span className="block truncate text-sm text-stone">
                      {[lead.projectType, lead.materialInterest, lead.message].filter(Boolean).join(' — ') || lead.phone}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-stone">{formatDateTime(lead.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 flex flex-col gap-3 rounded-[4px] border border-line bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-sans text-base font-semibold">Atualização do site</h2>
          <p className="text-sm text-stone">
            As alterações feitas aqui aparecem no site automaticamente. Use este botão só se algo não atualizou.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refreshSite.mutate()} disabled={refreshSite.isPending}>
          <RefreshCw /> Atualizar site agora
        </Button>
      </section>
    </>
  );
}
