"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ } from "@/components/ui/Champ";
import { createClient } from "@/lib/supabase/client";
import { Message } from "../_composants/CadreAuth";

/**
 * La connexion se fait depuis le navigateur : Supabase limite ainsi les tentatives
 * par adresse IP du visiteur (et non celle du serveur, commune à tous).
 */
export function FormulaireConnexion() {
  const router = useRouter();
  const [mode, setMode] = useState<"connexion" | "oubli">("connexion");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function seConnecter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    setEnCours(true);
    setErreur(null);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(donnees.get("email") ?? "").trim(),
      password: String(donnees.get("motDePasse") ?? ""),
    });
    if (error) {
      setEnCours(false);
      setErreur(
        error.status === 429
          ? "Trop de tentatives. Patientez quelques minutes."
          : "E-mail ou mot de passe incorrect.",
      );
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  async function demanderLien(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    setEnCours(true);
    setErreur(null);
    await createClient().auth.resetPasswordForEmail(String(donnees.get("email") ?? "").trim());
    setEnCours(false);
    // Même message dans tous les cas : on ne révèle pas si le compte existe.
    setInfo("Si un compte existe pour cette adresse, un e-mail vient de partir avec un lien.");
  }

  if (mode === "oubli") {
    return (
      <form onSubmit={demanderLien} className="flex flex-col gap-5">
        <Champ libelle="E-mail" name="email" type="email" autoComplete="email" required />
        {info && <Message ton="ok">{info}</Message>}
        <Bouton type="submit" taille="grand" disabled={enCours}>
          Recevoir un lien
        </Bouton>
        <Bouton variante="discret" onClick={() => setMode("connexion")} className="self-center">
          Retour à la connexion
        </Bouton>
      </form>
    );
  }

  return (
    <form onSubmit={seConnecter} className="flex flex-col gap-5">
      <Champ libelle="E-mail" name="email" type="email" autoComplete="email" required />
      <Champ
        libelle="Mot de passe"
        name="motDePasse"
        type="password"
        autoComplete="current-password"
        required
      />
      {erreur && <Message ton="erreur">{erreur}</Message>}
      <Bouton type="submit" taille="grand" disabled={enCours}>
        {enCours ? "Connexion…" : "Se connecter"}
      </Bouton>
      <Bouton variante="discret" onClick={() => setMode("oubli")} className="self-center">
        Mot de passe oublié
      </Bouton>
    </form>
  );
}
