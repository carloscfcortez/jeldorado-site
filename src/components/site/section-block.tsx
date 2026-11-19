import Image from 'next/image';
import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Section } from '@/types';

type SectionContent = Pick<
  Section,
  'anchor' | 'eyebrow' | 'title' | 'body' | 'imageUrl' | 'imageAlt' | 'imageFit' | 'layout' | 'tone' | 'ctaLabel' | 'ctaHref'
>;

export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('space-y-4', className)}>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('mb-3 text-[0.9375rem] font-medium text-gold-deep', className)}>{children}</p>;
}

/** Bloco texto + imagem editável no admin (home e Sobre). */
export function SectionBlock({
  section,
  children,
  hideImage = false,
  intro = false,
  headingLevel = 'h2',
}: {
  section: SectionContent;
  children?: ReactNode;
  hideImage?: boolean;
  /** Título à esquerda, texto e botão à direita; o conteúdo extra vem abaixo. */
  intro?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const hasImage = !hideImage && section.layout !== 'centered' && Boolean(section.imageUrl);
  const centered = section.layout === 'centered';

  const text = (
    <div className={cn(centered ? 'mx-auto max-w-prose text-center' : 'max-w-prose')}>
      {section.eyebrow && <Eyebrow>{section.eyebrow}</Eyebrow>}
      <Heading className="text-title">{section.title}</Heading>
      {section.body && <Paragraphs text={section.body} className="mt-6 text-[1.0625rem] text-stone" />}
      {section.ctaLabel && section.ctaHref && (
        <ButtonLink href={section.ctaHref} variant="outline" className="mt-8">
          {section.ctaLabel}
        </ButtonLink>
      )}
    </div>
  );

  if (intro) {
    return (
      <section
        id={section.anchor || undefined}
        className={cn('py-20 lg:py-28', section.tone === 'muted' && 'bg-carrara')}
      >
        <div className="container-site grid gap-6 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            {section.eyebrow && <Eyebrow>{section.eyebrow}</Eyebrow>}
            <Heading className="text-title">{section.title}</Heading>
          </div>
          <div className="md:col-span-6 md:col-start-7 md:pt-9">
            {section.body && <Paragraphs text={section.body} className="text-[1.0625rem] text-stone" />}
            {section.ctaLabel && section.ctaHref && (
              <ButtonLink href={section.ctaHref} variant="outline" className="mt-7">
                {section.ctaLabel}
              </ButtonLink>
            )}
          </div>
        </div>
        {children}
      </section>
    );
  }

  return (
    <section
      id={section.anchor || undefined}
      className={cn('py-20 lg:py-28', section.tone === 'muted' && 'bg-carrara')}
    >
      <div className="container-site">
        {hasImage ? (
          <div className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
            <div
              className={cn(
                'md:col-span-6 lg:col-span-5',
                section.layout === 'image-left' ? 'md:order-2 md:col-start-7 lg:col-start-8' : '',
              )}
            >
              {text}
            </div>
            <div
              className={cn(
                'relative md:col-span-6',
                section.layout === 'image-left' ? 'md:order-1 md:col-start-1' : 'lg:col-start-7',
                section.imageFit === 'contain' ? 'aspect-[5/4]' : 'aspect-[4/3]',
              )}
            >
              <Image
                src={section.imageUrl}
                alt={section.imageAlt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className={cn(
                  section.imageFit === 'contain' ? 'object-contain' : 'rounded-[2px] object-cover',
                )}
              />
            </div>
          </div>
        ) : (
          text
        )}
        {children}
      </div>
    </section>
  );
}
