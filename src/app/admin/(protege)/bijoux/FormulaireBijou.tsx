"use client";

import { useActionState } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ, Liste, ZoneTexte } from "@/components/ui/Champ";
import { ETAT_INITIAL, type EtatFormulaire } from "@/lib/admin/formulaire";
import type { Database } from "@/types/database";
import { MessageFormulaire } from "../_composants/MessageFormulaire";
import { DISPONIBILITES, STATUTS, TYPES_BIJOU } from "./libelles";

type Bijou = Database["public"]["Tables"]["bijoux"]["Row"];

export function FormulaireBijou({
  action,
  bijou,
}: {
  action: (etat: EtatFormulaire, formData: FormData) => Promise<EtatFormulaire>;
  bijou?: Bijou;
}) {
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);
  const e = etat.erreurs ?? {};

  return (
    <form action={envoyer} className="flex flex-col gap-8">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">Identité</legend>
        <Champ libelle="Nom" name="nom" defaultValue={bijou?.nom} erreur={e.nom} required maxLength={120} />
        <Liste
          libelle="Type"
          name="type"
          defaultValue={bijou?.type ?? "bracelet"}
          options={TYPES_BIJOU}
          erreur={e.type}
        />
        <Champ
          libelle="Adresse de la page"
          name="slug"
          defaultValue={bijou?.slug}
          erreur={e.slug}
          aide="Ex. bracelet-socka. Laissez vide pour la créer depuis le nom."
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          maxLength={80}
        />
        <Champ
          libelle="Ordre d'affichage"
          name="ordre"
          inputMode="numeric"
          defaultValue={bijou?.ordre ?? 0}
          erreur={e.ordre}
          aide="1 s'affiche en premier."
        />
        <ZoneTexte
          libelle="Accroche"
          name="accroche"
          rows={2}
          defaultValue={bijou?.accroche ?? ""}
          erreur={e.accroche}
          maxLength={280}
          className="sm:col-span-2"
          aide="Une phrase courte, sous le nom (280 caractères maximum)."
        />
        <ZoneTexte
          libelle="Description"
          name="description"
          rows={6}
          defaultValue={bijou?.description ?? ""}
          erreur={e.description}
          className="sm:col-span-2"
        />
      </fieldset>

      <fieldset className="grid gap-5 border-t border-trait pt-6 sm:grid-cols-2">
        <legend className="mb-4 font-display text-titre-3">Vente</legend>
        <Champ
          libelle="Prix (F CFA)"
          name="prix_xof"
          inputMode="numeric"
          defaultValue={bijou?.prix_xof?.toLocaleString("fr-FR") ?? ""}
          erreur={e.prix_xof}
          aide="Paiement intégral à la commande."
        />
        <Champ
          libelle="Nombre d'exemplaires"
          name="exemplaires"
          inputMode="numeric"
          defaultValue={bijou?.exemplaires ?? ""}
          erreur={e.exemplaires}
          aide="Vide = pas de limite."
        />
        <Liste
          libelle="Disponibilité"
          name="disponibilite"
          defaultValue={bijou?.disponibilite ?? "precommande"}
          options={DISPONIBILITES}
          erreur={e.disponibilite}
        />
        <Champ
          libelle="Expédition prévue"
          name="expedition_prevue"
          type="date"
          defaultValue={bijou?.expedition_prevue ?? ""}
          erreur={e.expedition_prevue}
          aide="Date annoncée aux clients en précommande."
        />
        <Champ
          libelle="Places de précommande"
          name="plafond_precommandes"
          inputMode="numeric"
          defaultValue={bijou?.plafond_precommandes ?? ""}
          erreur={e.plafond_precommandes}
          aide="La précommande se ferme une fois ce nombre atteint. Vide = pas de plafond."
        />
        <Liste
          libelle="Publication"
          name="statut"
          defaultValue={bijou?.statut ?? "brouillon"}
          options={STATUTS}
          erreur={e.statut}
        />
      </fieldset>

      <div className="flex flex-col gap-4 border-t border-trait pt-6">
        <MessageFormulaire etat={etat} />
        <Bouton type="submit" taille="grand" disabled={enCours} className="self-start">
          {enCours ? "Enregistrement…" : bijou ? "Enregistrer" : "Créer le bijou"}
        </Bouton>
      </div>
    </form>
  );
}
