import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { urlMedia } from "@/lib/medias";
import { BoutonConfirmer } from "../../_composants/BoutonConfirmer";
import { Bloc, EnTete } from "../../_composants/EnTete";
import { GestionMedias } from "../../_composants/GestionMedias";
import { modifierMotif, supprimerMotif } from "../actions";
import { FormulaireMotif } from "../FormulaireMotif";

export const metadata: Metadata = { title: "Motif" };

export default async function PageMotif({ params }: PageProps<"/admin/motifs/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const [{ data: motif }, { data: places }, { data: medias }] = await Promise.all([
    supabase.from("motifs").select("*").eq("id", id).maybeSingle(),
    supabase.from("bijou_motifs").select("position, bijoux(id, nom)").eq("motif_id", id),
    supabase.from("medias").select("*").eq("motif_id", id).order("ordre").order("cree_le"),
  ]);
  if (!motif) notFound();

  return (
    <>
      <EnTete
        titre={motif.nom}
        retour={{ href: "/admin/motifs", libelle: "Motifs" }}
        actions={
          <BoutonConfirmer
            action={supprimerMotif.bind(null, motif.id)}
            question={`Supprimer définitivement le motif « ${motif.nom} » et ses médias ?`}
          >
            Supprimer
          </BoutonConfirmer>
        }
      />

      {places && places.length > 0 && (
        <p className="text-corps text-encre-douce">
          Placé sur :{" "}
          {places.map((p, i) => (
            <span key={`${p.bijoux?.id}-${p.position}`}>
              {i > 0 && ", "}
              <Link href={`/admin/bijoux/${p.bijoux?.id}`} className="text-encre underline-offset-4 hover:underline">
                {p.bijoux?.nom}
              </Link>{" "}
              (position {p.position})
            </span>
          ))}
        </p>
      )}

      <Bloc titre="Fiche">
        <FormulaireMotif action={modifierMotif.bind(null, motif.id)} motif={motif} />
      </Bloc>

      <Bloc titre="Médias" description="Macros, rotations 360° et modèle 3D de ce motif. 50 Mo maximum par fichier.">
        <GestionMedias
          proprietaire={{ type: "motif", id: motif.id }}
          medias={(medias ?? []).map((m) => ({ ...m, url: urlMedia(m.chemin) }))}
        />
      </Bloc>
    </>
  );
}
