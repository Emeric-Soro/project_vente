import { cn } from "@/lib/cn";

/** Bout de scotch qui tient une affiche ou une photo au mur. Décoratif. */
export function Scotch({ className }: { className?: string }) {
  return <span aria-hidden className={cn("scotch", className)} />;
}
