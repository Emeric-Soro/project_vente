import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { exigerConnexion } from "@/lib/admin/session";
import { CadreAuth } from "../../_composants/CadreAuth";
import { ActivationDoubleAuth } from "./ActivationDoubleAuth";

export const metadata: Metadata = { title: "Double authentification" };

export default async function PageActiver() {
  const session = await exigerConnexion();
  if (session.doubleAuthFaite) redirect("/admin");
  if (session.doubleAuthActivee) redirect("/admin/securite/verifier");

  return (
    <CadreAuth
      titre="Sécuriser votre compte"
      intro="Activez la double authentification : elle est obligatoire pour accéder au back-office. Il vous faut une application d'authentification sur votre téléphone : Google Authenticator, Microsoft Authenticator ou Authy."
    >
      <ActivationDoubleAuth />
    </CadreAuth>
  );
}
