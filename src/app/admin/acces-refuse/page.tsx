import type { Metadata } from "next";
import { CadreAuth } from "../_composants/CadreAuth";
import { BoutonDeconnexion } from "../_composants/BoutonDeconnexion";

export const metadata: Metadata = { title: "Accès refusé" };

export default function PageAccesRefuse() {
  return (
    <CadreAuth
      titre="Accès refusé"
      intro="Ce compte ne fait pas partie de l'équipe du back-office. Demandez au propriétaire de vous inviter."
    >
      <BoutonDeconnexion />
    </CadreAuth>
  );
}
