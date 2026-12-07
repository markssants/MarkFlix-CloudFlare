"use client";

import { useLibrary } from "./LibraryProvider";
import { TitleCard } from "./TitleCard";
import type { Title } from "@/types/title";

export function TitleGrid({ titles }: { titles: Title[] }) {
  const { edit, remove, watch } = useLibrary();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {titles.map((t, i) => (
        <TitleCard key={t.id} title={t} index={i} onEdit={edit} onDelete={remove} onWatched={watch} />
      ))}
    </div>
  );
}
