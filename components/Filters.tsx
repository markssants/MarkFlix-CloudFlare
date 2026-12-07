"use client";

import { useState } from "react";
import { PRIORITY_LABEL, PRIORITY_WEIGHT, STATUS_LABEL, type Title } from "@/types/title";

export interface FilterState {
  search: string;
  type: string;
  status: string;
  genre: string;
  platform: string;
  priority: string;
  sort: "recentes" | "nota" | "nome" | "prioridade";
}

type FilterKey = "type" | "status" | "genre" | "platform" | "priority";

export const defaultFilters: FilterState = { search: "", type: "", status: "", genre: "", platform: "", priority: "", sort: "recentes" };

export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function applyFilters(titles: Title[], f: FilterState): Title[] {
  const q = norm(f.search.trim());
  const list = titles.filter(
    (t) =>
      (!q || norm(t.name).includes(q)) &&
      (!f.type || t.type === f.type) &&
      (!f.status || t.status === f.status) &&
      (!f.genre || t.genre === f.genre) &&
      (!f.platform || t.platform === f.platform) &&
      (!f.priority || t.priority === f.priority),
  );
  const sorters: Record<FilterState["sort"], (a: Title, b: Title) => number> = {
    recentes: (a, b) => b.createdAt - a.createdAt,
    nota: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
    nome: (a, b) => a.name.localeCompare(b.name, "pt-BR"),
    prioridade: (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority],
  };
  return list.sort(sorters[f.sort]);
}

interface Props {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  titles: Title[];
  /** Filtros que não fazem sentido na página atual (ex.: gênero dentro da categoria de um gênero). */
  hide?: FilterKey[];
}

export function Filters({ filters, onChange, titles, hide = [] }: Props) {
  const [open, setOpen] = useState(false);
  const genres = [...new Set(titles.map((t) => t.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const platforms = [...new Set(titles.map((t) => t.platform).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const show = (k: FilterKey) => !hide.includes(k);
  const active = (["type", "status", "genre", "platform", "priority"] as FilterKey[]).filter((k) => show(k) && filters[k]).length;
  const dirty = JSON.stringify(filters) !== JSON.stringify(defaultFilters);

  return (
    <section aria-label="Busca e filtros" className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="min-w-[12rem] flex-1">
          <label htmlFor="busca" className="sr-only">Buscar por nome</label>
          <input id="busca" type="search" placeholder="Buscar por nome…" className="input" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        </div>
        <div>
          <label htmlFor="f-ord" className="sr-only">Ordenar por</label>
          <select id="f-ord" className="input" value={filters.sort} onChange={(e) => set({ sort: e.target.value as FilterState["sort"] })}>
            <option value="recentes">Mais recentes</option>
            <option value="nota">Maior nota</option>
            <option value="nome">Nome (A–Z)</option>
            <option value="prioridade">Prioridade</option>
          </select>
        </div>
        <button type="button" className={`btn-ghost ${open || active ? "!border-accent/60" : ""}`} aria-expanded={open} aria-controls="painel-filtros" onClick={() => setOpen((o) => !o)}>
          Filtros{active > 0 && <span className="rounded-full bg-accent px-1.5 text-xs font-bold text-white">{active}</span>}
        </button>
      </div>

      {open && (
        <div id="painel-filtros" className="grid animate-fade-up grid-cols-2 gap-2 rounded-2xl border border-line bg-card p-3 sm:grid-cols-3 lg:grid-cols-5">
          {show("type") && <Select id="f-tipo" label="Tipo" value={filters.type} onChange={(v) => set({ type: v })} options={[["filme", "Filme"], ["serie", "Série"]]} />}
          {show("status") && <Select id="f-status" label="Status" value={filters.status} onChange={(v) => set({ status: v })} options={Object.entries(STATUS_LABEL)} />}
          {show("genre") && <Select id="f-genero" label="Gênero" value={filters.genre} onChange={(v) => set({ genre: v })} options={genres.map((g) => [g, g])} />}
          {show("platform") && <Select id="f-plat" label="Plataforma" value={filters.platform} onChange={(v) => set({ platform: v })} options={platforms.map((p) => [p, p])} />}
          {show("priority") && <Select id="f-prio" label="Prioridade" value={filters.priority} onChange={(v) => set({ priority: v })} options={Object.entries(PRIORITY_LABEL)} />}
        </div>
      )}

      {dirty && (
        <button type="button" className="text-sm text-accent underline-offset-2 hover:underline" onClick={() => onChange(defaultFilters)}>Limpar filtros</button>
      )}
    </section>
  );
}

function Select({ id, label, value, onChange, options }: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[][] }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todos</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
