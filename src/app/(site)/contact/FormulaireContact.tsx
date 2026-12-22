"use client";

import { useActionState } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ, Liste, ZoneTexte } from "@/components/ui/Champ";
import { envoyerMessage, type EtatContact } from "./actions";

const SUJETS = [
  { valeur: "", libelle: "Choisir…" },
  { valeur: "bijou", libelle: "Une question sur un bijou" },
  { valeur: "precommande", libelle: "Une précommande" },
  { valeur: "collaboration", libelle: "Presse ou collaboration" },
  { valeur: "autre", libelle: "Autre chose" },
];

type Props = {
  bijoux: { slug: string; nom: string }[];
  /** Bijou choisi d'avance (lien « Poser une question » d'une page produit). */
  bijouChoisi?: string;
};

export function FormulaireContact({ bijoux, bijouChoisi }: Props) {
  const [etat, action, enCours] = useActionState<EtatContact, FormData>(envoyerMessage, {});

  if (etat.envoye) {
    return (
      <div role="status" className="flex flex-col gap-4 rounded-[1.5rem] border-2 border-succes p-6 sm:p-8">
        <p className="font-display text-titre-2">Message envoyé</p>
        <p className="text-encre-douce">{etat.message}</p>
      </div>
    );
  }

  const v = etat.valeurs ?? {};
  const e = etat.erreurs ?? {};
  const bijouParDefaut = v.bijou ?? (bijouChoisi && bijoux.some((b) => b.slug === bijouChoisi) ? bijouChoisi : "");

  return (
    // La clé remonte le formulaire après chaque réponse, pour reprendre les valeurs renvoyées.
    <form key={JSON.stringify(etat)} action={action} noValidate className="numeroter flex flex-col gap-7">
      {etat.message && (
        <p role="alert" className="rounded-[1rem] border border-alerte/50 px-4 py-3 text-petit text-alerte">
          {etat.message}
        </p>
      )}

      <Champ libelle="Votre nom" name="nom" autoComplete="name" required maxLength={120} defaultValue={v.nom} erreur={e.nom} />

      <div className="grid gap-7 sm:grid-cols-2">
        <Champ
          libelle="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          defaultValue={v.email}
          erreur={e.email}
          aide="L’e-mail ou le téléphone suffit."
        />
        <Champ
          libelle="Téléphone ou WhatsApp"
          name="telephone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={25}
          defaultValue={v.telephone}
          erreur={e.telephone}
        />
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        <Liste
          libelle="Sujet"
          name="sujet"
          required
          options={SUJETS}
          defaultValue={v.sujet ?? (bijouParDefaut ? "bijou" : "")}
          erreur={e.sujet}
        />
        <Liste
          libelle="Bijou concerné"
          name="bijou"
          options={[{ valeur: "", libelle: "Aucun en particulier" }, ...bijoux.map((b) => ({ valeur: b.slug, libelle: b.nom }))]}
          defaultValue={bijouParDefaut}
        />
      </div>

      <ZoneTexte libelle="Votre message" name="message" required maxLength={4000} rows={6} defaultValue={v.message} erreur={e.message} />

      {/* Piège à robots : invisible et ignoré par les humains et les lecteurs d'écran. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site web
          <input type="text" name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-petit text-encre-legere">Vos coordonnées servent seulement à vous répondre.</p>
        <Bouton type="submit" taille="grand" disabled={enCours}>
          {enCours ? "Envoi…" : "Envoyer"}
        </Bouton>
      </div>
    </form>
  );
}
