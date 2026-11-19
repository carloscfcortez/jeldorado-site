import type { LeadStatus } from '@/types';

export const LEAD_STATUS: Record<LeadStatus, { label: string; tone: 'warning' | 'info' | 'success' | 'muted' }> = {
  novo: { label: 'Novo', tone: 'warning' },
  em_atendimento: { label: 'Em atendimento', tone: 'info' },
  concluido: { label: 'Concluído', tone: 'success' },
  arquivado: { label: 'Arquivado', tone: 'muted' },
};

const dateFmt = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Cuiaba',
});

export const formatDateTime = (iso: string) => dateFmt.format(new Date(iso));
