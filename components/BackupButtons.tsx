"use client";

import { useRef } from "react";
import { buildBackup } from "@/lib/titles-service";
import type { Title } from "@/types/title";

interface Props {
  titles: Title[];
  onImport: (text: string) => Promise<void>;
}

export function BackupButtons({ titles, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null);

  function exportJson() {
    const blob = new Blob([JSON.stringify(buildBackup(titles), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `markflix-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onFile(file?: File) {
    if (!file) return;
    await onImport(await file.text());
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex gap-2">
      <button type="button" className="btn-ghost text-sm" onClick={exportJson} disabled={titles.length === 0}>Exportar JSON</button>
      <button type="button" className="btn-ghost text-sm" onClick={() => input.current?.click()}>Importar JSON</button>
      <input ref={input} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Selecionar arquivo de backup" onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}
