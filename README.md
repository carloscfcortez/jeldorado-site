# J. Eldorado Marmoraria — site + painel

Site institucional da J. Eldorado Marmoraria e Granitos (Várzea Grande – MT) com painel administrativo para gerenciar todo o conteúdo.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TanStack React Query 5 · ky · Drizzle ORM · Neon (Postgres) · Vercel Blob · Zod

O site antigo em HTML/CSS continua na pasta `eldorado/` só como referência — pode ser apagado quando quiser.

---

## Rodando localmente

Requisitos: Node 22+.

```bash
npm install
cp .env.example .env        # preencha DATABASE_URL, AUTH_SECRET e o admin inicial
npm run db:migrate          # cria as tabelas
npm run db:seed             # conteúdo atual do site + usuário admin
npm run dev                 # http://localhost:3000  ·  painel: /admin
```

- `DATABASE_URL` pode ser um branch de desenvolvimento da Neon ou um Postgres local (`postgresql://postgres@localhost:5432/jeldorado`).
- Sem `BLOB_READ_WRITE_TOKEN`, os uploads do painel vão para `public/uploads` (só em `npm run dev`).
- `AUTH_SECRET`: gere com `openssl rand -base64 32`.

## Publicando na Vercel + Neon

1. Suba o projeto para um repositório no GitHub e importe na Vercel.
2. Na Vercel → **Storage**:
   - **Neon** (Postgres): conecte ao projeto. Ele cria `DATABASE_URL` em todos os ambientes (e um branch do banco para cada preview).
   - **Blob**: crie um store e conecte. Ele cria `BLOB_READ_WRITE_TOKEN`.
3. Em **Settings → Environment Variables**, adicione:
   - `AUTH_SECRET` (string aleatória de 32+ caracteres)
   - `NEXT_PUBLIC_SITE_URL` (ex.: `https://www.jeldorado.com.br`)
4. Faça o deploy. O script `vercel-build` roda as migrações antes do build.
5. Popule o banco de produção uma vez, do seu computador, apontando para a URL da Neon:
   ```bash
   DATABASE_URL="<url da neon>" ADMIN_EMAIL="voce@..." ADMIN_PASSWORD="..." npm run db:seed
   ```
6. Entre em `/admin` e clique em **Atualizar site agora** no painel (ou faça qualquer alteração) para regenerar as páginas com o conteúdo.

> Região: escolha a Neon em `sa-east-1` (São Paulo) e, na Vercel, a região de funções `gru1` para menor latência.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `start` | Build e servidor de produção |
| `npm run typecheck` | Checagem de tipos |
| `npm run db:generate` | Gera migração após mudar `src/server/db/schema.ts` |
| `npm run db:migrate` | Aplica migrações pendentes |
| `npm run db:studio` | Abre o Drizzle Studio para ver/editar dados |
| `npm run db:seed` | Popula o banco (só se vazio; `-- --reset` recria o conteúdo) |
| `npm run admin:create -- email "senha" "Nome"` | Cria usuário ou redefine a senha |

## Como o projeto está organizado

```
src/
  app/
    (site)/            páginas públicas (estáticas com ISR)
    admin/             login + painel (protegido)
    api/               API do Next — rotas públicas e /api/admin/* (protegidas)
  components/
    site/              componentes do site público
    admin/             componentes e telas do painel
    ui/                botões, campos, ícones
  queries/             queryOptions do React Query + funções de mutation (ky)
  lib/
    api.ts             instância do ky
    validations.ts     schemas Zod (compartilhados entre formulários e API)
  server/
    db/                schema Drizzle e client (Neon HTTP / pg local)
    services/          consultas ao banco
    auth/              sessão JWT em cookie httpOnly
    crud.ts            fábrica de rotas CRUD do admin
  proxy.ts             bloqueia /admin e /api/admin sem sessão
drizzle/               migrações SQL
scripts/               seed e criação de admin
```

### Dados e cache

- **Páginas públicas** são Server Components que leem o banco direto (`server/services`) e são geradas estaticamente (ISR, revalidação de 1h). Toda alteração no painel chama `revalidatePath('/', 'layout')`, então o site atualiza na visita seguinte — e o banco da Neon pode “dormir” entre visitas.
- **Lado do cliente** usa React Query com os `queryOptions` de `src/queries/*` e o `ky` (`src/lib/api.ts`) chamando a API do Next:
  - busca e filtros da página **Trabalhos** (`worksQueryOptions`) — a lista inicial já vem hidratada do servidor;
  - formulário de **orçamento** (`createLead`);
  - todo o **painel** (listas, formulários, uploads).

### Painel (`/admin`)

| Seção | O que gerencia |
| --- | --- |
| Painel | Resumo e últimos pedidos |
| Orçamentos | Pedidos do formulário, status e anotações; atalho para responder no WhatsApp |
| Banner da home | Slides do topo (imagem, título, botão), ordem e visibilidade |
| Textos e seções | Blocos das páginas Início e Sobre |
| Materiais | Categorias (granitos, mármores…) e pedras, com aplicações e destaque |
| Trabalhos | Portfólio com capa, galeria, tipo, pedra, rascunho/publicado; tipos de projeto |
| Depoimentos | Avaliações exibidas na home |
| Configurações | Contato, WhatsApp, endereço, mapa, horários, nota do Google, destaques |
| Usuários | Acesso ao painel e troca de senha |

Imagens enviadas pelo painel são reduzidas no navegador (máx. 2400px, WebP) antes do upload.
