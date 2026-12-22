"use client";

import { Bouton } from "@/components/ui/Bouton";

export default function ErreurBackOffice({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex max-w-xl flex-col gap-4 rounded-[1.25rem] border border-alerte/40 bg-surface p-7">
      <h1 className="font-display text-titre-3">Une erreur est survenue</h1>
      <p className="text-corps text-encre-douce">
        {error.message && !error.message.startsWith("An error occurred")
          ? error.message
          : "L'action n'a pas abouti. Réessayez ; si le problème continue, notez l'heure et prévenez l'administrateur."}
      </p>
      {error.digest && <p className="text-petit text-encre-legere">Référence : {error.digest}</p>}
      <Bouton onClick={reset} className="self-start">
        Réessayer
      </Bouton>
    </div>
  );
}
