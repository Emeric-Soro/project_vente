"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ } from "@/components/ui/Champ";
import { createClient } from "@/lib/supabase/client";
import { Message } from "../_composants/CadreAuth";

function robuste(mdp: string) {
  return mdp.length >= 12 && /[a-z]/.test(mdp) && /[A-Z]/.test(mdp) && /\d/.test(mdp);
}

export function FormulaireMotDePasse({ suite }: { suite: string }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const mdp = String(donnees.get("motDePasse") ?? "");
    const confirmation = String(donnees.get("confirmation") ?? "");

    if (!robuste(mdp)) {
      setErreur("Le mot de passe doit faire 12 caractères ou plus, avec minuscules, majuscules et chiffres.");
      return;
    }
    if (mdp !== confirmation) {
      setErreur("Les deux mots de passe ne sont pas identiques.");
      return;
    }

    setEnCours(true);
    setErreur(null);
    const { error } = await createClient().auth.updateUser({ password: mdp });
    if (error) {
      setEnCours(false);
      setErreur(
        error.code === "same_password"
          ? "Choisissez un mot de passe différent de l'ancien."
          : error.code === "weak_password"
            ? "Ce mot de passe est trop faible ou trop connu. Choisissez-en un autre."
            : "Le mot de passe n'a pas pu être enregistré. Réessayez.",
      );
      return;
    }
    router.replace(suite);
    router.refresh();
  }

  return (
    <form onSubmit={enregistrer} className="flex flex-col gap-5">
      <Champ libelle="Nouveau mot de passe" name="motDePasse" type="password" autoComplete="new-password" required />
      <Champ libelle="Confirmer" name="confirmation" type="password" autoComplete="new-password" required />
      {erreur && <Message ton="erreur">{erreur}</Message>}
      <Bouton type="submit" taille="grand" disabled={enCours}>
        Enregistrer
      </Bouton>
    </form>
  );
}
