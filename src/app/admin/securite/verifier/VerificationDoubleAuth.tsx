"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ } from "@/components/ui/Champ";
import { createClient } from "@/lib/supabase/client";
import { Message } from "../../_composants/CadreAuth";

export function VerificationDoubleAuth({ suite }: { suite: string }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function verifier(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    setEnCours(true);
    setErreur(null);

    const supabase = createClient();
    const { data: facteurs } = await supabase.auth.mfa.listFactors();
    const facteur = facteurs?.totp[0];
    if (!facteur) {
      router.replace("/admin/securite/activer");
      return;
    }

    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: facteur.id, code });
    if (error) {
      setEnCours(false);
      setErreur(
        error.status === 429
          ? "Trop de tentatives. Patientez quelques minutes."
          : "Code incorrect ou expiré. Saisissez le code affiché en ce moment.",
      );
      return;
    }
    router.replace(suite);
    router.refresh();
  }

  return (
    <form onSubmit={verifier} className="flex flex-col gap-5">
      <Champ
        libelle="Code à 6 chiffres"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        autoFocus
        required
      />
      {erreur && <Message ton="erreur">{erreur}</Message>}
      <Bouton type="submit" taille="grand" disabled={enCours}>
        Valider
      </Bouton>
    </form>
  );
}
