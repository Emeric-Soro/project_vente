"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ, Liste } from "@/components/ui/Champ";
import { FORMATS, FORMATS_PAR_TYPE, LIBELLES_TYPE_MEDIA, SEAU_MEDIAS, TAILLE_MAX_MEDIA, type TypeMedia } from "@/lib/medias";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import { BoutonConfirmer } from "./BoutonConfirmer";
import { annulerEnvoi, enregistrerMedia, modifierTexteAlt, supprimerMedia } from "./actionsMedias";

type Media = Database["public"]["Tables"]["medias"]["Row"] & { url: string };

const EXTENSIONS: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  glb: "model/gltf-binary",
};

/** Type MIME du fichier (Windows n'en donne pas pour les .glb : on se fie alors à l'extension). */
function typeMime(fichier: File) {
  if (fichier.type && FORMATS[fichier.type]) return fichier.type;
  const ext = fichier.name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSIONS[ext] ?? fichier.type;
}

async function dimensions(fichier: File, mime: string) {
  if (!mime.startsWith("image/")) return { largeur: null, hauteur: null };
  try {
    const image = await createImageBitmap(fichier);
    const d = { largeur: image.width, hauteur: image.height };
    image.close();
    return d;
  } catch {
    return { largeur: null, hauteur: null };
  }
}

export function GestionMedias({
  proprietaire,
  medias,
}: {
  proprietaire: { type: "bijou" | "motif"; id: string };
  medias: Media[];
}) {
  const router = useRouter();
  const formulaire = useRef<HTMLFormElement>(null);
  const [typeMedia, setTypeMedia] = useState<TypeMedia>("photo");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const fichier = donnees.get("fichier");
    if (!(fichier instanceof File) || fichier.size === 0) {
      setErreur("Choisissez un fichier.");
      return;
    }
    const mime = typeMime(fichier);
    if (!FORMATS_PAR_TYPE[typeMedia].includes(mime)) {
      setErreur(`Format non accepté pour « ${LIBELLES_TYPE_MEDIA[typeMedia]} ».`);
      return;
    }
    if (fichier.size > TAILLE_MAX_MEDIA) {
      setErreur("Fichier trop lourd : 50 Mo maximum. Compressez-le avant de l'envoyer.");
      return;
    }

    setEnCours(true);
    setErreur(null);
    const dossier = proprietaire.type === "bijou" ? "bijoux" : "motifs";
    const chemin = `${dossier}/${proprietaire.id}/${crypto.randomUUID()}.${FORMATS[mime]}`;

    const { error } = await createClient()
      .storage.from(SEAU_MEDIAS)
      .upload(chemin, fichier, { contentType: mime, cacheControl: "31536000", upsert: false });
    if (error) {
      setEnCours(false);
      setErreur("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
      return;
    }

    const resultat = await enregistrerMedia({
      proprietaire,
      type: typeMedia,
      chemin,
      texteAlt: String(donnees.get("texteAlt") ?? "").trim(),
      ...(await dimensions(fichier, mime)),
    });
    setEnCours(false);
    if (resultat.erreur) {
      await annulerEnvoi(chemin);
      setErreur(resultat.erreur);
      return;
    }
    formulaire.current?.reset();
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {medias.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {medias.map((m) => (
            <li key={m.id} className="flex flex-col gap-3 rounded-ecrin border border-trait p-3">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-surface-2">
                {m.type === "video" ? (
                  <video src={m.url} className="size-full object-cover" muted controls preload="metadata" />
                ) : m.type === "modele_3d" ? (
                  <span className="font-display text-titre-3 text-encre-douce">3D</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.texte_alt} className="size-full object-cover" loading="lazy" />
                )}
              </div>
              <p className="text-petit text-encre-legere">{LIBELLES_TYPE_MEDIA[m.type]}</p>
              <form action={modifierTexteAlt.bind(null, m.id)} className="flex items-end gap-2">
                <Champ
                  libelle="Description (accessibilité)"
                  name="texteAlt"
                  defaultValue={m.texte_alt}
                  maxLength={300}
                  className="flex-1"
                />
                <Bouton type="submit" variante="secondaire">
                  OK
                </Bouton>
              </form>
              <BoutonConfirmer action={supprimerMedia.bind(null, m.id)} question="Supprimer ce fichier ?" variante="discret">
                Supprimer
              </BoutonConfirmer>
            </li>
          ))}
        </ul>
      )}

      <form ref={formulaire} onSubmit={envoyer} className="grid gap-4 rounded-ecrin border border-dashed border-trait-fort p-4 sm:grid-cols-2">
        <Liste
          libelle="Type de média"
          name="type"
          value={typeMedia}
          onChange={(e) => setTypeMedia(e.target.value as TypeMedia)}
          options={(Object.keys(LIBELLES_TYPE_MEDIA) as TypeMedia[]).map((t) => ({
            valeur: t,
            libelle: LIBELLES_TYPE_MEDIA[t],
          }))}
        />
        <Champ
          libelle="Fichier"
          name="fichier"
          type="file"
          accept={typeMedia === "modele_3d" ? ".glb,model/gltf-binary" : FORMATS_PAR_TYPE[typeMedia].join(",")}
          className="[&_input]:py-2.5"
          required
        />
        <Champ
          libelle="Description (accessibilité)"
          name="texteAlt"
          maxLength={300}
          aide="Ce que montre l'image, pour les personnes malvoyantes."
          className="sm:col-span-2"
        />
        {erreur && (
          <p role="alert" className="text-petit text-alerte sm:col-span-2">
            {erreur}
          </p>
        )}
        <Bouton type="submit" variante="secondaire" disabled={enCours} className="self-start">
          {enCours ? "Envoi…" : "Envoyer"}
        </Bouton>
      </form>
    </div>
  );
}
