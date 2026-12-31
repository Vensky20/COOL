"use client";
// Formulaire "intelligent" : envoie les données à une action serveur, affiche erreur/succès
// et désactive le bouton pendant l'envoi.
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/form-state";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  submitLabel: string;
  children: React.ReactNode;
  resetOnSuccess?: boolean;
  buttonClass?: string;
};

export function ActionForm({ action, submitLabel, children, resetOnSuccess, buttonClass = "btn-primary" }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [fileError, setFileError] = useState("");

  // On gère l'envoi nous-mêmes : ainsi les champs ne sont PAS vidés quand le serveur renvoie une erreur.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Vérifie la taille avant l'envoi : un fichier trop gros ferait échouer la requête entière.
    for (const input of e.currentTarget.querySelectorAll<HTMLInputElement>("input[type=file]")) {
      const max = Number(input.dataset.maxMb ?? 5);
      if ((input.files?.[0]?.size ?? 0) > max * 1024 * 1024) return setFileError(`L’image dépasse ${max} Mo.`);
    }
    setFileError("");
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  // Après un succès (ex. nouvelle publication), on vide les champs.
  useEffect(() => {
    if (resetOnSuccess && state?.message) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={ref} onSubmit={onSubmit}>
      {children}
      {(fileError || state?.error) && <p className="form-error" role="alert">{fileError || state?.error}</p>}
      {!fileError && state?.message && <p className="form-ok" role="status">{state.message}</p>}
      <button type="submit" className={buttonClass} style={{ width: "100%" }} disabled={pending}>
        {pending ? "Un instant…" : submitLabel}
      </button>
    </form>
  );
}
