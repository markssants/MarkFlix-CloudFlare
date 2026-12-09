"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "./Modal";

interface Props {
  open: boolean;
  title: string;
  initial?: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export function ListNameDialog({ open, title, initial = "", onClose, onSubmit }: Props) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {open && <Body initial={initial} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  );
}

function Body({ initial, onClose, onSubmit }: Pick<Props, "initial" | "onClose" | "onSubmit">) {
  const [name, setName] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Informe um nome para a lista.");
    setBusy(true);
    try {
      await onSubmit(name.trim());
    } catch {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="l-name" className="label">Nome da lista</label>
      <input id="l-name" className="input" value={name} maxLength={60} placeholder="Ex.: Para ver em família" onChange={(e) => setName(e.target.value)} autoFocus />
      {error && <p className="error">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Salvando…" : "Salvar"}</button>
      </div>
    </form>
  );
}
