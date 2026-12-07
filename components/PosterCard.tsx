"use client";

import { useState } from "react";
import { useLibrary } from "./LibraryProvider";
import { TYPE_LABEL, type Title } from "@/types/title";

const STATUS_DOT: Record<Title["status"], string> = {
  quero: "bg-sky-500",
  assistindo: "bg-amber-400",
  assistido: "bg-emerald-500",
};

/** Card compacto (só pôster) usado nas fileiras horizontais da home. */
export function PosterCard({ title }: { title: Title }) {
  const { edit, watch } = useLibrary();
  const [broken, setBroken] = useState(false);
  const showPoster = title.posterUrl && !broken;

  return (
    <article className="group w-32 shrink-0 snap-start sm:w-40 lg:w-44">
      <div className="relative">
      <button
        type="button"
        onClick={() => edit(title)}
        className="relative block aspect-[2/3] w-full overflow-hidden rounded-xl border border-line bg-surface transition duration-300 hover:border-accent/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label={`Abrir ${title.name}`}
      >
        {showPoster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={title.posterUrl} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/30 via-surface to-black p-3 text-center">
            <span className="line-clamp-4 text-sm font-bold text-ink">{title.name}</span>
          </div>
        )}
        {title.rating !== null && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-amber-300">★ {title.rating.toFixed(1)}</span>
        )}
        {title.type === "serie" && title.status === "assistindo" && title.season && (
          <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white">
            T{title.season}{title.episode ? ` · E${title.episode}` : ""}
          </span>
        )}
      </button>

      {title.status !== "assistido" && (
        <button
          type="button"
          onClick={() => watch(title)}
          className="absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white opacity-0 shadow-lg transition hover:bg-accent-soft focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
          aria-label={`Marcar ${title.name} como assistido`}
          title="Marcar como assistido"
        >
          ✓
        </button>
      )}
      </div>

      <div className="mt-2 px-0.5">
        <h3 className="truncate text-sm font-semibold" title={title.name}>{title.name}</h3>
        <p className="flex items-center gap-1.5 truncate text-xs text-mute">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[title.status]}`} aria-hidden />
          {TYPE_LABEL[title.type]}{title.year ? ` · ${title.year}` : ""}
        </p>
      </div>
    </article>
  );
}
