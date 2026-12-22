import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Bouton } from "@/components/ui/Bouton";
import { exigerEquipe } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import type { Database } from "@/types/database";
import { EnTete } from "../_composants/EnTete";
import { marquerMessage } from "./actions";

export const metadata: Metadata = { title: "Messages" };

type Sujet = Database["public"]["Enums"]["sujet_message"];

const LIBELLES_SUJET: Record<Sujet, string> = {
  bijou: "Question sur un bijou",
  precommande: "Précommande",
  collaboration: "Presse ou collaboration",
  autre: "Autre",
};

const formatDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Abidjan",
});

/** Lien WhatsApp à partir d'un numéro saisi librement (chiffres seulement). */
function lienWhatsapp(telephone: string) {
  const chiffres = telephone.replace(/\D/g, "");
  return chiffres.length >= 8 ? `https://wa.me/${chiffres}` : null;
}

export default async function Messages({ searchParams }: PageProps<"/admin/messages">) {
  const { supabase } = await exigerEquipe();
  const tous = (await searchParams).vue === "tous";

  let requete = supabase
    .from("messages")
    .select("id, cree_le, nom, email, telephone, sujet, message, traite, bijoux(nom, slug)")
    .order("cree_le", { ascending: false })
    .limit(200);
  if (!tous) requete = requete.eq("traite", false);
  const { data: messages, error } = await requete;
  if (error) throw new Error(`Lecture des messages impossible : ${error.message}`);

  return (
    <>
      <EnTete titre="Messages" />

      <nav aria-label="Filtre" className="flex gap-2">
        {[
          { href: "/admin/messages", libelle: "À traiter", actif: !tous },
          { href: "/admin/messages?vue=tous", libelle: "Tous", actif: tous },
        ].map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.actif ? "page" : undefined}
            className={cn(
              "rounded-full border-2 px-4 py-1.5 text-petit font-semibold",
              f.actif ? "border-encre bg-encre text-fond" : "border-trait text-encre-douce hover:border-encre",
            )}
          >
            {f.libelle}
          </Link>
        ))}
      </nav>

      {messages.length === 0 ? (
        <p className="rounded-[1.25rem] border-2 border-dashed border-trait-fort p-8 text-center text-encre-douce">
          {tous ? "Aucun message reçu pour l’instant." : "Aucun message à traiter."}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {messages.map((m) => {
            const whatsapp = m.telephone ? lienWhatsapp(m.telephone) : null;
            return (
              <li
                key={m.id}
                className={cn(
                  "flex flex-col gap-4 rounded-[1.25rem] border bg-surface p-5 sm:p-6",
                  m.traite ? "border-trait opacity-70" : "border-trait-fort",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-semibold text-encre">{m.nom}</p>
                    <p className="text-petit text-encre-legere">{formatDate.format(new Date(m.cree_le))}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge ton="or">{LIBELLES_SUJET[m.sujet]}</Badge>
                    {m.bijoux && <Badge>{m.bijoux.nom}</Badge>}
                    {m.traite && <Badge ton="succes">Traité</Badge>}
                  </div>
                </div>

                <p className="whitespace-pre-line text-encre">{m.message}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-trait pt-4">
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 text-petit">
                    {m.email && (
                      <li>
                        <a href={`mailto:${m.email}`} className="underline decoration-or underline-offset-4 hover:text-or-texte">
                          {m.email}
                        </a>
                      </li>
                    )}
                    {m.telephone && (
                      <li>
                        <a href={`tel:${m.telephone.replace(/[^\d+]/g, "")}`} className="underline decoration-or underline-offset-4 hover:text-or-texte">
                          {m.telephone}
                        </a>
                      </li>
                    )}
                    {whatsapp && (
                      <li>
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline decoration-or underline-offset-4 hover:text-or-texte">
                          WhatsApp
                        </a>
                      </li>
                    )}
                  </ul>
                  <form action={marquerMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="traite" value={m.traite ? "non" : "oui"} />
                    <Bouton type="submit" variante={m.traite ? "discret" : "secondaire"}>
                      {m.traite ? "Remettre à traiter" : "Marquer comme traité"}
                    </Bouton>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
