"use client";

import type { ReactNode } from "react";
import { Bouton, type VarianteBouton } from "@/components/ui/Bouton";

/** Formulaire d'un seul bouton, avec demande de confirmation avant l'envoi. */
export function BoutonConfirmer({
  action,
  question,
  variante = "secondaire",
  titre,
  children,
}: {
  action: () => Promise<void>;
  question: string;
  variante?: VarianteBouton;
  titre?: string;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      <Bouton type="submit" variante={variante} title={titre}>
        {children}
      </Bouton>
    </form>
  );
}
