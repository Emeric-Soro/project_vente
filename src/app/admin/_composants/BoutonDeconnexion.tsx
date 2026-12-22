import { Bouton } from "@/components/ui/Bouton";
import { seDeconnecter } from "../actions";

export function BoutonDeconnexion({ className }: { className?: string }) {
  return (
    <form action={seDeconnecter} className={className}>
      <Bouton type="submit" variante="discret">
        Se déconnecter
      </Bouton>
    </form>
  );
}
