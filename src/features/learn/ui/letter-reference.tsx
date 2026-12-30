import Image from "next/image";

import { LetterTile } from "@/components/ui/letter-tile";
import { formatCopy } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface LetterReferenceProps {
  letter: string;
  imageSrc: string;
  imageAlt: string;
  imageLabel: string;
  fallbackText: string;
  ready: boolean;
  className?: string;
  priority?: boolean;
}

/**
 * Gambar referensi huruf abjad jari. Bila aset belum siap, tampilkan huruf
 * tipografis dengan penanda jujur "peragaan menyusul" tanpa gambar karangan.
 */
export function LetterReference({
  letter,
  imageSrc,
  imageAlt,
  imageLabel,
  fallbackText,
  ready,
  className,
  priority = false,
}: LetterReferenceProps) {
  const label = formatCopy(imageLabel, { letter });

  if (!ready) {
    return (
      <div
        role="img"
        aria-label={`${letter}: ${fallbackText}`}
        className={cn(
          "relative flex aspect-square w-full items-center justify-center rounded-panel border border-border bg-surface-2 p-6",
          className,
        )}
      >
        <div className="w-24">
          <LetterTile letter={letter} status="locked" interactive={false} />
        </div>
        <p className="absolute inset-x-4 bottom-4 text-center text-sm text-fg-muted">
          {fallbackText}
        </p>
      </div>
    );
  }

  return (
    <figure
      className={cn(
        "relative aspect-square w-full overflow-hidden rounded-panel border border-border bg-surface-2",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        aria-label={label}
        fill
        priority={priority}
        unoptimized
        sizes="(min-width: 1024px) 480px, (min-width: 640px) 60vw, 92vw"
        className="object-cover"
      />
    </figure>
  );
}
