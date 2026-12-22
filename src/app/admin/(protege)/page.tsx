import type { Metadata } from "next";
import Link from "next/link";
import { ROLES_CATALOGUE, exigerEquipe } from "@/lib/admin/session";
import { LIBELLES_TYPE_MEDIA, type TypeMedia } from "@/lib/medias";
import { EnTete } from "./_composants/EnTete";
import { BarresHorizontales } from "./_composants/graphes/BarresHorizontales";
import { CarteGraphe, GrapheVide, TableauDonnees } from "./_composants/graphes/CarteGraphe";
import { InfoBulles } from "./_composants/graphes/InfoBulles";
import { ListeJauges } from "./_composants/graphes/ListeJauges";
import { VentesAVenir } from "./_composants/graphes/VentesAVenir";

export const metadata: Metadata = { title: "Tableau de bord" };

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const STATUTS_ORDRE = [
  { valeur: "brouillon", libelle: "Brouillon" },
  { valeur: "bientot", libelle: "Bientôt" },
  { valeur: "publie", libelle: "En vente" },
  { valeur: "archive", libelle: "Archivé" },
] as const;

const TYPES_MEDIA = Object.keys(LIBELLES_TYPE_MEDIA) as TypeMedia[];

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

/** Chiffre clé : libellé, valeur, précision. */
function Chiffre({ href, valeur, libelle, precision }: { href?: string; valeur: string; libelle: string; precision: string }) {
  const contenu = (
    <>
      <span className="text-petit text-encre-douce">{libelle}</span>
      <span className="text-[2rem] leading-none font-semibold text-encre sm:text-[2.5rem]">{valeur}</span>
      <span className="text-[0.75rem] text-encre-legere">{precision}</span>
    </>
  );
  const classes = "flex flex-col gap-2 rounded-[1.25rem] border border-trait bg-surface p-4 transition-colors duration-(--duree-micro) sm:p-5";
  return href ? (
    <Link href={href} className={`${classes} hover:border-or`}>
      {contenu}
    </Link>
  ) : (
    <div className={classes}>{contenu}</div>
  );
}

export default async function TableauDeBord() {
  const { supabase, membre } = await exigerEquipe();
  const catalogue = ROLES_CATALOGUE.includes(membre.role);

  const [reqBijoux, reqMotifs, reqMedias] = await Promise.all([
    supabase
      .from("bijoux")
      .select("id, nom, statut, disponibilite, prix_xof, plafond_precommandes, expedition_prevue")
      .order("ordre"),
    supabase.from("motifs").select("id, histoire"),
    supabase.from("medias").select("type, bijou_id, motif_id"),
  ]);
  const bijoux = reqBijoux.data ?? [];
  const motifs = reqMotifs.data ?? [];
  const medias = reqMedias.data ?? [];

  // Chiffres clés
  const enVente = bijoux.filter((b) => b.statut === "publie").length;
  const histoires = motifs.filter((m) => m.histoire?.trim()).length;

  // Médias par bijou, détaillés par type
  const mediasParBijou = bijoux.map((b) => {
    const siens = medias.filter((m) => m.bijou_id === b.id);
    const parType = TYPES_MEDIA.map((t) => siens.filter((m) => m.type === t).length);
    const detail = TYPES_MEDIA.map((t, i) => (parType[i] ? `${parType[i]} ${LIBELLES_TYPE_MEDIA[t].toLowerCase()}` : null))
      .filter(Boolean)
      .join(", ");
    return { nom: b.nom, valeur: siens.length, detail: detail || undefined, parType };
  });
  const totalMediasBijoux = mediasParBijou.reduce((n, b) => n + b.valeur, 0);

  // Contenu prêt
  const motifsAvecMedia = new Set(medias.map((m) => m.motif_id).filter(Boolean)).size;
  const bijouxAvecPhoto = new Set(medias.filter((m) => m.type === "photo").map((m) => m.bijou_id).filter(Boolean)).size;
  const bijouxAvecPrix = bijoux.filter((b) => b.prix_xof != null).length;

  // Statuts
  const parStatut = STATUTS_ORDRE.map((s) => {
    const noms = bijoux.filter((b) => b.statut === s.valeur).map((b) => b.nom);
    return { nom: s.libelle, valeur: noms.length, detail: noms.join(", ") || undefined };
  });

  // Précommandes
  const enPrecommande = bijoux.filter((b) => b.disponibilite === "precommande");

  return (
    <>
      <EnTete titre={`Bonjour${membre.nom ? `, ${membre.nom}` : ""}`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Chiffre
          href={catalogue ? "/admin/bijoux" : undefined}
          libelle="En vente sur le site"
          valeur={String(enVente)}
          precision={`sur ${pluriel(bijoux.length, "bijou", "bijoux")}`}
        />
        <Chiffre
          href={catalogue ? "/admin/motifs" : undefined}
          libelle="Motifs"
          valeur={String(motifs.length)}
          precision={`dont ${histoires} avec leur histoire`}
        />
        <Chiffre libelle="Médias" valeur={String(medias.length)} precision="photos, vidéos et modèles 3D" />
        <Chiffre libelle="Commandes" valeur="—" precision="Arrivent avec le paiement en ligne" />
      </div>

      <InfoBulles>
        <div className="grid gap-4 lg:grid-cols-2">
          <CarteGraphe
            className="lg:col-span-2"
            titre="Ventes des 30 derniers jours"
            sousTitre="Montant encaissé par jour, en francs CFA"
          >
            <VentesAVenir message="Pas encore de ventes : ce graphique se remplira dès l’ouverture du paiement en ligne." />
          </CarteGraphe>

          <CarteGraphe titre="Précommandes" sousTitre="Places réservées par bijou, face au plafond fixé dans sa fiche">
            {enPrecommande.length === 0 ? (
              <GrapheVide>Aucun bijou n’est en précommande.</GrapheVide>
            ) : (
              <>
                <ListeJauges
                  jauges={enPrecommande.map((b) => ({
                    nom: b.nom,
                    valeur: 0,
                    total: b.plafond_precommandes ?? 0,
                    texte: b.plafond_precommandes ? undefined : "0",
                    aide: [
                      b.plafond_precommandes ? `Plafond ${b.plafond_precommandes} places` : "Pas de plafond",
                      b.expedition_prevue ? `expédition le ${formatDate.format(new Date(b.expedition_prevue))}` : "date d’expédition à fixer",
                    ].join(" · "),
                  }))}
                />
                <p className="text-[0.75rem] text-encre-legere">
                  Ventes pas encore ouvertes : les réservations s’afficheront ici dès l’ouverture du paiement en ligne.
                </p>
              </>
            )}
          </CarteGraphe>

          <CarteGraphe titre="Contenu prêt" sousTitre="Ce qui est déjà rempli dans le catalogue">
            <ListeJauges
              jauges={[
                { nom: "Histoires des motifs", valeur: histoires, total: motifs.length, aide: "Le texte de chaque breloque dans « Le fil »" },
                { nom: "Motifs avec un média", valeur: motifsAvecMedia, total: motifs.length },
                { nom: "Bijoux avec une photo", valeur: bijouxAvecPhoto, total: bijoux.length },
                { nom: "Bijoux avec un prix", valeur: bijouxAvecPrix, total: bijoux.length },
              ]}
            />
          </CarteGraphe>

          <CarteGraphe
            titre="Médias par bijou"
            sousTitre="Photos, 360°, macros, vidéos et modèles 3D envoyés"
            tableau={
              totalMediasBijoux > 0 ? (
                <TableauDonnees
                  colonnes={["Bijou", ...TYPES_MEDIA.map((t) => LIBELLES_TYPE_MEDIA[t]), "Total"]}
                  lignes={mediasParBijou.map((b) => [b.nom, ...b.parType, b.valeur])}
                />
              ) : undefined
            }
          >
            {totalMediasBijoux === 0 ? (
              <GrapheVide>
                Aucun média envoyé pour l’instant. Ajoutez des photos depuis la fiche de chaque bijou.
              </GrapheVide>
            ) : (
              <BarresHorizontales barres={mediasParBijou} unite={(n) => pluriel(n, "média", "médias")} />
            )}
          </CarteGraphe>

          <CarteGraphe titre="Bijoux par statut" sousTitre="Où en est chaque bijou, du brouillon à la vente">
            <BarresHorizontales barres={parStatut} unite={(n) => pluriel(n, "bijou", "bijoux")} />
          </CarteGraphe>
        </div>
      </InfoBulles>
    </>
  );
}
