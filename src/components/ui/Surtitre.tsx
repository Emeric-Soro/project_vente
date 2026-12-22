import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Petit texte en capitales espacées au-dessus d'un titre. */
export function Surtitre({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-surtitre uppercase text-or-texte", className)}>{children}</p>;
}
