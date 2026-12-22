import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { Bouton } from "@/components/ui/Bouton";
import { exigerRole, LIBELLES_ROLE } from "@/lib/admin/session";
import { BoutonConfirmer } from "../_composants/BoutonConfirmer";
import { Bloc, EnTete } from "../_composants/EnTete";
import { changerRole, reinitialiserDoubleAuth, retirerMembre } from "./actions";
import { FormulaireInvitation } from "./FormulaireInvitation";
import { OPTIONS_ROLE } from "./roles";

export const metadata: Metadata = { title: "Équipe" };

export default async function PageEquipe() {
  const { supabase, user } = await exigerRole(["proprietaire"]);
  const { data: membres, error } = await supabase.from("equipe").select("*").order("cree_le");
  if (error) throw new Error("Lecture de l'équipe impossible.");

  return (
    <>
      <EnTete titre="Équipe" />

      <Bloc titre="Membres" description="Chaque membre se connecte avec son e-mail, son mot de passe et un code de son téléphone.">
        <ul className="flex flex-col divide-y divide-trait rounded-ecrin border border-trait">
          {membres.map((m) => {
            const moi = m.user_id === user.id;
            return (
              <li key={m.user_id} className="flex flex-wrap items-center gap-4 px-4 py-4">
                <span className="min-w-52 flex-1">
                  <span className="block font-medium">
                    {m.nom ?? m.email} {moi && <Badge ton="or">Vous</Badge>}
                  </span>
                  <span className="text-petit text-encre-legere">{m.email}</span>
                </span>
                {moi ? (
                  <span className="text-petit">{LIBELLES_ROLE[m.role]}</span>
                ) : (
                  <>
                    <form action={changerRole.bind(null, m.user_id)} className="flex items-center gap-2">
                      <label htmlFor={`role-${m.user_id}`} className="sr-only">
                        Rôle de {m.email}
                      </label>
                      <select
                        id={`role-${m.user_id}`}
                        name="role"
                        defaultValue={m.role}
                        className="min-h-11 rounded-ecrin border border-trait-fort bg-surface px-3 text-petit"
                      >
                        {OPTIONS_ROLE.map((o) => (
                          <option key={o.valeur} value={o.valeur}>
                            {LIBELLES_ROLE[o.valeur]}
                          </option>
                        ))}
                      </select>
                      <Bouton type="submit" variante="secondaire">
                        Changer
                      </Bouton>
                    </form>
                    <BoutonConfirmer
                      action={reinitialiserDoubleAuth.bind(null, m.user_id)}
                      question={`Réinitialiser la double authentification de ${m.email} ? À sa prochaine connexion, cette personne devra la réactiver avec son nouveau téléphone.`}
                      variante="discret"
                    >
                      Téléphone perdu
                    </BoutonConfirmer>
                    <BoutonConfirmer
                      action={retirerMembre.bind(null, m.user_id)}
                      question={`Retirer ${m.email} de l'équipe et supprimer son compte ?`}
                      variante="discret"
                    >
                      Retirer
                    </BoutonConfirmer>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </Bloc>

      <Bloc
        titre="Inviter quelqu'un"
        description="La personne reçoit un e-mail pour choisir son mot de passe, puis active la double authentification."
      >
        <FormulaireInvitation />
      </Bloc>
    </>
  );
}
