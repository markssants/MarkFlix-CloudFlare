"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryTiles } from "@/components/CategoryTiles";
import { EmptyState } from "@/components/EmptyState";
import { norm } from "@/components/Filters";
import { Hero } from "@/components/Hero";
import { useLibrary } from "@/components/LibraryProvider";
import { Row } from "@/components/Row";
import { Spinner } from "@/components/Spinner";
import { TitleGrid } from "@/components/TitleGrid";
import { makeCategory } from "@/lib/categories";
import { PRIORITY_WEIGHT, type Title } from "@/types/title";

export default function HomePage() {
  return <Home />;
}

const recent = (a: Title, b: Title) => b.createdAt - a.createdAt;

function Home() {
  const { user, titles, loading, loadError, openNew, edit } = useLibrary();
  const [search, setSearch] = useState("");
  const firstName = (user.displayName ?? user.email ?? "").split(/[ @]/)[0] || "por aqui";

  const rows = useMemo(() => {
    const sorted = [...titles].sort(recent);
    const pending = sorted.filter((t) => t.status !== "assistido");
    const href = (k: Parameters<typeof makeCategory>[0], v?: string) => makeCategory(k, v)?.href;

    // Gêneros com mais títulos pendentes ganham uma fileira própria.
    const genreCount = new Map<string, number>();
    pending.forEach((t) => t.genre && genreCount.set(t.genre, (genreCount.get(t.genre) ?? 0) + 1));
    const topGenres = [...genreCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g]) => g);

    return [
      { key: "assistindo", title: "Continue assistindo", items: sorted.filter((t) => t.status === "assistindo"), href: href("status", "assistindo") },
      {
        key: "prioridade",
        title: "Prioridade alta",
        items: pending.filter((t) => t.priority === "alta" && t.status === "quero"),
        href: undefined,
      },
      { key: "recentes", title: "Adicionados recentemente", items: pending.filter((t) => t.status === "quero"), href: href("status", "quero") },
      ...topGenres.map((g) => ({ key: `g-${g}`, title: g, items: pending.filter((t) => t.genre === g), href: href("genero", g) })),
      { key: "assistidos", title: "Já assistidos", items: sorted.filter((t) => t.status === "assistido").sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1)), href: href("status", "assistido") },
    ].filter((r) => r.items.length > 0);
  }, [titles]);

  const results = useMemo(() => {
    const q = norm(search.trim());
    if (!q) return null;
    return titles.filter((t) => norm(t.name).includes(q)).sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || recent(a, b));
  }, [titles, search]);

  return (
    <>
      <Hero titles={titles} name={firstName} onAdd={openNew} onOpen={edit} />

      {loading ? (
        <Spinner />
      ) : loadError ? (
        <p className="mx-auto max-w-7xl rounded-2xl border border-accent p-6 text-center text-accent-soft" role="alert">{loadError}</p>
      ) : titles.length === 0 ? (
        <div className="mx-auto max-w-7xl px-4">
          <EmptyState title="Sua lista está vazia" text="Adicione o primeiro filme ou série que você quer assistir." action={<button type="button" className="btn-primary" onClick={openNew}>+ Adicionar título</button>} />
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="px-4">
            <label htmlFor="busca-home" className="sr-only">Buscar na sua biblioteca</label>
            <input id="busca-home" type="search" placeholder="Buscar na sua biblioteca…" className="input max-w-xl" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {results ? (
            <div className="px-4">
              <p className="mb-3 text-sm text-mute" aria-live="polite">{results.length} {results.length === 1 ? "resultado" : "resultados"} para “{search.trim()}”</p>
              {results.length ? <TitleGrid titles={results} /> : <EmptyState title="Nada encontrado" text="Tente outro nome ou explore as categorias abaixo." action={<button type="button" className="btn-ghost" onClick={() => setSearch("")}>Limpar busca</button>} />}
            </div>
          ) : (
            rows.map((r) => <Row key={r.key} title={r.title} titles={r.items} href={r.href} />)
          )}

          <section className="px-4" aria-labelledby="explorar">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 id="explorar" className="text-xl font-bold sm:text-2xl">Explorar categorias</h2>
              <Link href="/categorias" className="text-sm font-semibold text-accent hover:underline">Todas →</Link>
            </div>
            <CategoryTiles titles={titles} compact />
          </section>
        </div>
      )}
    </>
  );
}
