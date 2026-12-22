import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { LienBouton } from "@/components/ui/Bouton";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { EnTete } from "../_composants/EnTete";
import { STATUTS, libelle } from "../bijoux/libelles";

export const metadata: Metadata = { title: "Motifs" };

export default async function PageMotifs() {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const { data: motifs, error } = await supabase
    .from("motifs")
    .select("id, nom, couleur, statut, histoire, bijou_motifs(count), medias(count)")
    .order("nom");
  if (error) throw new Error("Lecture des motifs impossible.");

  return (
    <>
      <EnTete titre="Motifs" actions={<LienBouton href="/admin/motifs/nouveau">Nouveau motif</LienBouton>} />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {motifs.map((m) => (
          <li key={m.id}>
            <Link
              href={`/admin/motifs/${m.id}`}
              className="flex h-full items-start gap-4 rounded-[1.25rem] border border-trait bg-surface p-5 transition-colors hover:border-or"
            >
              <span
                className="mt-1 size-6 shrink-0 rounded-full border border-trait"
                style={{ backgroundColor: m.couleur ?? "transparent" }}
                aria-hidden="true"
              />
              <span className="flex flex-1 flex-col gap-2">
                <span className="font-medium">{m.nom}</span>
                <span className="text-petit text-encre-legere">
                  Sur {m.bijou_motifs[0]?.count ?? 0} place(s) · {m.medias[0]?.count ?? 0} média(s)
                  {m.histoire ? "" : " · histoire à écrire"}
                </span>
                <span>
                  <Badge ton={m.statut === "publie" ? "succes" : "neutre"}>{libelle(STATUTS, m.statut)}</Badge>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
