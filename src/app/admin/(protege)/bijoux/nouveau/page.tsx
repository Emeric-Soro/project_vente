import type { Metadata } from "next";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { Bloc, EnTete } from "../../_composants/EnTete";
import { creerBijou } from "../actions";
import { FormulaireBijou } from "../FormulaireBijou";

export const metadata: Metadata = { title: "Nouveau bijou" };

export default async function PageNouveauBijou() {
  await exigerRole(ROLES_CATALOGUE);
  return (
    <>
      <EnTete titre="Nouveau bijou" retour={{ href: "/admin/bijoux", libelle: "Bijoux" }} />
      <Bloc titre="Fiche" description="Les motifs et les médias s'ajoutent une fois le bijou créé.">
        <FormulaireBijou action={creerBijou} />
      </Bloc>
    </>
  );
}
