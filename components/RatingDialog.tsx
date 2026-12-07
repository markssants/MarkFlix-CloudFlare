"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import type { Title } from "@/types/title";

interface Props {
  title: Title | null;
  onClose: () => void;
  onConfirm: (rating: number) => Promise<void>;
}

export function RatingDialog({ title, onClose, onConfirm }: Props) {
  return (
    <Modal open={!!title} title="Marcar como assistido" onClose={onClose}>
      {title && <RatingBody key={title.id} title={title} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function RatingBody({ title, onClose, onConfirm }: { title: Title; onClose: () => void; onConfirm: Props["onConfirm"] }) {
  const [rating, setRating] = useState(title.rating ?? 8);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await onConfirm(rating);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="mb-4 text-mute">
        Que nota você dá para <strong className="text-ink">{title.name}</strong>?
      </p>
      <div className="mb-2 text-center text-5xl font-black text-accent" aria-live="polite">
        {rating.toFixed(1)}
      </div>
      <label htmlFor="rating-range" className="sr-only">
        Nota de 0 a 10
      </label>
      <input
        id="rating-range"
        type="range"
        min={0}
        max={10}
        step={0.5}
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="w-full accent-accent"
      />
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={busy}>
          {busy ? "Salvando…" : "Confirmar"}
        </button>
      </div>
    </div>
  );
}
