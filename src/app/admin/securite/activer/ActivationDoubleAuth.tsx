"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { Champ } from "@/components/ui/Champ";
import { createClient } from "@/lib/supabase/client";
import { Message } from "../../_composants/CadreAuth";

type Inscription = { factorId: string; qr: string; secret: string };

export function ActivationDoubleAuth() {
  const router = useRouter();
  const [inscription, setInscription] = useState<Inscription | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function commencer() {
    setEnCours(true);
    setErreur(null);
    const supabase = createClient();

    // Nettoie les tentatives précédentes non terminées.
    const { data: facteurs } = await supabase.auth.mfa.listFactors();
    for (const f of facteurs?.all ?? []) {
      if (f.factor_type === "totp" && f.status === "unverified") {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `Téléphone ${new Date().toLocaleDateString("fr-FR")}`,
      issuer: "Parure SOCKA",
    });
    setEnCours(false);
    if (error || !data) {
      setErreur("Impossible de démarrer l'activation. Rechargez la page et réessayez.");
      return;
    }
    setInscription({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verifier(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!inscription) return;
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    setEnCours(true);
    setErreur(null);
    const { error } = await createClient().auth.mfa.challengeAndVerify({
      factorId: inscription.factorId,
      code,
    });
    if (error) {
      setEnCours(false);
      setErreur("Code incorrect ou expiré. Saisissez le code affiché en ce moment.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  if (!inscription) {
    return (
      <div className="flex flex-col gap-5">
        {erreur && <Message ton="erreur">{erreur}</Message>}
        <Bouton taille="grand" onClick={commencer} disabled={enCours}>
          {enCours ? "Préparation…" : "Commencer"}
        </Bouton>
      </div>
    );
  }

  return (
    <form onSubmit={verifier} className="flex flex-col gap-6">
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-petit text-encre-legere">
        <li>Ouvrez l&apos;application et ajoutez un compte.</li>
        <li>Scannez ce QR code.</li>
        <li>Saisissez le code à 6 chiffres qu&apos;elle affiche.</li>
      </ol>
      <div className="self-center rounded-ecrin bg-white p-3">
        {/* QR code généré par Supabase (SVG), affiché tel quel. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={inscription.qr} alt="QR code à scanner avec l'application d'authentification" width={200} height={200} />
      </div>
      <details className="text-petit text-encre-legere">
        <summary className="cursor-pointer">Impossible de scanner ?</summary>
        <p className="mt-2">Saisissez cette clé dans l&apos;application :</p>
        <code className="mt-1 block rounded-md bg-surface-2 p-2 font-mono text-[0.8rem] break-all text-encre">
          {inscription.secret}
        </code>
      </details>
      <Champ
        libelle="Code à 6 chiffres"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        required
      />
      {erreur && <Message ton="erreur">{erreur}</Message>}
      <Bouton type="submit" taille="grand" disabled={enCours}>
        Activer
      </Bouton>
    </form>
  );
}
