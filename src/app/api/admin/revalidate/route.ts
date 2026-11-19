import { revalidateSite } from '@/server/cache';
import { adminHandle, ok } from '@/server/http';

/** Força a regeneração das páginas públicas (útil após rodar o seed direto no banco). */
export const POST = adminHandle(async () => {
  revalidateSite();
  return ok({ ok: true });
});
