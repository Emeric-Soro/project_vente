import type { Metadata } from "next";
import Link from "next/link";
import { BadgeDisponibilite, Badge } from "@/components/ui/Badge";
import { LienBouton } from "@/components/ui/Bouton";
import { prixFcfa } from "@/components/ui/CarteBijou";
import { ROLES_CATALOGUE, exigerRole } from "@/lib/admin/session";
import { EnTete } from "../_composants/EnTete";
import { STATUTS, TYPES_BIJOU, libelle } from "./libelles";

export const metadata: Metadata = { title: "Bijoux" };

export default async function PageBijoux() {
  const { supabase } = await exigerRole(ROLES_CATALOGUE);
  const { data: bijoux, error } = await supabase
    .from("bijoux")
    .select("id, nom, type, statut, disponibilite, prix_xof, bijou_motifs(count)")
    .order("ordre")
    .order("nom");
  if (error) throw new Error("Lecture des bijoux impossible.");

  return (
    <>
      <EnTete titre="Bijoux" actions={<LienBouton href="/admin/bijoux/nouveau">Nouveau bijou</LienBouton>} />
      <ul className="flex flex-col divide-y divide-trait overflow-hidden rounded-[1.25rem] border border-trait bg-surface">
        {bijoux.map((b) => (
          <li key={b.id}>
            <Link
              href={`/admin/bijoux/${b.id}`}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-surface-2"
            >
              <span className="min-w-48 flex-1">
                <span className="block font-medium">{b.nom}</span>
                <span className="text-petit text-encre-legere">
                  {libelle(TYPES_BIJOU, b.type)} · {b.bijou_motifs[0]?.count ?? 0} motifs
                </span>
              </span>
              <span className="text-petit text-encre-legere">{b.prix_xof ? prixFcfa(b.prix_xof) : "Prix à fixer"}</span>
              <BadgeDisponibilite disponibilite={b.disponibilite} />
              <Badge ton={b.statut === "publie" ? "succes" : "neutre"}>{libelle(STATUTS, b.statut)}</Badge>
            </Link>
          </li>
        ))}
        {bijoux.length === 0 && <li className="px-5 py-8 text-encre-douce">Aucun bijou pour l&apos;instant.</li>}
      </ul>
    </>
  );
}
