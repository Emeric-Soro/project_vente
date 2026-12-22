import type { Metadata } from "next";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { Bloc, EnTete } from "../../_composants/EnTete";
import { creerMotif } from "../actions";
import { FormulaireMotif } from "../FormulaireMotif";

export const metadata: Metadata = { title: "Nouveau motif" };

export default async function PageNouveauMotif() {
  await exigerRole(ROLES_CATALOGUE);
  return (
    <>
      <EnTete titre="Nouveau motif" retour={{ href: "/admin/motifs", libelle: "Motifs" }} />
      <Bloc titre="Fiche" description="Les médias s'ajoutent une fois le motif créé.">
        <FormulaireMotif action={creerMotif} />
      </Bloc>
    </>
  );
}
