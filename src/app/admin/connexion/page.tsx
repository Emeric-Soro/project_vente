import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { lireSession } from "@/lib/admin/session";
import { CadreAuth, Message } from "../_composants/CadreAuth";
import { FormulaireConnexion } from "./FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default async function PageConnexion({ searchParams }: PageProps<"/admin/connexion">) {
  const session = await lireSession();
  if (session) redirect("/admin");

  const { erreur } = await searchParams;

  return (
    <CadreAuth titre="Connexion" intro="Réservé à l'équipe Parure SOCKA.">
      {erreur === "lien" && (
        <Message ton="erreur">Ce lien n&apos;est plus valable. Demandez-en un nouveau.</Message>
      )}
      <FormulaireConnexion />
    </CadreAuth>
  );
}
