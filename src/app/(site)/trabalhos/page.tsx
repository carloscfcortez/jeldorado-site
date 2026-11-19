import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { WorksExplorer } from '@/components/site/works-explorer';
import { workKeys } from '@/queries/works';
import { getSettings } from '@/server/services/settings';
import { getWorkCategories, listWorks } from '@/server/services/works';

export const metadata: Metadata = {
  title: 'Trabalhos',
  description:
    'Pias, cubas, bancadas, escadas e churrasqueiras em mármore, granito e quartzo feitas pela J. Eldorado em Cuiabá e Várzea Grande.',
  alternates: { canonical: '/trabalhos' },
};

export default async function WorksPage() {
  const [settings, works, categories] = await Promise.all([
    getSettings(),
    listWorks(),
    getWorkCategories(),
  ]);

  // Pré-carrega o cache do React Query: a lista aparece no HTML (SEO) e
  // os filtros seguintes buscam na API pelo cliente.
  const queryClient = new QueryClient();
  queryClient.setQueryData(workKeys.list({}), JSON.parse(JSON.stringify(works)));
  queryClient.setQueryData(workKeys.categories(), JSON.parse(JSON.stringify(categories)));

  return (
    <>
      <PageHeader
        title="Trabalhos"
        crumbs={[{ label: 'Trabalhos' }]}
        intro="Projetos entregues por nossa equipe, do corte à instalação. Filtre pelo tipo de peça ou busque pela pedra que você tem em mente."
      />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <WorksExplorer />
      </HydrationBoundary>
      <ContactBand
        settings={settings}
        title="Gostou de algum projeto?"
        text="Mande a referência e as medidas do seu ambiente. Fazemos sob medida, com a pedra que você escolher."
      />
    </>
  );
}
