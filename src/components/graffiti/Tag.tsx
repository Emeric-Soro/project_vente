import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { policeTag } from "./police";

type TagProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  declenchement?: "chargement" | "defilement";
  retard?: number;
};

/** Signature de graffeur, dorée, tracée d'un coup de bombe. Décorative : ignorée par les lecteurs d'écran. */
export function Tag({ children, className, style, declenchement = "chargement", retard = 0 }: TagProps) {
  return (
    <span
      aria-hidden
      className={cn(policeTag.className, "tag-graffiti", className)}
      data-anim={declenchement}
      data-graffiti={declenchement === "defilement" ? "" : undefined}
      style={{ ...style, "--retard": `${retard}ms` } as CSSProperties}
    >
      {children}
    </span>
  );
}
