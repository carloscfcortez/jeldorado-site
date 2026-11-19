/**
 * Cria (ou redefine a senha de) um usuário do painel.
 *
 *   npm run admin:create -- email@dominio.com "Senha Forte" "Nome"
 *
 * Sem argumentos, usa ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME do .env.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createDb, getDatabaseUrl } from '../src/server/db/client';
import { adminUsers } from '../src/server/db/schema';

async function main() {
  const [, , argEmail, argPassword, argName] = process.argv;
  const email = (argEmail ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = argPassword ?? process.env.ADMIN_PASSWORD ?? '';
  const name = (argName ?? process.env.ADMIN_NAME ?? 'Administrador').trim();

  if (!email || password.length < 8) {
    console.error('Informe e-mail e uma senha com pelo menos 8 caracteres.');
    process.exit(1);
  }

  const db = createDb(getDatabaseUrl());
  const passwordHash = await bcrypt.hash(password, 12);
  const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));

  if (existing) {
    await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, existing.id));
    console.log(`✓ Senha de ${email} redefinida.`);
  } else {
    await db.insert(adminUsers).values({ email, name, passwordHash });
    console.log(`✓ Usuário ${email} criado.`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
