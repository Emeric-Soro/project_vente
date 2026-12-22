import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Database } from "@/types/database";

export type TonBadge = "neutre" | "or" | "succes" | "alerte" | "info";

/** Étiquette à contour (listes, fiches). */
const tonsContour: Record<TonBadge, string> = {
  neutre: "border-trait-fort text-encre-douce",
  or: "border-or text-or-texte",
  succes: "border-succes text-succes",
  alerte: "border-alerte text-alerte",
  info: "border-info text-info",
};

/** Autocollant plein, posé de biais sur une image. */
const tonsPlein: Record<TonBadge, string> = {
  neutre: "border-encre bg-encre text-fond",
  or: "border-surligneur bg-surligneur text-sur-surligneur",
  succes: "border-succes bg-succes text-fond",
  alerte: "border-alerte bg-alerte text-fond",
  info: "border-info bg-info text-fond",
};

type BadgeProps = {
  ton?: TonBadge;
  /** Version autocollant : fond plein et légèrement penchée. */
  autocollant?: boolean;
  children: ReactNode;
};

export function Badge({ ton = "neutre", autocollant = false, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-surtitre font-semibold uppercase",
        autocollant ? cn(tonsPlein[ton], "-rotate-3") : tonsContour[ton],
      )}
    >
      {children}
    </span>
  );
}

type Disponibilite = Database["public"]["Enums"]["disponibilite"];

const libellesDisponibilite: Record<Disponibilite, { texte: string; ton: TonBadge }> = {
  en_stock: { texte: "Disponible", ton: "succes" },
  precommande: { texte: "Précommande", ton: "or" },
  epuise: { texte: "Épuisé", ton: "neutre" },
};

/** Badge de disponibilité d'un bijou (en stock, précommande, épuisé). */
export function BadgeDisponibilite({
  disponibilite,
  autocollant,
}: {
  disponibilite: Disponibilite;
  autocollant?: boolean;
}) {
  const { texte, ton } = libellesDisponibilite[disponibilite];
  return (
    <Badge ton={ton} autocollant={autocollant}>
      {texte}
    </Badge>
  );
}
