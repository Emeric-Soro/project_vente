import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CadreImageProps = {
  children: ReactNode;
  /** Proportions de l'image, ex. "aspect-[4/5]" (par défaut) ou "aspect-square". */
  format?: string;
  /** Élément posé sur l'image (autocollant, légende). */
  surImage?: ReactNode;
  /** Le cadre réagit au survol de son parent (classe « group »). */
  survol?: boolean;
  className?: string;
};

/**
 * Cadre d'image street : forme libre (grands et petits arrondis alternés)
 * et bloc de couleur décalé derrière.
 * Au survol du parent, l'image se soulève et dévoile un peu plus le bloc.
 */
export function CadreImage({ children, format = "aspect-[4/5]", surImage, survol = false, className }: CadreImageProps) {
  return (
    <div className={cn("relative mr-(--decalage) mb-(--decalage)", className)}>
      <div aria-hidden className="forme-libre absolute inset-0 translate-x-(--decalage) translate-y-(--decalage) bg-bloc" />
      <div
        className={cn(
          "forme-libre relative overflow-hidden bg-surface-2",
          format,
          survol &&
            "transition-transform duration-(--duree-moyenne) ease-ecrin group-hover:-translate-x-1 group-hover:-translate-y-1",
        )}
      >
        <div
          className={cn(
            "size-full",
            survol && "transition-transform duration-(--duree-longue) ease-ecrin group-hover:scale-[1.04]",
          )}
        >
          {children}
        </div>
      </div>
      {surImage}
    </div>
  );
}
