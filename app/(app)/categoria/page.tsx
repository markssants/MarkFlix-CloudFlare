"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BackupButtons } from "@/components/BackupButtons";
import { EmptyState } from "@/components/EmptyState";
import { Filters, applyFilters, defaultFilters, type FilterState } from "@/components/Filters";
import { useLibrary } from "@/components/LibraryProvider";
import { ListNameDialog } from "@/components/ListNameDialog";
import { Modal } from "@/components/Modal";
import { Spinner } from "@/components/Spinner";
import { Stats } from "@/components/Stats";
import { TitleGrid } from "@/components/TitleGrid";
import type { TitleInput, TitleStatus, TitleType } from "@/types/title";
import { KIND_LABEL, buildCategoryGroups, categoryFromSlug, type Category, type CategoryKind } from "@/lib/categories";

function CategoryContent() {
  const searchParams = useSearchParams();
  const rawSlug = searchParams.get("slug") ?? "";
  const slug = rawSlug ? rawSlug.split("/").filter(Boolean) : [];
  const { lists, loading } = useLibrary();
  const category = categoryFromSlug(slug, lists);
  if (!category && slug[0] === "lista" && loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  return category ? <CategoryView key={category.href} category={category} /> : <NotFound />;
}

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Spinner /></div>}>
      <CategoryContent />
    </Suspense>
  );
}

const HIDE: Record<CategoryKind, ("type" | "status" | "genre" | "platform")[]> = {
  todos: [],
  lista: [],
  tipo: ["type"],
  status: ["status"],
  genero: ["genre"],
  plataforma: ["platform"],
};

/** O que já vem preenchido ao adicionar um título dentro da categoria. */
function presetFor(kind: CategoryKind, value: string): Partial<TitleInput> | undefined {
  switch (kind) {
    case "genero":
      return { genre: value };
    case "plataforma":
      return { platform: value };
    case "tipo":
      return { type: value as TitleType };
    case "status":
      return { status: value as TitleStatus };
    case "lista":
      return { listIds: [value] };
    default:
      return undefined;
  }
}

function CategoryView({ category }: { category: Category }) {
  const { titles, loading, loadError, openNew, setNewPreset, importFile, renameList, removeList } = useLibrary();
  const router = useRouter();
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Enquanto esta página estiver aberta, todo "+ Adicionar" já vem com a categoria preenchida.
  const { kind, value } = category;
  useEffect(() => {
    setNewPreset(presetFor(kind, value));
    return () => setNewPreset(undefined);
  }, [kind, value, setNewPreset]);

  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const inCategory = useMemo(() => titles.filter(category.match), [titles, category]);
  const visible = useMemo(() => applyFilters(inCategory, filters), [inCategory, filters]);
  const siblings = useMemo(() => buildCategoryGroups(titles).find((g) => g.kind === category.kind)?.items ?? [], [titles, category.kind]);
  const isAll = category.kind === "todos";
  const isList = category.kind === "lista";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:py-8">
      <nav aria-label="Trilha" className="text-sm text-mute">
        <Link href="/" className="hover:text-ink">Início</Link>
        <span className="mx-2" aria-hidden>/</span>
        {isAll ? (
          <span className="text-ink">Minha lista</span>
        ) : isList ? (
          <>
            <Link href="/listas" className="hover:text-ink">Minha lista</Link>
            <span className="mx-2" aria-hidden>/</span>
            <span className="text-ink">{category.label}</span>
          </>
        ) : (
          <>
            <Link href="/categorias" className="hover:text-ink">Categorias</Link>
            <span className="mx-2" aria-hidden>/</span>
            <span className="text-ink">{category.label}</span>
          </>
        )}
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {!isAll && <p className="text-sm font-semibold uppercase tracking-widest text-accent">{KIND_LABEL[category.kind]}</p>}
          <h1 className="text-3xl font-black sm:text-4xl">{category.label}</h1>
          <p className="mt-1 text-mute">{inCategory.length} {inCategory.length === 1 ? "título" : "títulos"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAll && <BackupButtons titles={titles} onImport={importFile} />}
          {isList && <button type="button" className="btn-ghost" onClick={() => setRenaming(true)}>Renomear</button>}
          {isList && <button type="button" className="btn-ghost hover:!text-accent" onClick={() => setDeleting(true)}>Excluir lista</button>}
          {!isAll && <button type="button" className="btn-primary" onClick={openNew}>+ Adicionar em {category.label}</button>}
        </div>
      </header>

      {!isList && siblings.length > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {siblings.map(({ category: c, count }) => {
            const active = c.href === category.href;
            return (
              <Link
                key={c.href}
                href={c.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition ${active ? "border-accent bg-accent text-white" : "border-line text-mute hover:border-accent/60 hover:text-ink"}`}
              >
                {c.label} <span className={active ? "text-white/80" : "text-mute"}>{count}</span>
              </Link>
            );
          })}
        </div>
      )}

      <ListNameDialog open={renaming} title="Renomear lista" initial={category.label} onClose={() => setRenaming(false)} onSubmit={async (n) => { await renameList(category.value, n); setRenaming(false); }} />
      <Modal open={deleting} title="Excluir lista" onClose={() => setDeleting(false)}>
        <p className="text-mute">Excluir a lista <strong className="text-ink">{category.label}</strong>? Os títulos continuam na sua biblioteca.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={() => setDeleting(false)}>Cancelar</button>
          <button type="button" className="btn-primary" onClick={async () => { await removeList(category.value).catch(() => {}); setDeleting(false); router.push("/listas"); }}>Excluir</button>
        </div>
      </Modal>

      {isAll && inCategory.length > 0 && <Stats titles={titles} />}

      {loading ? (
        <Spinner />
      ) : loadError ? (
        <p className="rounded-2xl border border-accent p-6 text-center text-accent-soft" role="alert">{loadError}</p>
      ) : inCategory.length === 0 ? (
        <EmptyState
          title={isAll ? "Sua lista está vazia" : isList ? "Esta lista está vazia" : "Nada nesta categoria ainda"}
          text={isAll ? "Adicione o primeiro filme ou série que você quer assistir." : isList ? "Adicione títulos aqui ou escolha esta lista ao editar um título." : "Quando você cadastrar títulos aqui, eles aparecem nesta página."}
          action={<button type="button" className="btn-primary" onClick={openNew}>+ Adicionar título</button>}
        />
      ) : (
        <>
          <Filters filters={filters} onChange={setFilters} titles={inCategory} hide={HIDE[category.kind]} />
          {visible.length === 0 ? (
            <EmptyState title="Nenhum resultado" text="Nenhum título corresponde à busca ou aos filtros." action={<button type="button" className="btn-ghost" onClick={() => setFilters(defaultFilters)}>Limpar filtros</button>} />
          ) : (
            <>
              <p className="text-sm text-mute" aria-live="polite">{visible.length} {visible.length === 1 ? "título" : "títulos"}</p>
              <TitleGrid titles={visible} />
            </>
          )}
        </>
      )}
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <EmptyState title="Categoria não encontrada" text="Esse endereço não corresponde a nenhuma categoria." action={<Link href="/categorias" className="btn-primary">Ver categorias</Link>} />
    </div>
  );
}
