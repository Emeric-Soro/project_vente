import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { exigerConnexion } from "@/lib/admin/session";
import { CadreAuth } from "../_composants/CadreAuth";
import { FormulaireMotDePasse } from "./FormulaireMotDePasse";

export const metadata: Metadata = { title: "Mot de passe" };

export default async function PageMotDePasse() {
  const session = await exigerConnexion();
  // Un compte protégé par la double authentification doit la passer avant de changer de mot de passe.
  if (session.doubleAuthActivee && !session.doubleAuthFaite) {
    redirect("/admin/securite/verifier?suite=/admin/mot-de-passe");
  }

  return (
    <CadreAuth
      titre="Choisir un mot de passe"
      intro="Au moins 12 caractères, avec des minuscules, des majuscules et des chiffres."
    >
      <FormulaireMotDePasse suite={session.doubleAuthActivee ? "/admin" : "/admin/securite/activer"} />
    </CadreAuth>
  );
}
