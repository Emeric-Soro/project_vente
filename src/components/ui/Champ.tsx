import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Champs : fond gris clair arrondi en haut, trait épais en bas.
 * À la saisie, le trait passe en foncé et un halo doré entoure le champ.
 */
const classesSaisie = (erreur?: string) =>
  cn(
    "w-full rounded-t-ecrin rounded-b-none border-0 border-b-2 bg-surface-2 px-4 text-corps text-encre placeholder:text-encre-legere",
    "transition-[border-color,box-shadow] duration-(--duree-courte) ease-ecrin",
    "focus:border-encre focus:shadow-[0_0_0_3px_var(--or-reflet)] focus:outline-none",
    "disabled:cursor-not-allowed disabled:opacity-60",
    erreur ? "border-alerte" : "border-trait-fort",
  );

type Habillage = {
  libelle: string;
  aide?: string;
  erreur?: string;
  className?: string;
};

/** Libellé, aide et message d'erreur reliés au champ pour les lecteurs d'écran. */
function Cadre({
  libelle,
  aide,
  erreur,
  className,
  id,
  children,
}: Habillage & { id: string; children: (ids: { describedBy?: string }) => ReactNode }) {
  const aideId = aide ? `${id}-aide` : undefined;
  const erreurId = erreur ? `${id}-erreur` : undefined;
  const describedBy = [aideId, erreurId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="champ-libelle text-surtitre font-semibold uppercase text-encre">
        {libelle}
      </label>
      {children({ describedBy })}
      {aide && !erreur && (
        <p id={aideId} className="text-petit text-encre-legere">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={erreurId} className="text-petit text-alerte">
          {erreur}
        </p>
      )}
    </div>
  );
}

/** Champ texte d'une ligne. */
export function Champ({ libelle, aide, erreur, className, id, ...props }: Habillage & ComponentProps<"input">) {
  const auto = useId();
  const champId = id ?? auto;
  return (
    <Cadre libelle={libelle} aide={aide} erreur={erreur} className={className} id={champId}>
      {({ describedBy }) => (
        <input
          id={champId}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={describedBy}
          className={cn(classesSaisie(erreur), "min-h-12")}
          {...props}
        />
      )}
    </Cadre>
  );
}

/** Zone de texte sur plusieurs lignes. */
export function ZoneTexte({
  libelle,
  aide,
  erreur,
  className,
  id,
  rows = 5,
  ...props
}: Habillage & ComponentProps<"textarea">) {
  const auto = useId();
  const champId = id ?? auto;
  return (
    <Cadre libelle={libelle} aide={aide} erreur={erreur} className={className} id={champId}>
      {({ describedBy }) => (
        <textarea
          id={champId}
          rows={rows}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={describedBy}
          className={cn(classesSaisie(erreur), "py-3 leading-relaxed")}
          {...props}
        />
      )}
    </Cadre>
  );
}

/** Liste déroulante. */
export function Liste({
  libelle,
  aide,
  erreur,
  className,
  id,
  options,
  ...props
}: Habillage & ComponentProps<"select"> & { options: ReadonlyArray<{ valeur: string; libelle: string }> }) {
  const auto = useId();
  const champId = id ?? auto;
  return (
    <Cadre libelle={libelle} aide={aide} erreur={erreur} className={className} id={champId}>
      {({ describedBy }) => (
        <div className="relative">
          <select
            id={champId}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={describedBy}
            className={cn(classesSaisie(erreur), "min-h-12 appearance-none pr-11")}
            {...props}
          >
            {options.map((o) => (
              <option key={o.valeur} value={o.valeur}>
                {o.libelle}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 12 8"
            className="pointer-events-none absolute top-1/2 right-4 w-3 -translate-y-1/2 text-encre"
          >
            <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      )}
    </Cadre>
  );
}
