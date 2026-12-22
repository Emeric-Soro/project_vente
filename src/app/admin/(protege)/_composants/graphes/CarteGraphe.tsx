import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Carte d'un graphique : titre, phrase d'explication, graphique, et son tableau en option. */
export function CarteGraphe({
  titre,
  sousTitre,
  tableau,
  className,
  children,
}: {
  titre: string;
  sousTitre?: string;
  /** Les mêmes chiffres en tableau, pour les lecteurs d'écran et ceux qui préfèrent lire. */
  tableau?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("flex flex-col gap-5 rounded-[1.25rem] border border-trait bg-surface p-5 sm:p-7", className)}>
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-titre-3">{titre}</span>
        {sousTitre && <span className="text-petit text-encre-legere">{sousTitre}</span>}
      </figcaption>
      {children}
      {tableau && (
        <details className="group text-petit">
          <summary className="cursor-pointer text-encre-douce select-none hover:text-or-texte">Voir le tableau</summary>
          <div className="mt-3 overflow-x-auto">{tableau}</div>
        </details>
      )}
    </figure>
  );
}

/** Tableau simple des données d'un graphique. */
export function TableauDonnees({ colonnes, lignes }: { colonnes: string[]; lignes: (string | number)[][] }) {
  return (
    <table className="w-full border-collapse text-left tabular-nums">
      <thead>
        <tr>
          {colonnes.map((c, i) => (
            <th key={c} scope="col" className={cn("border-b border-trait py-2 pr-4 font-semibold", i > 0 && "text-right")}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map((l, i) => (
          <tr key={i}>
            {l.map((v, j) => (
              <td key={j} className={cn("border-b border-trait py-2 pr-4", j > 0 && "text-right")}>
                {v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** État vide d'un graphique : une phrase claire, jamais de faux chiffres. */
export function GrapheVide({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-28 items-center justify-center rounded-ecrin border border-dashed border-trait px-6 py-8 text-center text-petit text-encre-douce">
      <p className="max-w-sm">{children}</p>
    </div>
  );
}
