import Link from "next/link";
import { BasculeTheme } from "@/components/theme/BasculeTheme";
import { LIBELLES_ROLE, ROLES_CATALOGUE, exigerEquipe } from "@/lib/admin/session";
import { BoutonDeconnexion } from "../_composants/BoutonDeconnexion";
import { LienNav } from "./_composants/LienNav";

export default async function LayoutProtege({ children }: LayoutProps<"/admin">) {
  const { membre } = await exigerEquipe();
  const catalogue = ROLES_CATALOGUE.includes(membre.role);

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-trait bg-(--voile) backdrop-blur-md">
        <div className="conteneur flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <Link href="/admin" className="font-display text-titre-3">
            SOCKA
          </Link>
          <nav aria-label="Back-office" className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            <LienNav href="/admin" exact>
              Tableau de bord
            </LienNav>
            {catalogue && <LienNav href="/admin/bijoux">Bijoux</LienNav>}
            {catalogue && <LienNav href="/admin/motifs">Motifs</LienNav>}
            <LienNav href="/admin/messages">Messages</LienNav>
            {membre.role === "proprietaire" && <LienNav href="/admin/equipe">Équipe</LienNav>}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <p className="hidden text-right text-petit leading-tight md:block">
              <span className="block">{membre.nom ?? membre.email}</span>
              <span className="text-encre-douce">{LIBELLES_ROLE[membre.role]}</span>
            </p>
            <BasculeTheme />
            <BoutonDeconnexion />
          </div>
        </div>
      </header>
      <main className="conteneur flex flex-1 flex-col gap-8 py-8 sm:py-10">{children}</main>
    </div>
  );
}
