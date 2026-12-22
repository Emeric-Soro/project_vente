"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function LienNav({ href, exact, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const chemin = usePathname();
  const actif = exact ? chemin === href : chemin === href || chemin.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full px-4 py-2 text-petit transition-colors duration-(--duree-micro)",
        actif ? "bg-accent text-sur-accent" : "text-encre-douce hover:bg-surface-2 hover:text-encre",
      )}
    >
      {children}
    </Link>
  );
}
