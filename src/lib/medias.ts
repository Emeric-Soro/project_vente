import type { Database } from "@/types/database";

export type TypeMedia = Database["public"]["Enums"]["type_media"];

/** Seau de stockage Supabase des médias. */
export const SEAU_MEDIAS = "medias";

/** Taille maximale d'un fichier envoyé (50 Mo, comme la limite du seau). */
export const TAILLE_MAX_MEDIA = 50 * 1024 * 1024;

/** Formats acceptés : type MIME → extension. */
export const FORMATS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "model/gltf-binary": "glb",
};

/** Formats proposés pour chaque type de média. */
export const FORMATS_PAR_TYPE: Record<TypeMedia, string[]> = {
  photo: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  photo_360: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  macro: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  video: ["video/mp4", "video/webm"],
  modele_3d: ["model/gltf-binary"],
};

export const LIBELLES_TYPE_MEDIA: Record<TypeMedia, string> = {
  photo: "Photo",
  photo_360: "Photo 360°",
  macro: "Macro",
  video: "Vidéo",
  modele_3d: "Modèle 3D (.glb)",
};

/** Adresse publique d'un fichier du seau. */
export function urlMedia(chemin: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${SEAU_MEDIAS}/${chemin}`;
}

/** Chemin valide : bijoux/<uuid>/<uuid>.<ext> ou motifs/<uuid>/<uuid>.<ext>. */
export const MOTIF_CHEMIN =
  /^(bijoux|motifs)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif|mp4|webm|glb)$/;
