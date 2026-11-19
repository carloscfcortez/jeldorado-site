'use client';

import { ImagePlus, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { uploadImage, type UploadFolder } from '@/queries/uploads';
import { prepareImage } from './image-utils';

export async function uploadFile(file: File, folder: UploadFolder) {
  const { blob, name } = await prepareImage(file);
  const { url } = await uploadImage(blob, folder, name);
  return url;
}

/** Campo de imagem única: clique ou arraste para enviar; mostra prévia. */
export function ImageField({
  label,
  value,
  onChange,
  folder,
  error,
  hint,
  aspect = 'aspect-[16/9]',
  fit = 'cover',
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  error?: string;
  hint?: string;
  aspect?: string;
  fit?: 'cover' | 'contain';
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function handle(file?: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadFile(file, folder));
      toast.success('Imagem enviada');
    } catch (e) {
      toast.error(getErrorMessage(e, 'Não foi possível enviar a imagem.'));
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'relative overflow-hidden rounded-[3px] border border-dashed bg-carrara/60',
          aspect,
          dragging ? 'border-gold-deep bg-gold/10' : error ? 'border-danger' : 'border-line',
        )}
      >
        {value ? (
          <Image src={value} alt="" fill sizes="600px" className={fit === 'contain' ? 'object-contain p-2' : 'object-cover'} />
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-stone hover:text-ink"
          >
            <ImagePlus className="size-7" />
            Clique ou arraste uma imagem
          </button>
        )}
        {uploading && (
          <div className="absolute inset-0 grid place-items-center bg-paper/80">
            <span className="flex items-center gap-2 text-sm"><Spinner /> Enviando…</span>
          </div>
        )}
      </div>
      <input
        ref={input}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => handle(e.target.files?.[0])}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => input.current?.click()} disabled={uploading}>
          <Upload /> {value ? 'Trocar imagem' : 'Enviar imagem'}
        </Button>
        {value && (
          <Button size="sm" variant="ghost" onClick={() => onChange('')} disabled={uploading}>
            <Trash2 /> Remover
          </Button>
        )}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : hint ? <p className="text-sm text-stone">{hint}</p> : null}
    </div>
  );
}
