import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { exigerConnexion, suiteSure } from "@/lib/admin/session";
import { CadreAuth } from "../../_composants/CadreAuth";
import { BoutonDeconnexion } from "../../_composants/BoutonDeconnexion";
import { VerificationDoubleAuth } from "./VerificationDoubleAuth";

export const metadata: Metadata = { title: "Code de sécurité" };

export default async function PageVerifier({ searchParams }: PageProps<"/admin/securite/verifier">) {
  const session = await exigerConnexion();
  const suite = suiteSure((await searchParams).suite);
  if (session.doubleAuthFaite) redirect(suite);
  if (!session.doubleAuthActivee) redirect("/admin/securite/activer");

  return (
    <CadreAuth titre="Code de sécurité" intro="Saisissez le code à 6 chiffres de votre application d'authentification.">
      <VerificationDoubleAuth suite={suite} />
      <div className="flex flex-col gap-2 border-t border-trait pt-5 text-petit text-encre-legere">
        <p>Téléphone perdu ? Demandez au propriétaire du compte de réinitialiser votre double authentification.</p>
        <BoutonDeconnexion />
      </div>
    </CadreAuth>
  );
}
