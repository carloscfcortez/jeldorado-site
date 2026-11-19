/**
 * Popula o banco com o conteúdo atual do site da J. Eldorado.
 *
 *   npm run db:seed            → só popula se o banco estiver vazio
 *   npm run db:seed -- --reset → apaga o conteúdo (não apaga orçamentos/usuários) e popula de novo
 *
 * Sempre garante que o usuário admin do .env (ADMIN_EMAIL/ADMIN_PASSWORD) exista.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { createDb, getDatabaseUrl } from '../src/server/db/client';
import {
  adminUsers,
  heroSlides,
  materialCategories,
  materials,
  sections,
  siteSettings,
  testimonials,
  workCategories,
  works,
  type OpeningHoursDay,
} from '../src/server/db/schema';

const db = createDb(getDatabaseUrl());
const reset = process.argv.includes('--reset');

const weekday = (day: number, o1: string, c1: string, o2 = '', c2 = ''): OpeningHoursDay => ({
  day,
  closed: false,
  open1: o1,
  close1: c1,
  open2: o2,
  close2: c2,
});

async function seedContent() {
  /* ── Configurações ─────────────────────────────────────────────────────── */
  await db.insert(siteSettings).values({
    id: 1,
    companyName: 'J. Eldorado Marmoraria e Granitos',
    tagline: 'Acabamento que faz diferença',
    seoDescription:
      'Marmoraria em Várzea Grande (MT) especializada em mármores, granitos e quartzos sob medida: pias, cubas, bancadas, escadas e churrasqueiras. Atendemos Cuiabá, Várzea Grande e região.',
    phone: '(65) 99330-2173',
    whatsapp: '5565993302173',
    whatsappMessage: 'Olá! Vim pelo site e gostaria de um orçamento.',
    email: '',
    addressStreet: 'R. Mossoró',
    addressDistrict: 'Jardim Eldorado',
    addressCity: 'Várzea Grande',
    addressState: 'MT',
    addressZip: '78150-686',
    serviceArea: 'Cuiabá, Várzea Grande e região',
    mapsUrl: 'https://maps.google.com/?cid=4950484327014021089',
    mapsEmbedUrl:
      'https://www.google.com/maps?q=J+Eldorado+Marmoraria+e+Granitos,+R.+Mossor%C3%B3,+Jardim+Eldorado,+V%C3%A1rzea+Grande+-+MT&output=embed',
    instagramUrl: 'https://www.instagram.com/jeldoradomarmoraria',
    facebookUrl: '',
    googleRating: 4.2,
    googleReviewsCount: 10,
    googleReviewsUrl: 'https://maps.google.com/?cid=4950484327014021089',
    openingHours: [
      { day: 0, closed: true, open1: '', close1: '', open2: '', close2: '' },
      weekday(1, '07:30', '11:30', '13:00', '18:00'),
      weekday(2, '07:30', '11:30', '13:00', '18:00'),
      weekday(3, '07:30', '11:30', '13:00', '18:00'),
      weekday(4, '07:30', '11:30', '13:00', '18:00'),
      weekday(5, '07:30', '11:30', '13:00', '17:00'),
      weekday(6, '07:30', '11:00'),
    ],
    highlights: [
      { value: '13+', label: 'anos de mercado' },
      { value: 'Sob medida', label: 'corte, polimento e instalação' },
      { value: 'Cuiabá e VG', label: 'atendimento em toda a região' },
    ],
  });

  /* ── Banner (hero) ─────────────────────────────────────────────────────── */
  await db.insert(heroSlides).values([
    {
      title: 'Acabamento que faz diferença',
      subtitle: 'Mármores, granitos e quartzos sob medida para cozinhas, banheiros e áreas gourmet.',
      imageUrl: '/images/hero/hero-01.png',
      imageAlt: 'Profissional operando máquina de polimento de pedras na fábrica',
      ctaLabel: 'Solicitar orçamento',
      ctaHref: '/contato',
      position: 1,
    },
    {
      title: 'Pedra natural, corte preciso',
      subtitle: 'Equipe própria em corte, polimento e instalação — do projeto à entrega.',
      imageUrl: '/images/hero/hero-02.png',
      imageAlt: 'Chapas de pedra natural na produção',
      ctaLabel: 'Conheça os materiais',
      ctaHref: '/materiais',
      position: 2,
    },
    {
      title: 'Projetos que resistem ao tempo',
      subtitle: 'Pias, bancadas, escadas e churrasqueiras com acabamento impecável.',
      imageUrl: '/images/hero/hero-03.png',
      imageAlt: 'Detalhe de acabamento em pedra',
      ctaLabel: 'Ver trabalhos',
      ctaHref: '/trabalhos',
      position: 3,
    },
  ]);

  /* ── Seções da home ────────────────────────────────────────────────────── */
  await db.insert(sections).values([
    {
      page: 'home',
      anchor: 'materiais',
      eyebrow: 'Nosso diferencial',
      title: 'Materiais',
      body: 'Disponibilizamos uma ampla variedade de mármores, granitos e pedras naturais para atender às mais diversas necessidades. Trabalhamos apenas com materiais de alta qualidade, aliando durabilidade, resistência e ótimo custo-benefício para criar ambientes únicos, sofisticados e com a solução ideal para cada projeto.',
      imageUrl: '/images/materiais/materials-stack.png',
      imageAlt: 'Amostras de mármore e granito',
      imageFit: 'contain',
      layout: 'image-left',
      ctaLabel: 'Ver todos os materiais',
      ctaHref: '/materiais',
      position: 1,
    },
    {
      page: 'home',
      anchor: 'trabalhos',
      eyebrow: 'Portfólio',
      title: 'Últimos trabalhos',
      body: 'Conheça alguns dos projetos que já transformamos com nossas soluções em mármores e granitos. Cada trabalho reflete a união entre acabamento impecável, matéria-prima selecionada e o cuidado com os detalhes que garantem beleza e durabilidade para sua obra.',
      imageUrl: '/images/trabalhos/trabalhos-destaque.png',
      imageAlt: 'Amostras de acabamento em arco',
      imageFit: 'contain',
      layout: 'image-right',
      ctaLabel: 'Ver portfólio completo',
      ctaHref: '/trabalhos',
      position: 2,
    },
    {
      page: 'home',
      anchor: 'qualidade',
      eyebrow: 'Compromisso',
      title: 'Padrão de qualidade',
      body: 'Nossa empresa garante qualidade em mármores e granitos, oferecendo acabamento preciso e controle rigoroso em cada etapa. Garantimos produtos duráveis, bonitos e com a confiança que nossos clientes merecem.',
      imageUrl: '/images/qualidade/qualidade-detalhe.png',
      imageAlt: 'Detalhe de acabamento em mármore',
      imageFit: 'contain',
      layout: 'image-right',
      tone: 'muted',
      ctaLabel: 'Saiba mais',
      ctaHref: '/sobre#qualidade',
      position: 3,
    },
    {
      page: 'home',
      anchor: 'sobre',
      eyebrow: 'Quem somos',
      title: 'Sobre nós',
      body: 'Somos uma empresa especializada em mármores e granitos, comprometida em oferecer produtos de alta qualidade e excelente acabamento. Valorizamos a satisfação do cliente, a inovação e o respeito ao meio ambiente em todos os nossos processos.',
      imageUrl: '/images/logo-mark.png',
      imageAlt: 'Símbolo J. Eldorado',
      imageFit: 'contain',
      layout: 'image-left',
      ctaLabel: 'Conheça nossa história',
      ctaHref: '/sobre',
      position: 4,
    },
  ]);

  /* ── Seções da página Sobre ────────────────────────────────────────────── */
  await db.insert(sections).values([
    {
      page: 'sobre',
      anchor: 'historia',
      eyebrow: 'Desde o início',
      title: 'Nossa história',
      body: 'Fundada com a paixão por transformar pedra em arte, nossa trajetória começou há mais de 13 anos, unindo tradição artesanal e tecnologia para entregar acabamentos que resistem ao tempo.',
      imageUrl: '/images/sobre/historia.jpg',
      imageAlt: 'Fachada da empresa',
      layout: 'image-right',
      position: 1,
    },
    {
      page: 'sobre',
      anchor: 'equipe',
      eyebrow: 'Quem faz acontecer',
      title: 'Nossa equipe',
      body: 'Contamos com uma equipe especializada, formada por profissionais experientes em corte, polimento e instalação, comprometidos em entregar cada projeto com precisão e cuidado.',
      imageUrl: '/images/sobre/equipe.jpg',
      imageAlt: 'Equipe em ação na produção',
      layout: 'image-left',
      position: 2,
    },
    {
      page: 'sobre',
      anchor: 'valores',
      eyebrow: 'O que nos guia',
      title: 'Nossos valores',
      body: 'Compromisso, transparência e excelência guiam cada etapa do nosso trabalho. Do primeiro contato à entrega final, buscamos superar as expectativas de quem confia em nós.',
      layout: 'centered',
      tone: 'muted',
      position: 3,
    },
    {
      page: 'sobre',
      anchor: 'qualidade',
      eyebrow: 'Critério em cada chapa',
      title: 'Seleção rigorosa de materiais',
      body: 'Escolhemos cada bloco e chapa com critério, avaliando veios, resistência e origem para garantir que só o melhor material chegue até o seu projeto.',
      imageUrl: '/images/sobre/selecao-materiais.jpg',
      imageAlt: 'Seleção de chapas de mármore',
      layout: 'image-right',
      position: 4,
    },
    {
      page: 'sobre',
      anchor: 'sustentabilidade',
      eyebrow: 'Responsabilidade',
      title: 'Sustentabilidade',
      body: 'Reaproveitamos resíduos do processo produtivo e adotamos práticas responsáveis em toda a cadeia, reduzindo o impacto ambiental sem abrir mão da qualidade.',
      imageUrl: '/images/sobre/sustentabilidade.jpg',
      imageAlt: 'Detalhe de sustentabilidade',
      layout: 'image-left',
      position: 5,
    },
  ]);

  /* ── Materiais ─────────────────────────────────────────────────────────── */
  const [granitos, marmores, quartzos] = await db
    .insert(materialCategories)
    .values([
      {
        slug: 'granitos',
        name: 'Granitos',
        summary:
          'Pedras de alta resistência e variedade de padrões, ideais para bancadas, pisos e revestimentos que exigem durabilidade no dia a dia.',
        description:
          'Resistentes ao calor, a riscos e a manchas, os granitos são a escolha mais versátil para cozinhas, áreas gourmet e churrasqueiras.',
        imageUrl: '/images/materiais/granitos.jpg',
        position: 1,
      },
      {
        slug: 'marmores',
        name: 'Mármores',
        summary:
          'Elegância clássica em cada veio, perfeitos para projetos que buscam um acabamento sofisticado e atemporal.',
        description:
          'Veios marcantes e luminosidade natural para ambientes internos onde a estética é protagonista.',
        imageUrl: '/images/materiais/marmores.jpg',
        position: 2,
      },
      {
        slug: 'quartzos',
        name: 'Quartzos',
        summary:
          'Combinam resistência e beleza, com tons claros e veios discretos que trazem sofisticação para qualquer ambiente.',
        description:
          'Superfícies não porosas, fáceis de limpar e com visual uniforme — praticidade com acabamento de alto padrão.',
        imageUrl: '/images/materiais/quartzos.jpg',
        position: 3,
      },
    ])
    .returning();

  await db.insert(materials).values([
    {
      categoryId: granitos.id,
      slug: 'preto-sao-gabriel',
      name: 'Preto São Gabriel',
      description:
        'O Granito Preto São Gabriel é uma das pedras mais usadas no Brasil devido à sua combinação de resistência, beleza e versatilidade. Seu fundo preto homogêneo, com pequenos pontos discretos, transmite modernidade e combina com praticamente qualquer estilo de decoração. Por ser muito resistente ao calor, riscos e manchas, é amplamente utilizado em cozinhas, áreas gourmet, churrasqueiras e lavanderias.',
      imageUrl: '/images/materiais/granitos/preto-sao-gabriel.jpg',
      applications: ['Cozinhas', 'Áreas gourmet', 'Churrasqueiras', 'Lavanderias'],
      featured: true,
      position: 1,
    },
    {
      categoryId: granitos.id,
      slug: 'branco-dallas',
      name: 'Branco Dallas',
      description:
        'O Granito Branco Dallas apresenta um fundo claro com nuances de marrom, cinza e preto, formando um desenho natural e levemente granulado. Ele cria ambientes luminosos com um toque mais elaborado. Por ter alta resistência, é muito utilizado em cozinhas, áreas gourmet, banheiros e lavanderias. Sua aparência suave combina com projetos modernos, rústicos ou tradicionais, trazendo naturalidade e beleza aos espaços.',
      imageUrl: '/images/materiais/granitos/branco-dallas.jpg',
      applications: ['Cozinhas', 'Áreas gourmet', 'Banheiros', 'Lavanderias'],
      position: 2,
    },
    {
      categoryId: granitos.id,
      slug: 'verde-ubatuba',
      name: 'Verde Ubatuba',
      description:
        'O Granito Verde Ubatuba possui um tom verde-escuro que mescla pontos pretos, dourados e cinzas quando iluminado. É um granito clássico e extremamente resistente, ideal para cozinhas, bancadas, fachadas e churrasqueiras. Seu custo-benefício é excelente, o que faz dele uma escolha frequente tanto em residências quanto em estabelecimentos comerciais. O brilho natural da pedra acrescenta um toque elegante sem perder a sensação de robustez.',
      imageUrl: '/images/materiais/granitos/verde-ubatuba.jpg',
      applications: ['Cozinhas', 'Bancadas', 'Fachadas', 'Churrasqueiras'],
      position: 3,
    },
    {
      categoryId: marmores.id,
      slug: 'carrara',
      name: 'Carrara',
      description:
        'O Mármore Carrara é reconhecido mundialmente pela sua elegância clássica. Com fundo branco acinzentado e veios suaves, ele traz leveza e um visual limpo aos ambientes. É muito utilizado em bancadas, pisos internos e detalhes decorativos. Por ser mais sensível a manchas e substâncias ácidas, é recomendado principalmente para interiores onde o visual é mais importante que a resistência.',
      imageUrl: '/images/materiais/marmores/carrara.jpg',
      applications: ['Bancadas', 'Pisos internos', 'Detalhes decorativos'],
      featured: true,
      position: 1,
    },
    {
      categoryId: marmores.id,
      slug: 'calacatta',
      name: 'Calacatta',
      description:
        'Considerado um dos mármores mais luxuosos do mundo, possui fundo branco puro, extremamente luminoso, com veios grossos e marcantes em tons de cinza e dourado. Esse contraste intenso o transforma em peça de destaque em qualquer ambiente. É frequentemente utilizado em painéis decorativos, lareiras, bancadas de lavabos e ilhas de cozinha com finalidade estética.',
      imageUrl: '/images/materiais/marmores/calacatta.jpg',
      applications: ['Painéis', 'Lareiras', 'Lavabos', 'Ilhas de cozinha'],
      position: 2,
    },
    {
      categoryId: marmores.id,
      slug: 'crema-marfil',
      name: 'Crema Marfil',
      description:
        'Apresenta uma coloração bege clara que transmite suavidade e harmonia. É um mármore versátil, que combina com diversos estilos de decoração. Por ter aparência mais uniforme, é muito utilizado em grandes áreas, como pisos internos, halls de entrada, escadas e ambientes sociais. Seu aspecto natural e acolhedor cria sensação de amplitude e leveza.',
      imageUrl: '/images/materiais/marmores/crema-marfil.jpg',
      applications: ['Pisos internos', 'Halls', 'Escadas', 'Áreas sociais'],
      position: 3,
    },
    {
      categoryId: quartzos.id,
      slug: 'branco-stellar',
      name: 'Branco Stellar',
      description:
        'O Quartzo Branco Stellar é uma superfície moderna que se destaca pelo fundo branco iluminado e pelos pequenos pontos brilhantes distribuídos por toda a peça. Por ser altamente resistente, não poroso e fácil de limpar, é perfeito para cozinhas, ilhas gourmet e lavanderias, unindo praticidade e estética em ambientes claros e minimalistas.',
      imageUrl: '/images/materiais/quartzos/branco-stellar.jpg',
      applications: ['Cozinhas', 'Ilhas gourmet', 'Lavanderias'],
      featured: true,
      position: 1,
    },
    {
      categoryId: quartzos.id,
      slug: 'calacatta-gold',
      name: 'Calacatta Gold',
      description:
        'O Quartzo Calacatta Gold une a tecnologia do quartzo à beleza do mármore: veios dourados sobre um fundo branco elegante. Oferece o visual clássico do mármore com resistência superior, sendo bem menos poroso e mais fácil de manter. Muito usado em cozinhas, ilhas e bancadas de banheiro.',
      imageUrl: '/images/materiais/quartzos/calacatta-gold.jpg',
      applications: ['Cozinhas', 'Ilhas', 'Banheiros'],
      position: 2,
    },
  ]);

  /* ── Trabalhos ─────────────────────────────────────────────────────────── */
  const [pias, bancadas, escadas, churrasqueiras] = await db
    .insert(workCategories)
    .values([
      { slug: 'pias-e-cubas', name: 'Pias e cubas', position: 1 },
      { slug: 'bancadas', name: 'Bancadas', position: 2 },
      { slug: 'escadas', name: 'Escadas', position: 3 },
      { slug: 'churrasqueiras', name: 'Churrasqueiras', position: 4 },
    ])
    .returning();

  await db.insert(works).values([
    {
      slug: 'pia-em-marmore',
      title: 'Pia em mármore',
      summary:
        'Cubas em mármore e granito com acabamento sob medida, unindo resistência e beleza para cozinhas e banheiros de qualquer estilo.',
      description:
        'Cubas em mármore e granito com acabamento sob medida, unindo resistência e beleza para cozinhas e banheiros de qualquer estilo.',
      categoryId: pias.id,
      coverImageUrl: '/images/trabalhos/pia-01.jpg',
      gallery: ['/images/trabalhos/pia-01.jpg'],
      featured: true,
      position: 1,
    },
    {
      slug: 'bancada-em-granito',
      title: 'Bancada em granito',
      summary:
        'Bancadas em pedra natural com corte de precisão, ideais para cozinhas e áreas gourmet que pedem durabilidade e elegância.',
      description:
        'Bancadas em pedra natural com corte de precisão, ideais para cozinhas e áreas gourmet que pedem durabilidade e elegância.',
      categoryId: bancadas.id,
      coverImageUrl: '/images/trabalhos/bancada-01.jpg',
      gallery: ['/images/trabalhos/bancada-01.jpg'],
      featured: true,
      position: 2,
    },
    {
      slug: 'escada-em-marmore',
      title: 'Escada revestida em mármore',
      summary:
        'Escadas revestidas em mármore, com degraus polidos que trazem sofisticação e segurança para ambientes internos e externos.',
      description:
        'Escadas revestidas em mármore, com degraus polidos que trazem sofisticação e segurança para ambientes internos e externos.',
      categoryId: escadas.id,
      coverImageUrl: '/images/trabalhos/escada-01.jpg',
      gallery: ['/images/trabalhos/escada-01.jpg'],
      featured: true,
      position: 3,
    },
    {
      slug: 'churrasqueira-em-granito',
      title: 'Churrasqueira em granito',
      summary:
        'Churrasqueiras em granito, resistentes ao calor e fáceis de limpar, pensadas para reunir a família com estilo.',
      description:
        'Churrasqueiras em granito, resistentes ao calor e fáceis de limpar, pensadas para reunir a família com estilo.',
      categoryId: churrasqueiras.id,
      coverImageUrl: '/images/trabalhos/churrasqueira-01.jpg',
      gallery: ['/images/trabalhos/churrasqueira-01.jpg'],
      featured: true,
      position: 4,
    },
    {
      // Sem foto no site antigo → entra como rascunho até receber imagem no admin.
      slug: 'pia-de-apoio',
      title: 'Pia de apoio',
      summary:
        'Pias de apoio compactas em mármore, perfeitas para lavabos e áreas de serviço que exigem praticidade e acabamento refinado.',
      description:
        'Pias de apoio compactas em mármore, perfeitas para lavabos e áreas de serviço que exigem praticidade e acabamento refinado.',
      categoryId: pias.id,
      published: false,
      position: 5,
    },
  ]);

  /* ── Depoimentos (avaliações públicas do Google) ───────────────────────── */
  await db.insert(testimonials).values([
    { author: 'Cliente', content: 'Entrega dentro do prazo e material de primeira linha.', source: 'Google', position: 1 },
    { author: 'Cliente', content: 'Local com extrema qualidade de atendimento e serviços, muito bom.', source: 'Google', position: 2 },
    { author: 'Cliente', content: 'Atendimento da Daiany é nota 10.', source: 'Google', position: 3 },
  ]);
}

async function clearContent() {
  // Ordem respeita as chaves estrangeiras. Orçamentos e usuários são preservados.
  await db.delete(works);
  await db.delete(workCategories);
  await db.delete(materials);
  await db.delete(materialCategories);
  await db.delete(sections);
  await db.delete(heroSlides);
  await db.delete(testimonials);
  await db.delete(siteSettings);
}

async function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn('⚠️  ADMIN_EMAIL/ADMIN_PASSWORD não definidos — nenhum admin criado.');
    return;
  }
  const existing = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  if (existing.length) {
    console.log(`✓ Admin ${email} já existe.`);
    return;
  }
  await db.insert(adminUsers).values({
    name: process.env.ADMIN_NAME?.trim() || 'Administrador',
    email,
    passwordHash: await bcrypt.hash(password, 12),
  });
  console.log(`✓ Admin ${email} criado.`);
}

async function main() {
  if (reset) {
    console.log('↺ Limpando conteúdo…');
    await clearContent();
  }

  const [settings] = await db.select({ id: siteSettings.id }).from(siteSettings);
  if (settings) {
    console.log('✓ Conteúdo já existe (use --reset para recriar).');
  } else {
    await seedContent();
    console.log('✓ Conteúdo inicial inserido.');
  }

  await ensureAdmin();
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
