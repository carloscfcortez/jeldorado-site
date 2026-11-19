import 'server-only';
import { revalidatePath } from 'next/cache';

/**
 * As páginas públicas são estáticas (ISR). Depois de qualquer alteração no
 * painel, marcamos o site inteiro para regenerar na próxima visita.
 * Para um site deste porte, invalidar tudo é simples e barato.
 */
export function revalidateSite() {
  revalidatePath('/', 'layout');
}
