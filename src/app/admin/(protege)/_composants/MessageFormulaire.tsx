import type { EtatFormulaire } from "@/lib/admin/formulaire";

export function MessageFormulaire({ etat }: { etat: EtatFormulaire }) {
  if (!etat.message) return null;
  return (
    <p
      role={etat.ok ? "status" : "alert"}
      className={
        etat.ok
          ? "rounded-ecrin border border-succes/40 bg-succes/5 px-4 py-3 text-petit text-succes"
          : "rounded-ecrin border border-alerte/40 bg-alerte/5 px-4 py-3 text-petit text-alerte"
      }
    >
      {etat.message}
    </p>
  );
}
