import type { ReactNode } from "react";
import { Surtitre } from "@/components/ui/Surtitre";
import { cn } from "@/lib/cn";

type TitrePageProps = {
  surtitre?: string;
  titre: ReactNode;
  chapo?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** Haut de page : surtitre doré, grand titre révélé par un masque, chapô qui monte du flou. */
export function TitrePage({ surtitre, titre, chapo, children, className }: TitrePageProps) {
  return (
    <header className={cn("flex flex-col gap-5 pt-10 pb-2 sm:pt-16", className)}>
      {surtitre && <Surtitre className="animate-apparition">{surtitre}</Surtitre>}
      <h1 className="animate-revele font-display text-display [animation-delay:var(--cadence)]">{titre}</h1>
      {chapo && (
        <p className="animate-apparition max-w-2xl text-chapo text-encre-douce [animation-delay:calc(var(--cadence)*3)]">
          {chapo}
        </p>
      )}
      {children}
    </header>
  );
}
