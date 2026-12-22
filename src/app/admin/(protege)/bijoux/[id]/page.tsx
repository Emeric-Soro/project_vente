import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Badge } from "@/components/ui/Badge";
import { Bouton } from "@/components/ui/Bouton";
import { Liste } from "@/components/ui/Champ";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { urlMedia } from "@/lib/medias";
import { BoutonConfirmer } from "../../_composants/BoutonConfirmer";
import { Bloc, EnTete } from "../../_composants/EnTete";
import { GestionMedias } from "../../_composants/GestionMedias";
import { ajouterMotif, definirCentral, deplacerMotif, modifierBijou, retirerMotif, supprimerBijou } from "../actions";
import { FormulaireBijou } from "../FormulaireBijou";

export const metadata: Metadata = { title: "Bijou" };

export default async function PageBijou({ params }: PageProps<"/admin/bijoux/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const [{ data: bijou }, { data: places }, { data: motifs }, { data: medias }] = await Promise.all([
    supabase.from("bijoux").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("bijou_motifs")
      .select("id, position, est_central, motifs(id, nom, statut)")
      .eq("bijou_id", id)
      .order("position"),
    supabase.from("motifs").select("id, nom").order("nom"),
    supabase.from("medias").select("*").eq("bijou_id", id).order("ordre").order("cree_le"),
  ]);
  if (!bijou) notFound();

  const liste = places ?? [];

  return (
    <>
      <EnTete
        titre={bijou.nom}
        retour={{ href: "/admin/bijoux", libelle: "Bijoux" }}
        actions={
          <BoutonConfirmer
            action={supprimerBijou.bind(null, bijou.id)}
            question={`Supprimer définitivement « ${bijou.nom} », ses motifs placés et ses médias ? Pour le retirer du site sans le perdre, choisissez plutôt « Archivé ».`}
          >
            Supprimer
          </BoutonConfirmer>
        }
      />

      <Bloc titre="Fiche">
        <FormulaireBijou action={modifierBijou.bind(null, bijou.id)} bijou={bijou} />
      </Bloc>

      <Bloc
        titre="Le fil : motifs dans l'ordre de la chaîne"
        description="C'est l'ordre du parcours « Le fil » sur le site. L'étoile marque la pièce centrale."
      >
        <ol className="flex flex-col divide-y divide-trait rounded-ecrin border border-trait">
          {liste.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="w-8 font-display text-titre-3 text-encre-douce tabular-nums">{p.position}</span>
              <span className="min-w-40 flex-1">
                {p.motifs ? (
                  <Link href={`/admin/motifs/${p.motifs.id}`} className="hover:text-or-texte">
                    {p.motifs.nom}
                  </Link>
                ) : (
                  "Motif supprimé"
                )}
                {p.motifs?.statut !== "publie" && (
                  <span className="ml-2 align-middle">
                    <Badge>Non publié</Badge>
                  </span>
                )}
              </span>
              <div className="flex items-center gap-1">
                <form action={definirCentral.bind(null, bijou.id, p.id, !p.est_central)}>
                  <Bouton
                    type="submit"
                    variante="discret"
                    title={p.est_central ? "Retirer la pièce centrale" : "Faire de ce motif la pièce centrale"}
                    aria-pressed={p.est_central}
                    className={p.est_central ? "text-or-texte" : "text-encre-douce"}
                  >
                    {p.est_central ? "★ Centrale" : "☆"}
                  </Bouton>
                </form>
                <form action={deplacerMotif.bind(null, bijou.id, p.id, -1)}>
                  <Bouton type="submit" variante="discret" disabled={i === 0} title="Monter" aria-label={`Monter ${p.motifs?.nom ?? ""}`}>
                    ↑
                  </Bouton>
                </form>
                <form action={deplacerMotif.bind(null, bijou.id, p.id, 1)}>
                  <Bouton
                    type="submit"
                    variante="discret"
                    disabled={i === liste.length - 1}
                    title="Descendre"
                    aria-label={`Descendre ${p.motifs?.nom ?? ""}`}
                  >
                    ↓
                  </Bouton>
                </form>
                <BoutonConfirmer
                  action={retirerMotif.bind(null, bijou.id, p.id)}
                  question={`Retirer « ${p.motifs?.nom ?? "ce motif"} » de la chaîne ?`}
                  variante="discret"
                  titre="Retirer de la chaîne"
                >
                  ✕
                </BoutonConfirmer>
              </div>
            </li>
          ))}
          {liste.length === 0 && <li className="px-4 py-6 text-encre-douce">Aucun motif sur la chaîne.</li>}
        </ol>

        <form action={ajouterMotif.bind(null, bijou.id)} className="flex flex-wrap items-end gap-3">
          <Liste
            libelle="Ajouter un motif en fin de chaîne"
            name="motif"
            options={(motifs ?? []).map((m) => ({ valeur: m.id, libelle: m.nom }))}
            className="min-w-60 flex-1"
          />
          <Bouton type="submit" variante="secondaire">
            Ajouter
          </Bouton>
        </form>
      </Bloc>

      <Bloc titre="Médias" description="Photos, rotations 360°, macros, vidéos et modèles 3D du bijou. 50 Mo maximum par fichier.">
        <GestionMedias
          proprietaire={{ type: "bijou", id: bijou.id }}
          medias={(medias ?? []).map((m) => ({ ...m, url: urlMedia(m.chemin) }))}
        />
      </Bloc>
    </>
  );
}
