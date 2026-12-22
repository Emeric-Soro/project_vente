import { cn } from "@/lib/cn";

const COULEUR = /^#[0-9a-f]{6}$/i;

/** Petite pierre de couleur d'un motif (couleur saisie dans le back-office, vérifiée). */
export function Pastille({ couleur, className }: { couleur: string | null; className?: string }) {
  const teinte = couleur && COULEUR.test(couleur) ? couleur : "#d0a00f";
  return (
    <span
      aria-hidden
      className={cn("inline-block size-4 shrink-0 rounded-full ring-2 ring-or ring-offset-2 ring-offset-surface", className)}
      style={{ background: `radial-gradient(circle at 32% 30%, #ffffffb3 0 14%, ${teinte} 46%)` }}
    />
  );
}
