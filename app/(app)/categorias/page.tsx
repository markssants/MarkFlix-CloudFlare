"use client";

import Link from "next/link";
import { CategoryTiles } from "@/components/CategoryTiles";
import { EmptyState } from "@/components/EmptyState";
import { useLibrary } from "@/components/LibraryProvider";
import { Spinner } from "@/components/Spinner";

export default function CategoriesPage() {
  return <Categories />;
}

function Categories() {
  const { titles, loading, openNew } = useLibrary();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">Categorias</h1>
          <p className="mt-1 text-mute">Escolha uma categoria para ver todos os títulos dela.</p>
        </div>
        {titles.length > 0 && <Link href="/categoria?slug=todos" className="btn-ghost">Ver lista completa ({titles.length})</Link>}
      </header>
      {loading ? (
        <Spinner />
      ) : titles.length === 0 ? (
        <EmptyState title="Nenhuma categoria ainda" text="As categorias aparecem conforme você cadastra títulos com gênero e plataforma." action={<button type="button" className="btn-primary" onClick={openNew}>+ Adicionar título</button>} />
      ) : (
        <CategoryTiles titles={titles} />
      )}
    </div>
  );
}
