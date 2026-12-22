import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { urlMedia, type TypeMedia } from "@/lib/medias";
import type { Database } from "@/types/database";

export type Bijou = Database["public"]["Tables"]["bijoux"]["Row"];
export type Motif = Database["public"]["Tables"]["motifs"]["Row"];
export type TypeBijou = Database["public"]["Enums"]["type_bijou"];

/** Média publié, avec son adresse publique. */
export type MediaPublic = {
  url: string;
  type: TypeMedia;
  texteAlt: string;
  largeur: number | null;
  hauteur: number | null;
};

/** Un motif placé sur un bijou, dans l'ordre de la chaîne. */
export type MotifPlace = {
  position: number;
  estCentral: boolean;
  motif: Motif;
};

/** Bijou pour une carte : la première photo sert de visuel. */
export type BijouCarte = Bijou & { visuel: MediaPublic | null };

/** Bijou complet : ses motifs dans l'ordre de la chaîne et tous ses médias. */
export type BijouDetaille = Bijou & { motifs: MotifPlace[]; medias: MediaPublic[] };

const CHAMPS_MEDIA = "chemin, type, texte_alt, largeur, hauteur, ordre";

type LigneMedia = {
  chemin: string;
  type: TypeMedia;
  texte_alt: string;
  largeur: number | null;
  hauteur: number | null;
};

function versMedia(m: LigneMedia): MediaPublic {
  return { url: urlMedia(m.chemin), type: m.type, texteAlt: m.texte_alt, largeur: m.largeur, hauteur: m.hauteur };
}

/**
 * Bijoux visibles (publiés ou « Bientôt »), dans l'ordre d'affichage, avec leur première photo.
 * Les règles de la base (RLS) cachent déjà les brouillons et les archives aux visiteurs.
 */
export async function listerBijoux(): Promise<BijouCarte[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bijoux")
    .select(`*, medias(${CHAMPS_MEDIA})`)
    .in("statut", ["publie", "bientot"])
    .eq("medias.type", "photo")
    .order("ordre", { ascending: true })
    .order("ordre", { referencedTable: "medias", ascending: true });

  if (error) throw new Error(`Lecture des bijoux impossible : ${error.message}`);
  return data.map(({ medias, ...bijou }) => ({ ...bijou, visuel: medias[0] ? versMedia(medias[0]) : null }));
}

/** Bijoux visibles avec leurs motifs et leurs médias (page parure). */
export async function listerBijouxDetailles(): Promise<BijouDetaille[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bijoux")
    .select(`*, bijou_motifs(position, est_central, motifs(*)), medias(${CHAMPS_MEDIA})`)
    .in("statut", ["publie", "bientot"])
    .order("ordre", { ascending: true })
    .order("position", { referencedTable: "bijou_motifs", ascending: true })
    .order("ordre", { referencedTable: "medias", ascending: true });

  if (error) throw new Error(`Lecture des bijoux impossible : ${error.message}`);
  return data.map(detailler);
}

/**
 * Un bijou, ses motifs dans l'ordre de la chaîne et ses médias, ou null s'il n'est pas visible.
 * Mis en cache le temps d'une requête (la page et ses métadonnées le lisent toutes les deux).
 */
export const lireBijou = cache(async (slug: string): Promise<BijouDetaille | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bijoux")
    .select(`*, bijou_motifs(position, est_central, motifs(*)), medias(${CHAMPS_MEDIA})`)
    .eq("slug", slug)
    .in("statut", ["publie", "bientot"])
    .order("position", { referencedTable: "bijou_motifs", ascending: true })
    .order("ordre", { referencedTable: "medias", ascending: true })
    .maybeSingle();

  if (error) throw new Error(`Lecture du bijou « ${slug} » impossible : ${error.message}`);
  return data ? detailler(data) : null;
});

/** Motifs publiés, par ordre alphabétique. */
export async function listerMotifs(): Promise<Motif[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("motifs").select("*").eq("statut", "publie").order("nom");
  if (error) throw new Error(`Lecture des motifs impossible : ${error.message}`);
  return data;
}

type LigneDetaillee = Bijou & {
  bijou_motifs: { position: number; est_central: boolean; motifs: Motif | null }[];
  medias: LigneMedia[];
};

function detailler({ bijou_motifs, medias, ...bijou }: LigneDetaillee): BijouDetaille {
  return {
    ...bijou,
    motifs: bijou_motifs.flatMap((bm) =>
      bm.motifs ? [{ position: bm.position, estCentral: bm.est_central, motif: bm.motifs }] : [],
    ),
    medias: medias.map(versMedia),
  };
}
