"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ListNameDialog } from "@/components/ListNameDialog";
import { useLibrary } from "@/components/LibraryProvider";
import { Spinner } from "@/components/Spinner";

export default function ListsPage() {
  const { titles, lists, loading, createList } = useLibrary();
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  const tile = "group relative isolate flex h-28 items-end overflow-hidden rounded-2xl border border-line bg-card p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-xl hover:shadow-black/30";
  const count = (n: number) => `${n} ${n === 1 ? "título" : "títulos"}`;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">Minha lista</h1>
          <p className="mt-1 text-mute">Veja tudo ou organize seus títulos em listas personalizadas.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}>+ Nova lista</button>
      </header>

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <Link href="/categoria?slug=todos" className={tile}>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-accent/30" />
            <div>
              <div className="text-lg font-bold text-white">Todos</div>
              <div className="text-xs text-white/70">{count(titles.length)}</div>
            </div>
          </Link>
          {lists.map((l) => {
            const inList = titles.filter((t) => t.listIds.includes(l.id));
            const poster = inList.find((t) => t.posterUrl)?.posterUrl;
            return (
              <Link key={l.id} href={`/categoria?slug=lista/${encodeURIComponent(l.id)}`} className={tile}>
                {poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={poster} alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40 transition duration-500 group-hover:scale-110" />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-accent/20" />
                <div className="min-w-0">
                  <div className="truncate text-lg font-bold text-white">{l.name}</div>
                  <div className="text-xs text-white/70">{count(inList.length)}</div>
                </div>
              </Link>
            );
          })}
          <button type="button" onClick={() => setCreating(true)} className="flex h-28 items-center justify-center rounded-2xl border border-dashed border-line text-mute transition hover:border-accent/60 hover:text-ink">
            + Criar nova lista
          </button>
        </div>
      )}

      <ListNameDialog
        open={creating}
        title="Nova lista"
        onClose={() => setCreating(false)}
        onSubmit={async (name) => {
          const id = await createList(name);
          setCreating(false);
          router.push(`/categoria?slug=lista/${encodeURIComponent(id)}`);
        }}
      />
    </div>
  );
}
