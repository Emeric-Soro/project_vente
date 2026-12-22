import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BlocAVenir } from "@/components/site/BlocAVenir";
import { ListeBreloques } from "@/components/site/ListeBreloques";
import { VisuelBijou } from "@/components/site/VisuelBijou";
import { Badge, BadgeDisponibilite } from "@/components/ui/Badge";
import { Bouton, LienBouton } from "@/components/ui/Bouton";
import { CadreImage } from "@/components/ui/CadreImage";
import { CarteBijou, prixFcfa } from "@/components/ui/CarteBijou";
import { Surtitre } from "@/components/ui/Surtitre";
import { LIBELLES_TYPE, TEXTES } from "@/contenus/site";
import { lireBijou, listerBijoux, type BijouDetaille } from "@/lib/catalogue";

const SLUG = /^[a-z0-9-]{1,80}$/;

const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const LIBELLES_DISPONIBILITE = { en_stock: "Disponible", precommande: "En précommande", epuise: "Épuisé" } as const;

async function charger(slug: string) {
  return SLUG.test(slug) ? lireBijou(slug) : null;
}

export async function generateMetadata({ params }: PageProps<"/bijoux/[slug]">): Promise<Metadata> {
  const bijou = await charger((await params).slug);
  if (!bijou) return { title: "Bijou introuvable" };
  const photo = bijou.medias.find((m) => m.type === "photo");
  return {
    title: bijou.nom,
    description: bijou.accroche ?? undefined,
    openGraph: photo ? { images: [{ url: photo.url, alt: photo.texteAlt || bijou.nom }] } : undefined,
  };
}

export default async function PageBijou({ params }: PageProps<"/bijoux/[slug]">) {
  const { slug } = await params;
  const [bijou, tous] = await Promise.all([charger(slug), listerBijoux()]);
  if (!bijou) notFound();

  const autres = tous.filter((b) => b.id !== bijou.id);
  const photos = bijou.medias.filter((m) => m.type === "photo" || m.type === "macro");
  const [principale = null, ...suivantes] = photos;
  const publie = bijou.statut === "publie";

  return (
    <main id="contenu" className="conteneur flex flex-col gap-20 pt-6 pb-20 sm:pt-10">
      <nav aria-label="Fil d’Ariane" className="text-petit text-encre-legere">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/collection" className="underline-offset-4 hover:text-encre hover:underline">
              Collection
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-encre">
            {bijou.nom}
          </li>
        </ol>
      </nav>

      <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Visuels */}
        <div className="flex flex-col gap-6">
          <CadreImage className="animate-apparition">
            <VisuelBijou media={principale} nom={bijou.nom} prioritaire />
          </CadreImage>
          {suivantes.length > 0 && (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {suivantes.slice(0, 4).map((m) => (
                <li key={m.url} className="forme-libre aspect-square overflow-hidden bg-surface-2">
                  <VisuelBijou media={m} nom={bijou.nom} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Achat */}
        <div className="flex flex-col gap-6 lg:sticky lg:top-28">
          <div className="animate-apparition flex flex-wrap items-center gap-2">
            <Badge>{LIBELLES_TYPE[bijou.type]}</Badge>
            {publie ? <BadgeDisponibilite disponibilite={bijou.disponibilite} /> : <Badge ton="info">Bientôt</Badge>}
          </div>
          <h1 className="animate-revele font-display text-titre-1 [animation-delay:var(--cadence)]">{bijou.nom}</h1>
          {bijou.accroche && (
            <p className="animate-apparition text-chapo text-encre-douce [animation-delay:calc(var(--cadence)*2)]">
              {bijou.accroche}
            </p>
          )}
          {publie &&
            (bijou.prix_xof != null ? (
              <p className="prix font-display text-[clamp(1.75rem,1.4rem+1.5vw,2.5rem)] leading-none text-prix">
                {prixFcfa(bijou.prix_xof)}
              </p>
            ) : (
              <p className="font-semibold text-encre-douce">Prix bientôt annoncé</p>
            ))}
          {publie ? <EncartAchat bijou={bijou} /> : <EncartBientot slug={bijou.slug} />}
        </div>
      </div>

      {/* Le bijou */}
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16" aria-labelledby="titre-bijou">
        <div className="au-defilement flex flex-col gap-4">
          <Surtitre>Le bijou</Surtitre>
          <h2 id="titre-bijou" className="font-display text-titre-2">
            En détail
          </h2>
          <p className="max-w-2xl whitespace-pre-line text-encre-douce">
            {bijou.description?.trim() || TEXTES.produit.descriptionParDefaut}
          </p>
        </div>
        <dl className="au-defilement grid content-start gap-0 self-start border-t-2 border-titre">
          <Ligne terme="Type">{LIBELLES_TYPE[bijou.type]}</Ligne>
          {bijou.motifs.length > 0 && <Ligne terme="Breloques">{bijou.motifs.length}</Ligne>}
          <Ligne terme="Disponibilité">{publie ? LIBELLES_DISPONIBILITE[bijou.disponibilite] : "Bientôt"}</Ligne>
          {publie && bijou.disponibilite === "precommande" && (
            <Ligne terme="Expédition prévue">
              {bijou.expedition_prevue ? formatDate.format(new Date(bijou.expedition_prevue)) : "Bientôt annoncée"}
            </Ligne>
          )}
        </dl>
      </section>

      {/* Breloques */}
      <section className="flex flex-col gap-8" aria-labelledby="titre-breloques">
        <div className="au-defilement flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <Surtitre>Dans l’ordre de la chaîne</Surtitre>
            <h2 id="titre-breloques" className="font-display text-titre-2">
              Les breloques
            </h2>
          </div>
        </div>
        {bijou.motifs.length > 0 ? (
          <ListeBreloques motifs={bijou.motifs} />
        ) : (
          <BlocAVenir titre="Les breloques">{TEXTES.produit.sansMotifs}</BlocAVenir>
        )}
      </section>

      {/* À porter avec */}
      {autres.length > 0 && (
        <section className="flex flex-col gap-10" aria-labelledby="titre-assortis">
          <div className="au-defilement flex flex-wrap items-end justify-between gap-4">
            <h2 id="titre-assortis" className="font-display text-titre-2">
              À porter avec
            </h2>
            <LienBouton href="/parure" variante="discret">
              Voir la parure complète
            </LienBouton>
          </div>
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {autres.map((b) => (
              <li key={b.id} className="au-defilement">
                <CarteBijou
                  href={`/bijoux/${b.slug}`}
                  nom={b.nom}
                  accroche={b.accroche}
                  prixXof={b.statut === "publie" ? b.prix_xof : null}
                  disponibilite={b.disponibilite}
                  visuel={<VisuelBijou media={b.visuel} nom={b.nom} />}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function Ligne({ terme, children }: { terme: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-6 border-b border-trait py-3.5">
      <dt className="text-petit text-encre-douce">{terme}</dt>
      <dd className="text-right text-petit font-semibold text-encre">{children}</dd>
    </div>
  );
}

/** Bijou publié : infos de précommande et bouton (le panier arrive au J9). */
function EncartAchat({ bijou }: { bijou: BijouDetaille }) {
  const epuise = bijou.disponibilite === "epuise";
  const precommande = bijou.disponibilite === "precommande";
  return (
    <div className="animate-apparition flex flex-col gap-5 rounded-[1.5rem] border border-trait bg-surface p-5 [animation-delay:calc(var(--cadence)*3)] sm:p-6">
      {precommande && (
        <dl className="flex flex-col">
          <Ligne terme="Expédition prévue">
            {bijou.expedition_prevue ? formatDate.format(new Date(bijou.expedition_prevue)) : "Bientôt annoncée"}
          </Ligne>
          {bijou.plafond_precommandes != null && (
            <Ligne terme="Précommande limitée à">{bijou.plafond_precommandes} pièces</Ligne>
          )}
          <Ligne terme="Paiement">Intégral, à la commande</Ligne>
        </dl>
      )}
      {epuise ? (
        <>
          <p className="text-encre-douce">Ce bijou est épuisé pour le moment.</p>
          <LienBouton href={`/contact?bijou=${bijou.slug}`} taille="grand" className="w-full">
            Être prévenu
          </LienBouton>
        </>
      ) : (
        <>
          <Bouton taille="grand" disabled className="w-full">
            {precommande ? "Précommander" : "Ajouter au panier"}
          </Bouton>
          <p className="-mt-2 text-center text-petit text-encre-legere">{TEXTES.produit.precommandeFermee}</p>
          <LienBouton href={`/contact?bijou=${bijou.slug}`} variante="secondaire" className="w-full">
            Poser une question
          </LienBouton>
        </>
      )}
    </div>
  );
}

/** Bijou « Bientôt » : pas de prix ni d'achat, on propose d'être prévenu. */
function EncartBientot({ slug }: { slug: string }) {
  return (
    <div className="animate-apparition flex flex-col gap-5 rounded-[1.5rem] border-2 border-dashed border-trait-fort p-5 [animation-delay:calc(var(--cadence)*3)] sm:p-6">
      <p className="text-encre-douce">{TEXTES.produit.bientot}</p>
      <LienBouton href={`/contact?bijou=${slug}`} taille="grand" className="w-full">
        Être prévenu
      </LienBouton>
    </div>
  );
}
