import type { Metadata } from "next";
import { BlocAVenir } from "@/components/site/BlocAVenir";
import { TitrePage } from "@/components/site/TitrePage";
import { Surtitre } from "@/components/ui/Surtitre";
import { SITE, TEXTES } from "@/contenus/site";
import { listerBijoux } from "@/lib/catalogue";
import { FormulaireContact } from "./FormulaireContact";

export const metadata: Metadata = {
  title: "Contact",
  description: TEXTES.contact.chapo,
};

export default async function Contact({ searchParams }: PageProps<"/contact">) {
  const [{ bijou }, bijoux] = await Promise.all([searchParams, listerBijoux()]);

  return (
    <main id="contenu" className="conteneur flex flex-col gap-14 pb-20">
      <TitrePage surtitre="Contact" titre="Nous écrire" chapo={TEXTES.contact.chapo} />

      <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_0.6fr] lg:gap-16">
        <section aria-label="Formulaire de contact" className="relative">
          <FormulaireContact
            bijoux={bijoux.map((b) => ({ slug: b.slug, nom: b.nom }))}
            bijouChoisi={typeof bijou === "string" ? bijou : undefined}
          />
        </section>

        <aside className="flex flex-col gap-6">
          {SITE.whatsapp ? (
            <div className="flex flex-col gap-3 rounded-[1.5rem] bg-surface-2 p-6">
              <Surtitre>Plus rapide</Surtitre>
              <p className="font-display text-titre-3">WhatsApp</p>
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-encre underline decoration-or decoration-2 underline-offset-4"
              >
                Écrire sur WhatsApp
              </a>
            </div>
          ) : (
            <BlocAVenir titre="WhatsApp">Le numéro WhatsApp de SOCKA sera ajouté ici.</BlocAVenir>
          )}
          <BlocAVenir titre="Rendez-vous">Prise de rendez-vous en visio ou au showroom.</BlocAVenir>
        </aside>
      </div>
    </main>
  );
}
