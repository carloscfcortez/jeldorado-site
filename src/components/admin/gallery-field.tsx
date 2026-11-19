'use client';

import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage } from '@/lib/api';
import { uploadFile } from './image-field';

/** Várias fotos: envio múltiplo, reordenar e remover. */
export function GalleryField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const list = [...files];
    setPending(list.length);
    const urls: string[] = [];
    for (const file of list) {
      try {
        urls.push(await uploadFile(file, 'trabalhos'));
      } catch (e) {
        toast.error(`${file.name}: ${getErrorMessage(e)}`);
      }
      setPending((n) => n - 1);
    }
    if (urls.length) {
      onChange([...value, ...urls]);
      toast.success(urls.length === 1 ? 'Foto adicionada' : `${urls.length} fotos adicionadas`);
    }
    if (input.current) input.current.value = '';
  }

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <li key={url + i} className="group relative aspect-square overflow-hidden rounded-[3px] bg-carrara">
            <Image src={url} alt="" fill sizes="160px" className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/60 p-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              <button type="button" onClick={() => move(i, i - 1)} aria-label="Mover para a esquerda" className="grid size-7 place-items-center text-white">
                <ArrowLeft className="size-4" />
              </button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remover foto" className="grid size-7 place-items-center text-white">
                <X className="size-4" />
              </button>
              <button type="button" onClick={() => move(i, i + 1)} aria-label="Mover para a direita" className="grid size-7 place-items-center text-white">
                <ArrowRight className="size-4" />
              </button>
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={pending > 0}
            className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-[3px] border border-dashed border-line text-xs text-stone hover:border-ink hover:text-ink"
          >
            {pending > 0 ? <Spinner /> : <ImagePlus className="size-6" />}
            {pending > 0 ? `Enviando ${pending}…` : 'Adicionar fotos'}
          </button>
        </li>
      </ul>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(e) => handle(e.target.files)}
      />
      {hint && <p className="text-sm text-stone">{hint}</p>}
    </div>
  );
}
