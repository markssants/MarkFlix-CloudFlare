"use client";

import { useState } from "react";
import { PRIORITY_LABEL, STATUS_LABEL, TYPE_LABEL, type Title } from "@/types/title";

interface Props {
  title: Title;
  index: number;
  onEdit: (t: Title) => void;
  onDelete: (t: Title) => void;
  onWatched: (t: Title) => void;
}

const STATUS_STYLE: Record<Title["status"], string> = {
  quero: "bg-sky-600",
  assistindo: "bg-amber-500 text-black",
  assistido: "bg-emerald-600",
};

export function TitleCard({ title, index, onEdit, onDelete, onWatched }: Props) {
  const [broken, setBroken] = useState(false);
  const showPoster = title.posterUrl && !broken;

  return (
    <article
      className="group flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-2xl hover:shadow-black/30"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-surface">
        {showPoster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={title.posterUrl} alt={`Pôster de ${title.name}`} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-accent/30 via-surface to-black p-4 text-center">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-accent" aria-hidden>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M3 9h18M8 4v5M16 4v5M10 14l4 2-4 2z" fill="currentColor" />
            </svg>
            <span className="line-clamp-3 text-sm font-bold text-ink">{title.name}</span>
          </div>
        )}
        <span className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-xs font-bold text-white shadow ${STATUS_STYLE[title.status]}`}>{STATUS_LABEL[title.status]}</span>
        {title.rating !== null && (
          <span className="absolute right-2 top-2 rounded-md bg-black/75 px-2 py-0.5 text-xs font-bold text-amber-300">★ {title.rating.toFixed(1)}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 font-bold leading-tight">{title.name}</h3>
        <p className="text-xs text-mute">
          {TYPE_LABEL[title.type]}
          {title.year ? ` · ${title.year}` : ""}
          {title.genre ? ` · ${title.genre}` : ""}
        </p>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {title.platform && <span className="rounded-full border border-line px-2 py-0.5">{title.platform}</span>}
          <span className="rounded-full border border-line px-2 py-0.5">Prioridade {PRIORITY_LABEL[title.priority].toLowerCase()}</span>
          {title.type === "serie" && title.season && (
            <span className="rounded-full border border-line px-2 py-0.5">T{title.season}{title.episode ? ` · E${title.episode}` : ""}</span>
          )}
        </div>
        {title.notes && <p className="line-clamp-2 text-xs text-mute">{title.notes}</p>}

        <div className="mt-auto flex items-center gap-1.5 pt-2">
          {title.status !== "assistido" && (
            <button type="button" onClick={() => onWatched(title)} className="btn-primary flex-1 !px-2 !py-1.5 text-xs">✓ Assistido</button>
          )}
          <button type="button" onClick={() => onEdit(title)} className="btn-ghost !px-2.5 !py-1.5 text-xs" aria-label={`Editar ${title.name}`}>Editar</button>
          <button type="button" onClick={() => onDelete(title)} className="btn-ghost !px-2.5 !py-1.5 text-xs hover:!text-accent" aria-label={`Excluir ${title.name}`}>Excluir</button>
        </div>
      </div>
    </article>
  );
}
