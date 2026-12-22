import { SITE } from "@/contenus/site";

/** Bandeau fin en haut des pages tant que le site est en version de test. */
export function BandeauTest() {
  if (!SITE.versionDeTest) return null;
  return (
    <p className="bg-titre px-4 py-1.5 text-center text-[0.75rem] font-semibold tracking-[0.08em] sm:tracking-[0.12em] text-fond uppercase">
      Site de test · contenus provisoires
    </p>
  );
}
