import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { bordDechire } from "./formes";
import { Scotch } from "./Scotch";

type AfficheProps = {
  numero: number;
  titre: string;
  /** Ce que le client doit encore fournir : l'affiche le dit clairement (tampon « À venir »). */
  aVenir: string;
  papier?: "creme" | "blanc" | "kraft";
  rotation?: number;
  /** Rang dans le mur, pour coller les affiches l'une après l'autre. */
  rang?: number;
  className?: string;
};

/**
 * Affiche collée au mur : papier aux bords déchirés, deux bouts de scotch, numéro au pochoir doré.
 * Le papier garde toujours les couleurs claires (Écrin), même sur un mur sombre.
 */
export function Affiche({ numero, titre, aVenir, papier = "creme", rotation = 0, rang = 0, className }: AfficheProps) {
  return (
    <article
      data-graffiti=""
      className={cn("affiche", className)}
      style={{ "--rotation": `${rotation}deg`, "--rang": rang } as CSSProperties}
    >
      <Scotch className="affiche-scotch-gauche" />
      <Scotch className="affiche-scotch-droite" />
      <div data-theme="ecrin" data-papier={papier} className="affiche-papier" style={{ clipPath: bordDechire(`affiche-${numero}-${titre}`) }}>
        <span aria-hidden className="affiche-numero">
          {String(numero).padStart(2, "0")}
        </span>
        <h3 className="font-display text-[clamp(1.3rem,1.05rem+0.9vw,1.85rem)] leading-[1.05]">{titre}</h3>
        <p className="affiche-tampon">À venir</p>
        <p className="text-petit text-encre-douce sm:text-corps">{aVenir}</p>
      </div>
    </article>
  );
}
