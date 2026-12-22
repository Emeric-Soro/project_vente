import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Tracés au marqueur, dessinés à main levée (repères propres à chaque forme). */
const TRACES = {
  fleche: { viewBox: "0 0 120 150", traits: ["M14 10 C 66 12, 106 52, 90 132", "M66 112 L 90 134 L 108 104"] },
  cercle: {
    viewBox: "0 0 320 100",
    traits: ["M58 78 C 18 66, 14 26, 92 14 C 170 2, 300 10, 306 48 C 312 82, 220 96, 140 92 C 72 88, 20 74, 30 44 C 36 28, 70 18, 110 14"],
  },
  souligne: { viewBox: "0 0 200 24", traits: ["M4 15 C 40 6, 80 20, 118 11 S 176 8, 196 13"] },
} as const;

type TraitMarqueurProps = {
  forme: keyof typeof TRACES;
  className?: string;
  style?: CSSProperties;
  declenchement?: "chargement" | "defilement";
  retard?: number;
};

/** Trait de marqueur doré (flèche, cercle, soulignement) qui se dessine. Décoratif. */
export function TraitMarqueur({ forme, className, style, declenchement = "defilement", retard = 0 }: TraitMarqueurProps) {
  const trace = TRACES[forme];
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={trace.viewBox}
      preserveAspectRatio="none"
      fill="none"
      className={cn("trait-marqueur", className)}
      data-anim={declenchement}
      data-graffiti={declenchement === "defilement" ? "" : undefined}
      style={{ ...style, "--retard": `${retard}ms` } as CSSProperties}
    >
      {trace.traits.map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ "--rang": i } as CSSProperties} />
      ))}
    </svg>
  );
}
