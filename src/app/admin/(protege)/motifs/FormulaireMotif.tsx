"use client";

import { useActionState, useState } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ, Liste, ZoneTexte } from "@/components/ui/Champ";
import { ETAT_INITIAL, type EtatFormulaire } from "@/lib/admin/formulaire";
import type { Database } from "@/types/database";
import { MessageFormulaire } from "../_composants/MessageFormulaire";
import { STATUTS } from "../bijoux/libelles";

type Motif = Database["public"]["Tables"]["motifs"]["Row"];

export function FormulaireMotif({
  action,
  motif,
}: {
  action: (etat: EtatFormulaire, formData: FormData) => Promise<EtatFormulaire>;
  motif?: Motif;
}) {
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);
  const [couleur, setCouleur] = useState(motif?.couleur ?? "#c9a24a");
  const e = etat.erreurs ?? {};

  return (
    <form action={envoyer} className="grid gap-5 sm:grid-cols-2">
      <Champ libelle="Nom" name="nom" defaultValue={motif?.nom} erreur={e.nom} required maxLength={120} />
      <Champ
        libelle="Adresse de la page"
        name="slug"
        defaultValue={motif?.slug}
        erreur={e.slug}
        aide="Ex. crane-vert. Laissez vide pour la créer depuis le nom."
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        maxLength={80}
      />
      <ZoneTexte
        libelle="Accroche"
        name="accroche"
        rows={2}
        defaultValue={motif?.accroche ?? ""}
        erreur={e.accroche}
        maxLength={280}
        aide="Texte court de la fiche dans « Le fil » (280 caractères maximum)."
        className="sm:col-span-2"
      />
      <ZoneTexte
        libelle="Histoire"
        name="histoire"
        rows={8}
        defaultValue={motif?.histoire ?? ""}
        erreur={e.histoire}
        aide="Le récit complet du motif, affiché sur sa page."
        className="sm:col-span-2"
      />
      <Champ
        libelle="Matériaux"
        name="materiaux"
        defaultValue={motif?.materiaux ?? ""}
        erreur={e.materiaux}
        maxLength={300}
        aide="Ex. laiton doré à l'or fin, émail vert."
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="couleur" className="text-petit font-medium">
          Couleur dominante
        </label>
        <div className="flex items-center gap-3">
          <input
            id="couleur"
            name="couleur"
            type="color"
            value={couleur}
            onChange={(ev) => setCouleur(ev.target.value)}
            className="h-12 w-16 cursor-pointer rounded-ecrin border border-trait-fort bg-surface p-1"
          />
          <span className="font-mono text-petit text-encre-legere">{couleur}</span>
        </div>
        <p className="text-petit text-encre-legere">Teinte du voile de couleur quand ce motif passe dans « Le fil ».</p>
        {e.couleur && <p className="text-petit text-alerte">{e.couleur}</p>}
      </div>
      <Liste
        libelle="Publication"
        name="statut"
        defaultValue={motif?.statut ?? "brouillon"}
        options={STATUTS.filter((s) => s.valeur !== "bientot")}
        erreur={e.statut}
      />
      <div className="flex flex-col gap-4 border-t border-trait pt-6 sm:col-span-2">
        <MessageFormulaire etat={etat} />
        <Bouton type="submit" taille="grand" disabled={enCours} className="self-start">
          {enCours ? "Enregistrement…" : motif ? "Enregistrer" : "Créer le motif"}
        </Bouton>
      </div>
    </form>
  );
}
