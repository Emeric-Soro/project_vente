import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type VarianteBouton = "principal" | "secondaire" | "discret";
export type TailleBouton = "normal" | "grand";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold select-none " +
  "transition-[background-color,color,border-color,opacity,transform] duration-(--duree-micro) ease-ecrin " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45";

/* Survol discret : léger changement de teinte. L'effet marquant est réservé au clic (étincelles d'or). */
const variantes: Record<VarianteBouton, string> = {
  principal: "bg-accent text-sur-accent uppercase tracking-[0.08em] hover:opacity-90",
  secondaire: "border-2 border-encre text-encre uppercase tracking-[0.08em] hover:bg-surface-2",
  discret: "text-encre underline decoration-or decoration-2 underline-offset-4 hover:text-or-texte",
};

const tailles: Record<TailleBouton, string> = {
  normal: "min-h-11 px-6 text-petit",
  grand: "min-h-14 px-8 text-corps",
};

export function classesBouton(variante: VarianteBouton = "principal", taille: TailleBouton = "normal") {
  return cn(base, variantes[variante], variante !== "discret" && tailles[taille]);
}

type Communs = { variante?: VarianteBouton; taille?: TailleBouton; children: ReactNode };

/**
 * Bouton d'action (envoyer, ajouter, payer…). Hauteur ≥ 44 px pour le doigt.
 * Les variantes principal et secondaire lancent des étincelles dorées au clic.
 */
export function Bouton({
  variante,
  taille,
  className,
  type = "button",
  ...props
}: Communs & ComponentProps<"button">) {
  return (
    <button
      type={type}
      data-etincelles={variante !== "discret" ? "" : undefined}
      className={cn(classesBouton(variante, taille), className)}
      {...props}
    />
  );
}

/** Lien qui a l'apparence d'un bouton (navigation vers une page). */
export function LienBouton({
  variante,
  taille,
  className,
  ...props
}: Communs & ComponentProps<typeof Link>) {
  return (
    <Link
      data-etincelles={variante !== "discret" ? "" : undefined}
      className={cn(classesBouton(variante, taille), className)}
      {...props}
    />
  );
}
