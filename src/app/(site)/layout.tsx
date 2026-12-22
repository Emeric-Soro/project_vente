import { HabillageSite } from "@/components/site/HabillageSite";

/** Pages publiques (sauf l'accueil, src/app/page.tsx, qui pose le même habillage lui-même). */
export default function LayoutSite({ children }: LayoutProps<"/">) {
  return <HabillageSite>{children}</HabillageSite>;
}
