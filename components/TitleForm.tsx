"use client";

import { useState, type FormEvent } from "react";
import { ChipPicker } from "./ChipPicker";
import { Modal } from "./Modal";
import { isTmdbEnabled, searchTmdb, type TmdbResult } from "@/lib/tmdb";
import {
  GENRES,
  PLATFORMS,
  PRIORITY_LABEL,
  STATUS_LABEL,
  emptyTitle,
  type Priority,
  type Title,
  type TitleInput,
  type TitleStatus,
  type TitleType,
  type UserList,
} from "@/types/title";

interface Props {
  open: boolean;
  editing: Title | null;
  onClose: () => void;
  onSave: (data: TitleInput) => Promise<void>;
  /** Títulos já cadastrados, para sugerir gêneros e plataformas usados. */
  titles: Title[];
  lists?: UserList[];
  /** Valores iniciais para um título novo (ex.: gênero da categoria aberta). */
  preset?: Partial<TitleInput>;
}

/** Valores distintos de um campo, do mais usado para o menos usado. */
function usedValues(titles: Title[], key: "genre" | "platform") {
  const count = new Map<string, number>();
  titles.forEach((t) => t[key] && count.set(t[key], (count.get(t[key]) ?? 0) + 1));
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR")).map(([v]) => v);
}

type Errors = Partial<Record<"name" | "year" | "rating" | "posterUrl" | "season" | "episode", string>>;

export function TitleForm({ open, editing, onClose, onSave, titles, lists, preset }: Props) {
  return (
    <Modal open={open} title={editing ? "Editar título" : "Novo título"} onClose={onClose} wide>
      {open && <FormBody key={editing?.id ?? "novo"} editing={editing} onClose={onClose} onSave={onSave} titles={titles} lists={lists} preset={preset} />}
    </Modal>
  );
}

function FormBody({ editing, onClose, onSave, titles, lists = [], preset }: Omit<Props, "open">) {
  const [data, setData] = useState<TitleInput>(() => {
    if (!editing) return { ...emptyTitle(), ...preset };
    const copy: Partial<Title> = { ...editing };
    delete copy.id;
    delete copy.createdAt;
    delete copy.updatedAt;
    return { ...(copy as TitleInput), listIds: editing.listIds ?? [] };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [results, setResults] = useState<TmdbResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [tmdbMsg, setTmdbMsg] = useState("");

  const set = <K extends keyof TitleInput>(key: K, value: TitleInput[K]) => setData((d) => ({ ...d, [key]: value }));
  const numOrNull = (v: string) => (v === "" ? null : Number(v));

  function validate(): Errors {
    const e: Errors = {};
    if (!data.name.trim()) e.name = "Informe o nome do título.";
    if (data.year !== null && (!Number.isInteger(data.year) || data.year < 1888 || data.year > new Date().getFullYear() + 10))
      e.year = "Informe um ano válido.";
    if (data.rating !== null && (data.rating < 0 || data.rating > 10)) e.rating = "A nota deve estar entre 0 e 10.";
    if (data.posterUrl && !/^https?:\/\/\S+$/i.test(data.posterUrl)) e.posterUrl = "Use um link começando com http:// ou https://.";
    if (data.type === "serie") {
      if (data.season !== null && (!Number.isInteger(data.season) || data.season < 1)) e.season = "Temporada inválida.";
      if (data.episode !== null && (!Number.isInteger(data.episode) || data.episode < 1)) e.episode = "Episódio inválido.";
    }
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setFormError("");
    try {
      await onSave({
        ...data,
        name: data.name.trim(),
        season: data.type === "serie" ? data.season : null,
        episode: data.type === "serie" ? data.episode : null,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Não foi possível salvar.");
      setBusy(false);
    }
  }

  async function lookup() {
    if (!data.name.trim()) {
      setTmdbMsg("Digite o nome antes de buscar.");
      return;
    }
    setSearching(true);
    setTmdbMsg("");
    try {
      const r = await searchTmdb(data.name.trim());
      setResults(r);
      if (!r.length) setTmdbMsg("Nada encontrado no TMDB.");
    } catch (err) {
      setTmdbMsg(err instanceof Error ? err.message : "Erro na busca.");
    } finally {
      setSearching(false);
    }
  }

  function pick(r: TmdbResult) {
    setData((d) => ({ ...d, name: r.name, type: r.type, year: r.year ?? d.year, posterUrl: r.posterUrl || d.posterUrl, synopsis: r.synopsis || d.synopsis }));
    setResults([]);
  }

  const isSerie = data.type === "serie";

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="f-name" className="label">Nome *</label>
        <div className="flex gap-2">
          <input id="f-name" className="input" value={data.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} autoFocus />
          {isTmdbEnabled && (
            <button type="button" className="btn-ghost shrink-0" onClick={lookup} disabled={searching}>
              {searching ? "Buscando…" : "Buscar no TMDB"}
            </button>
          )}
        </div>
        {errors.name && <p id="e-name" className="error">{errors.name}</p>}
        {tmdbMsg && <p className="mt-1 text-sm text-mute">{tmdbMsg}</p>}
        {results.length > 0 && (
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
            {results.map((r) => (
              <li key={`${r.type}-${r.id}`}>
                <button type="button" onClick={() => pick(r)} className="flex w-full items-center gap-3 p-2 text-left hover:bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.posterUrl ? <img src={r.posterUrl} alt="" className="h-14 w-10 rounded object-cover" /> : <span className="h-14 w-10 rounded bg-card" />}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{r.name}</span>
                    <span className="text-sm text-mute">{r.type === "serie" ? "Série" : "Filme"}{r.year ? ` · ${r.year}` : ""}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label htmlFor="f-type" className="label">Tipo</label>
        <select id="f-type" className="input" value={data.type} onChange={(e) => set("type", e.target.value as TitleType)}>
          <option value="filme">Filme</option>
          <option value="serie">Série</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-year" className="label">Ano</label>
        <input id="f-year" type="number" inputMode="numeric" className="input" value={data.year ?? ""} onChange={(e) => set("year", numOrNull(e.target.value))} aria-invalid={!!errors.year} />
        {errors.year && <p className="error">{errors.year}</p>}
      </div>

      <div className="sm:col-span-2">
        <ChipPicker id="f-genre" label="Gênero" placeholder="Clique para escolher ou digite um novo" value={data.genre} onChange={(v) => set("genre", v)} used={usedValues(titles, "genre")} usedLabel="Seus gêneros" suggestions={GENRES} />
      </div>

      <div className="sm:col-span-2">
        <ChipPicker id="f-platform" label="Plataforma" placeholder="Clique para escolher ou digite uma nova" value={data.platform} onChange={(v) => set("platform", v)} used={usedValues(titles, "platform")} usedLabel="Suas plataformas" suggestions={PLATFORMS} />
      </div>

      {lists.length > 0 && (
        <fieldset className="sm:col-span-2">
          <legend className="label">Listas</legend>
          <div className="flex flex-wrap gap-2">
            {lists.map((l) => {
              const on = data.listIds.includes(l.id);
              return (
                <label key={l.id} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-accent bg-accent text-white" : "border-line text-mute hover:border-accent/60 hover:text-ink"}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => set("listIds", on ? data.listIds.filter((x) => x !== l.id) : [...data.listIds, l.id])} />
                  {l.name}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="f-status" className="label">Status</label>
        <select id="f-status" className="input" value={data.status} onChange={(e) => set("status", e.target.value as TitleStatus)}>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="f-priority" className="label">Prioridade</label>
        <select id="f-priority" className="input" value={data.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
          {Object.entries(PRIORITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {isSerie && (
        <>
          <div>
            <label htmlFor="f-season" className="label">Temporada atual</label>
            <input id="f-season" type="number" inputMode="numeric" min={1} className="input" value={data.season ?? ""} onChange={(e) => set("season", numOrNull(e.target.value))} aria-invalid={!!errors.season} />
            {errors.season && <p className="error">{errors.season}</p>}
          </div>
          <div>
            <label htmlFor="f-episode" className="label">Episódio atual</label>
            <input id="f-episode" type="number" inputMode="numeric" min={1} className="input" value={data.episode ?? ""} onChange={(e) => set("episode", numOrNull(e.target.value))} aria-invalid={!!errors.episode} />
            {errors.episode && <p className="error">{errors.episode}</p>}
          </div>
        </>
      )}

      <div>
        <label htmlFor="f-rating" className="label">Nota (0 a 10)</label>
        <input id="f-rating" type="number" step="0.5" min={0} max={10} inputMode="decimal" className="input" value={data.rating ?? ""} onChange={(e) => set("rating", numOrNull(e.target.value))} aria-invalid={!!errors.rating} />
        {errors.rating && <p className="error">{errors.rating}</p>}
      </div>

      <div className={isSerie ? "" : "sm:col-span-1"}>
        <label htmlFor="f-poster" className="label">Link do pôster (opcional)</label>
        <input id="f-poster" type="url" className="input" placeholder="https://…" value={data.posterUrl} onChange={(e) => set("posterUrl", e.target.value)} aria-invalid={!!errors.posterUrl} />
        {errors.posterUrl && <p className="error">{errors.posterUrl}</p>}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="f-notes" className="label">Observações</label>
        <textarea id="f-notes" rows={3} className="input resize-y" value={data.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>

      {data.synopsis && (
        <div className="sm:col-span-2">
          <label htmlFor="f-syn" className="label">Sinopse</label>
          <textarea id="f-syn" rows={3} className="input resize-y" value={data.synopsis} onChange={(e) => set("synopsis", e.target.value)} />
        </div>
      )}

      {formError && <p className="error sm:col-span-2" role="alert">{formError}</p>}

      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Salvando…" : editing ? "Salvar alterações" : "Adicionar"}</button>
      </div>
    </form>
  );
}
