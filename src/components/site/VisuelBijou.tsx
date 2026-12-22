/* eslint-disable @next/next/no-img-element -- images du stockage Supabase servies telles quelles ;
   l'optimisation (formats, tailles) est prévue au J13. */
import type { MediaPublic } from "@/lib/catalogue";
import { cn } from "@/lib/cn";

type VisuelBijouProps = {
  media: MediaPublic | null;
  /** Nom du bijou, pour le texte de remplacement s'il n'y en a pas. */
  nom: string;
  /** Image en haut de page : chargée tout de suite. */
  prioritaire?: boolean;
  className?: string;
};

/** Photo d'un bijou, ou emplacement « photo à venir » tant qu'aucune photo n'est publiée. */
export function VisuelBijou({ media, nom, prioritaire = false, className }: VisuelBijouProps) {
  if (media) {
    return (
      <img
        src={media.url}
        alt={media.texteAlt || nom}
        width={media.largeur ?? undefined}
        height={media.hauteur ?? undefined}
        loading={prioritaire ? "eager" : "lazy"}
        fetchPriority={prioritaire ? "high" : undefined}
        decoding="async"
        className={cn("size-full object-cover", className)}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${nom} : photo à venir`}
      className={cn(
        "flex size-full flex-col items-center justify-center gap-3 p-6 text-center",
        "bg-[repeating-linear-gradient(135deg,var(--surface-2)_0_14px,transparent_14px_28px)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="font-display text-[clamp(2rem,8cqi,3.5rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--trait-fort)]"
      >
        SOCKA
      </span>
      <span className="rounded-full bg-fond px-3 py-1 text-surtitre font-semibold text-encre-legere uppercase">
        Photo à venir
      </span>
    </div>
  );
}
