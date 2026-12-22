"use client";

import { useActionState } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ, Liste } from "@/components/ui/Champ";
import { ETAT_INITIAL } from "@/lib/admin/formulaire";
import { MessageFormulaire } from "../_composants/MessageFormulaire";
import { inviterMembre } from "./actions";
import { OPTIONS_ROLE } from "./roles";

export function FormulaireInvitation() {
  const [etat, envoyer, enCours] = useActionState(inviterMembre, ETAT_INITIAL);
  return (
    <form action={envoyer} className="grid gap-5 sm:grid-cols-3">
      <Champ libelle="E-mail" name="email" type="email" required erreur={etat.erreurs?.email} />
      <Champ libelle="Prénom et nom" name="nom" maxLength={120} />
      <Liste libelle="Rôle" name="role" defaultValue="redacteur" options={OPTIONS_ROLE} />
      <div className="flex flex-col gap-4 sm:col-span-3">
        <MessageFormulaire etat={etat} />
        <Bouton type="submit" disabled={enCours} className="self-start">
          {enCours ? "Envoi…" : "Envoyer l'invitation"}
        </Bouton>
      </div>
    </form>
  );
}
