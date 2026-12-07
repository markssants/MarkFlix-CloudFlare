"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import type { Title } from "@/types/title";

interface Props {
  title: Title | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function ConfirmDialog({ title, onClose, onConfirm }: Props) {
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={!!title} title="Excluir título" onClose={onClose}>
      <p className="text-mute">
        Tem certeza que deseja excluir <strong className="text-ink">{title?.name}</strong>? Essa ação não pode ser desfeita.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={busy}>
          {busy ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </Modal>
  );
}
