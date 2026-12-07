"use client";

import Link from "next/link";
import { buildCategoryGroups } from "@/lib/categories";
import type { Title } from "@/types/title";

/** Grade de "portas de entrada" para cada categoria da biblioteca. */
export function CategoryTiles({ titles, compact = false }: { titles: Title[]; compact?: boolean }) {
  const groups = buildCategoryGroups(titles);
  if (groups.length === 0) return null;

  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.kind} aria-label={g.label}>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-mute">{g.label}</h3>
          <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
            {g.items.map(({ category, count, poster }) => (
              <Link
                key={category.href}
                href={category.href}
                className="group relative isolate flex h-24 items-end overflow-hidden rounded-2xl border border-line bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-xl hover:shadow-black/30 sm:h-28"
              >
                {poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={poster} alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-110 group-hover:opacity-55" />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-accent/20" />
                <div className="min-w-0">
                  <div className="truncate text-base font-bold text-white sm:text-lg">{category.label}</div>
                  <div className="text-xs text-white/70">{count} {count === 1 ? "título" : "títulos"}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
