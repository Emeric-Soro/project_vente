import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { eclaboussure } from "./formes";

type EclaboussureProps = {
  graine: string;
  className?: string;
  style?: CSSProperties;
  declenchement?: "chargement" | "defilement";
  retard?: number;
  /** Opacité finale (l'éclaboussure apparaît en fondu jusqu'à elle). */
  opacite?: number;
};

/** Éclaboussure de peinture (couleur du texte courant). Décorative. */
export function Eclaboussure({ graine, className, style, declenchement = "chargement", retard = 0, opacite = 1 }: EclaboussureProps) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 100 100"
      className={cn("eclaboussure", className)}
      data-anim={declenchement}
      data-graffiti={declenchement === "defilement" ? "" : undefined}
      style={{ ...style, "--retard": `${retard}ms`, "--opacite": opacite } as CSSProperties}
    >
      <g fill="currentColor">
        {eclaboussure(graine).map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.r} />
        ))}
      </g>
    </svg>
  );
}
