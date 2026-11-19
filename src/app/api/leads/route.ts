import { leadSchema } from '@/lib/validations';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { handle, ok, parseJson } from '@/server/http';

/** Formulário de orçamento do site (público). */
export const POST = handle(async (req) => {
  const { website, ...data } = await parseJson(req, leadSchema);

  // Honeypot preenchido = robô. Respondemos sucesso sem gravar.
  if (website) return ok({ ok: true }, { status: 201 });

  await db.insert(leads).values(data);
  return ok({ ok: true }, { status: 201 });
});
