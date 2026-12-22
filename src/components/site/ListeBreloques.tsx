import type { MotifPlace } from "@/lib/catalogue";
import { Pastille } from "./Pastille";

/** Breloques d'un bijou dans l'ordre de la chaîne : numéro, pierre de couleur, nom. */
export function ListeBreloques({ motifs }: { motifs: MotifPlace[] }) {
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {motifs.map(({ position, estCentral, motif }) => (
        <li
          key={position}
          className="au-defilement relative flex items-center gap-4 rounded-[1.25rem] border border-trait bg-surface p-4"
        >
          <span
            aria-hidden
            className="min-w-[3.25rem] shrink-0 font-display text-[1.625rem] leading-none whitespace-nowrap text-transparent tabular-nums [-webkit-text-stroke:1.25px_var(--titre)]"
          >
            {String(position).padStart(2, "0")}
          </span>
          <Pastille couleur={motif.couleur} className="size-5" />
          <span className="flex min-w-0 flex-col">
            <span className="font-semibold text-encre">{motif.nom}</span>
            {motif.accroche && <span className="text-petit text-encre-legere">{motif.accroche}</span>}
          </span>
          {estCentral && (
            <span className="absolute -top-2.5 right-3 -rotate-3 rounded-full border-2 border-surligneur bg-surligneur px-2.5 py-0.5 text-surtitre font-semibold text-sur-surligneur uppercase">
              Pièce centrale
            </span>
          )}
          <span className="sr-only">{`, breloque ${position}${estCentral ? ", pièce centrale" : ""}`}</span>
        </li>
      ))}
    </ol>
  );
}
