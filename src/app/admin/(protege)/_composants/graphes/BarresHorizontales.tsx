import { cn } from "@/lib/cn";

export type Barre = {
  nom: string;
  valeur: number;
  /** Détail montré au survol (ex. « 3 photos, 1 vidéo »). */
  detail?: string;
};

/**
 * Barres horizontales, une seule couleur, sur une même ligne de base.
 * Épaisseur 16 px, bout arrondi côté valeur, valeur écrite au bout de chaque barre.
 */
export function BarresHorizontales({ barres, unite }: { barres: Barre[]; unite: (n: number) => string }) {
  const max = Math.max(1, ...barres.map((b) => b.valeur));
  return (
    <ul className="grid grid-cols-[minmax(6rem,auto)_1fr] items-center gap-x-4 gap-y-3">
      {barres.map((b) => {
        const part = b.valeur / max;
        return (
          <li key={b.nom} className="contents">
            <span className="truncate text-petit text-encre-douce">{b.nom}</span>
            <span
              tabIndex={0}
              role="img"
              aria-label={`${b.nom} : ${unite(b.valeur)}${b.detail ? ` (${b.detail})` : ""}`}
              data-info-titre={b.nom}
              data-info-valeur={unite(b.valeur)}
              data-info-detail={b.detail}
              className="group/barre flex min-h-7 items-center gap-2 rounded-sm outline-offset-2"
            >
              {b.valeur > 0 && (
                <span
                  className="h-4 shrink-0 rounded-r-[4px] bg-graphe transition-[filter] group-hover/barre:brightness-110 group-focus-visible/barre:brightness-110"
                  style={{ width: `calc(${(part * 100).toFixed(2)}% - 3.5rem)`, minWidth: "4px" }}
                />
              )}
              <span className={cn("text-petit font-semibold text-encre tabular-nums", b.valeur === 0 && "text-encre-legere")}>
                {b.valeur}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
