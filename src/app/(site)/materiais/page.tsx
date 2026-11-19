import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ContactBand } from '@/components/site/contact-band';
import { PageHeader } from '@/components/site/page-header';
import { getMaterialCategories, getMaterials } from '@/server/services/materials';
import { getSettings } from '@/server/services/settings';

export const metadata: Metadata = {
  title: 'Materiais',
  description:
    'Granitos, mármores e quartzos selecionados para bancadas, pias, pisos, escadas e churrasqueiras. Veja as pedras e peça seu orçamento.',
  alternates: { canonical: '/materiais' },
};

export default async function MaterialsPage() {
  const [settings, categories, materials] = await Promise.all([
    getSettings(),
    getMaterialCategories(),
    getMaterials(),
  ]);

  const countBy = (id: number) => materials.filter((m) => m.categoryId === id).length;

  return (
    <>
      <PageHeader
        title="Materiais"
        italic
        crumbs={[{ label: 'Materiais' }]}
        intro="Cada pedra tem um comportamento: resistência ao calor, porosidade, desenho dos veios. Conheça as opções e, na dúvida, a gente ajuda a escolher a ideal para o seu ambiente."
      />

      <section className="container-site py-14 lg:py-20">
        <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">
          {categories.map((category, i) => {
            const total = countBy(category.id);
            return (
              <li key={category.id} className={i === 1 ? 'md:mt-16' : undefined}>
                <Link href={`/materiais/${category.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-carrara">
                    {category.imageUrl && (
                      <Image
                        src={category.imageUrl}
                        alt={`Amostra de ${category.name.toLowerCase()}`}
                        fill
                        priority={i === 0}
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <h2 className="mt-5 text-3xl italic group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">
                    {category.name}
                  </h2>
                  {category.summary && <p className="mt-2 text-stone">{category.summary}</p>}
                  <p className="mt-4 text-sm font-medium text-gold-deep">
                    {total === 1 ? 'Ver 1 opção' : `Ver ${total} opções`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <ContactBand
        settings={settings}
        title="Não sabe qual pedra escolher?"
        text="Conte onde a peça vai ficar e como ela será usada. Indicamos o material com o melhor equilíbrio entre beleza, resistência e custo."
        whatsappMessage="Olá! Preciso de ajuda para escolher a pedra do meu projeto."
      />
    </>
  );
}
