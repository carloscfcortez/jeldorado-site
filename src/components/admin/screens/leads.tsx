'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, Phone, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonAnchor } from '@/components/ui/button';
import { Field, Select, Textarea } from '@/components/ui/field';
import { WhatsAppIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/lib/api';
import { leadStatuses } from '@/lib/validations';
import { telHref, whatsappUrl } from '@/lib/utils';
import { adminLeadsQueryOptions, deleteLead, leadKeys, updateLead } from '@/queries/leads';
import { statsKeys } from '@/queries/stats';
import type { Lead, LeadStatus } from '@/types';
import { useConfirm } from '../confirm';
import { formatDateTime, LEAD_STATUS } from '../lead-status';
import { Sheet } from '../sheet';
import { Badge, EmptyState, ListSkeleton, PageTitle, Tabs } from '../ui';

type Filter = LeadStatus | 'todos';

export function LeadsScreen() {
  const [filter, setFilter] = useState<Filter>('todos');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const all = useQuery(adminLeadsQueryOptions());
  const leads = all.data ?? [];

  // Abre direto um pedido vindo do painel (?id=123)
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('id'));
    if (id) setSelectedId(id);
  }, []);

  const visible = filter === 'todos' ? leads : leads.filter((l) => l.status === filter);
  const selected = leads.find((l) => l.id === selectedId) ?? null;
  const count = (s: LeadStatus) => leads.filter((l) => l.status === s).length;

  return (
    <>
      <PageTitle
        title="Orçamentos"
        description="Pedidos enviados pelo formulário do site. Atualize o status conforme o atendimento avança."
      />

      <Tabs<Filter>
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'todos', label: 'Todos', count: leads.length },
          ...leadStatuses.map((s) => ({ value: s, label: LEAD_STATUS[s].label, count: count(s) })),
        ]}
      />

      {all.isPending ? (
        <ListSkeleton />
      ) : visible.length === 0 ? (
        <EmptyState
          title={filter === 'todos' ? 'Nenhum pedido ainda' : `Nenhum pedido com status "${LEAD_STATUS[filter as LeadStatus].label}"`}
          description="Quando alguém preencher o formulário de orçamento do site, o pedido aparece aqui."
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-paper">
          {visible.map((lead) => (
            <li key={lead.id}>
              <button
                type="button"
                onClick={() => setSelectedId(lead.id)}
                className="flex w-full items-start gap-4 p-4 text-left hover:bg-carrara/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{lead.name}</span>
                    <Badge tone={LEAD_STATUS[lead.status].tone}>{LEAD_STATUS[lead.status].label}</Badge>
                  </span>
                  <span className="mt-0.5 block text-sm text-stone">
                    {lead.phone}
                    {lead.projectType && ` — ${lead.projectType}`}
                    {lead.materialInterest && ` — ${lead.materialInterest}`}
                  </span>
                  {lead.message && <span className="mt-1 line-clamp-1 block text-sm">{lead.message}</span>}
                </span>
                <span className="shrink-0 text-xs text-stone">{formatDateTime(lead.createdAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.name ?? ''}
        description={selected ? `Recebido em ${formatDateTime(selected.createdAt)}` : undefined}
        size="md"
      >
        {selected && <LeadDetail key={selected.id} lead={selected} onDeleted={() => setSelectedId(null)} />}
      </Sheet>
    </>
  );
}

function LeadDetail({ lead, onDeleted }: { lead: Lead; onDeleted: () => void }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(lead.notes);
  const { confirm, dialog } = useConfirm();

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: leadKeys.all }),
      queryClient.invalidateQueries({ queryKey: statsKeys.dashboard }),
    ]);

  const update = useMutation({
    mutationFn: updateLead,
    onSuccess: async () => {
      toast.success('Pedido atualizado');
      await refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: deleteLead,
    onSuccess: async () => {
      toast.success('Pedido excluído');
      onDeleted();
      await refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const firstName = lead.name.split(' ')[0];
  const whatsapp = whatsappUrl(
    lead.phone.replace(/\D/g, '').length <= 11 ? `55${lead.phone}` : lead.phone,
    `Olá, ${firstName}! Aqui é da J. Eldorado Marmoraria, sobre o seu pedido de orçamento.`,
  );

  return (
    <div className="h-full space-y-6 overflow-y-auto px-6 py-6">
      <div className="flex flex-wrap gap-2">
        <ButtonAnchor href={whatsapp} target="_blank" rel="noopener" size="sm">
          <WhatsAppIcon /> WhatsApp
        </ButtonAnchor>
        <ButtonAnchor href={telHref(lead.phone)} size="sm" variant="outline">
          <Phone /> Ligar
        </ButtonAnchor>
        {lead.email && (
          <ButtonAnchor href={`mailto:${lead.email}`} size="sm" variant="outline">
            <Mail /> E-mail
          </ButtonAnchor>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-stone">Telefone</dt>
          <dd className="mt-0.5 font-medium">{lead.phone}</dd>
        </div>
        <div>
          <dt className="text-stone">E-mail</dt>
          <dd className="mt-0.5 font-medium break-all">{lead.email || '—'}</dd>
        </div>
        <div>
          <dt className="text-stone">Projeto</dt>
          <dd className="mt-0.5 font-medium">{lead.projectType || '—'}</dd>
        </div>
        <div>
          <dt className="text-stone">Material</dt>
          <dd className="mt-0.5 font-medium">{lead.materialInterest || '—'}</dd>
        </div>
      </dl>

      <div>
        <p className="text-sm text-stone">Mensagem</p>
        <p className="mt-1 whitespace-pre-line">{lead.message || 'Sem mensagem.'}</p>
      </div>

      <Field label="Status" htmlFor="status">
        <Select
          id="status"
          value={lead.status}
          onChange={(e) => update.mutate({ id: lead.id, input: { status: e.target.value as LeadStatus } })}
        >
          {leadStatuses.map((s) => (
            <option key={s} value={s}>
              {LEAD_STATUS[s].label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Anotações internas" htmlFor="notes" hint="Visível só no painel.">
        <Textarea id="notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>

      <div className="flex items-center justify-between gap-2 border-t border-line pt-5">
        <Button
          variant="ghost"
          className="text-danger hover:bg-danger/10"
          onClick={async () => {
            const ok = await confirm({
              title: 'Excluir este pedido?',
              description: 'Os dados do cliente serão apagados do painel. Esta ação não pode ser desfeita.',
            });
            if (ok) remove.mutate(lead.id);
          }}
        >
          <Trash2 /> Excluir
        </Button>
        <Button
          onClick={() => update.mutate({ id: lead.id, input: { notes } })}
          disabled={notes === lead.notes || update.isPending}
        >
          Salvar anotações
        </Button>
      </div>
      {dialog}
    </div>
  );
}
