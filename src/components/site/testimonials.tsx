import { Star } from 'lucide-react';
import type { SiteSettings, Testimonial } from '@/types';

type Props = {
  testimonials: Pick<Testimonial, 'id' | 'author' | 'content' | 'rating' | 'source'>[];
  settings: Pick<SiteSettings, 'googleRating' | 'googleReviewsCount' | 'googleReviewsUrl'>;
};

const ratingFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function Testimonials({ testimonials, settings }: Props) {
  if (!testimonials.length) return null;
  return (
    <section className="py-20 lg:py-28" aria-labelledby="depoimentos-titulo">
      <div className="container-site">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="depoimentos-titulo" className="text-title max-w-xl">
            Quem já fez com a gente
          </h2>
          {settings.googleRating != null && (
            <a
              href={settings.googleReviewsUrl || undefined}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-3 text-sm text-stone hover:text-ink"
            >
              <span className="flex" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={n <= Math.round(settings.googleRating!) ? 'size-4 fill-gold text-gold' : 'size-4 text-line'}
                  />
                ))}
              </span>
              <span>
                <strong className="font-semibold text-ink">{ratingFmt.format(settings.googleRating)}</strong> de 5 no Google
                {settings.googleReviewsCount ? ` (${settings.googleReviewsCount} avaliações)` : ''}
              </span>
            </a>
          )}
        </div>

        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {testimonials.map((t) => (
            <li key={t.id} className="border-l-2 border-gold pl-6">
              <blockquote>
                <p className="font-serif text-xl leading-relaxed text-ink italic">“{t.content}”</p>
                <footer className="mt-4 text-sm text-stone">
                  {t.author}
                  {t.source ? `, avaliação no ${t.source}` : ''}
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
