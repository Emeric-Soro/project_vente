import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Emplacement d'une information que le client doit encore fournir.
 * Visible exprès : rien n'est inventé en attendant les vrais textes.
 */
export function BlocAVenir({ titre, children, className }: { titre: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-[1.25rem] border-2 border-dashed border-trait-fort p-5 sm:p-6", className)}>
      <span className="self-start rounded-full border-2 border-or px-2.5 py-0.5 text-surtitre font-semibold text-or-texte uppercase">
        À venir
      </span>
      <p className="font-semibold text-encre">{titre}</p>
      <p className="text-petit text-encre-douce">{children}</p>
    </div>
  );
}
