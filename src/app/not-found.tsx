import { HabillageSite } from "@/components/site/HabillageSite";
import Introuvable from "./(site)/not-found";

/** Adresse inconnue : même habillage que les pages publiques. */
export default function PageIntrouvable() {
  return (
    <HabillageSite>
      <Introuvable />
    </HabillageSite>
  );
}
