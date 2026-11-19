import { WhatsAppIcon } from '@/components/ui/icons';

/** Botão flutuante — o canal de contato mais usado pelos clientes. */
export function WhatsAppButton({ href }: { href: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="Conversar no WhatsApp"
      className="group fixed right-4 bottom-4 z-30 flex items-center gap-2 rounded-full bg-[#25d366] p-3.5 text-white shadow-[0_8px_24px_-6px_rgba(20,80,40,0.55)] transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6 sm:pr-5"
    >
      <WhatsAppIcon className="size-6" />
      <span className="hidden text-sm font-medium sm:inline">Fale conosco</span>
    </a>
  );
}
