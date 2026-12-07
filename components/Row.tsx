"use client";

import Link from "next/link";
import { useRef } from "react";
import { PosterCard } from "./PosterCard";
import type { Title } from "@/types/title";

interface Props {
  title: string;
  titles: Title[];
  href?: string;
  limit?: number;
}

/** Fileira horizontal de pôsteres, com link "Ver tudo" para a categoria. */
export function Row({ title, titles, href, limit = 20 }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  if (titles.length === 0) return null;
  const shown = titles.slice(0, limit);

  const scroll = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="group/row animate-fade-up" aria-label={title}>
      <div className="mb-3 flex items-end justify-between gap-3 px-4">
        <h2 className="text-lg font-bold sm:text-xl">
          {href ? (
            <Link href={href} className="group/link inline-flex items-center gap-2 hover:text-accent">
              {title}
              <span className="text-sm font-medium text-mute group-hover/link:text-accent">{titles.length}</span>
            </Link>
          ) : (
            title
          )}
        </h2>
        <div className="flex items-center gap-1">
          <ArrowButton dir={-1} onClick={() => scroll(-1)} />
          <ArrowButton dir={1} onClick={() => scroll(1)} />
          {href && (
            <Link href={href} className="ml-2 whitespace-nowrap text-sm font-semibold text-accent hover:underline">
              Ver tudo →
            </Link>
          )}
        </div>
      </div>
      <div ref={scroller} className="flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {shown.map((t) => (
          <PosterCard key={t.id} title={t} />
        ))}
        {href && titles.length > shown.length && (
          <Link
            href={href}
            className="flex aspect-[2/3] w-32 shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-sm font-semibold text-mute hover:border-accent hover:text-accent sm:w-40 lg:w-44"
          >
            <span className="text-2xl">→</span>
            +{titles.length - shown.length} títulos
          </Link>
        )}
      </div>
    </section>
  );
}

function ArrowButton({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={-1}
      aria-hidden
      className="hidden h-8 w-8 items-center justify-center rounded-full border border-line text-mute opacity-0 transition hover:border-accent hover:text-accent group-hover/row:opacity-100 md:flex"
    >
      {dir === 1 ? "›" : "‹"}
    </button>
  );
}
