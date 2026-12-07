"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { norm } from "./Filters";

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  /** Valores já cadastrados pelo usuário (aparecem primeiro). */
  used: string[];
  /** Sugestões padrão (aparecem depois, sem repetir as já usadas). */
  suggestions: string[];
  usedLabel: string;
  placeholder?: string;
}

/** Campo de texto que, ao receber foco, lista as opções em chips para escolher com um clique. */
export function ChipPicker({ id, label, value, onChange, used, suggestions, usedLabel, placeholder }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const q = norm(query.trim());
  const matches = (o: string) => !q || norm(o).includes(q);
  const usedSet = new Set(used.map(norm));
  const mine = used.filter(matches);
  const others = suggestions.filter((s) => !usedSet.has(norm(s)) && matches(s));
  const first = mine[0] ?? others[0];
  const isNew = q !== "" && ![...used, ...suggestions].some((o) => norm(o) === q);

  const choose = (v: string) => {
    onChange(v);
    setQuery("");
    setOpen(false);
    input.current?.focus();
  };

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation(); // fecha só a lista, não o modal
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (q && first && !isNew) choose(first);
      else setOpen(false);
    }
  }

  return (
    <div
      ref={wrap}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input
          ref={input}
          id={id}
          className="input pr-9"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          aria-controls={`${id}-opcoes`}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {value && (
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose("")} className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-mute hover:bg-card hover:text-ink" aria-label={`Limpar ${label.toLowerCase()}`}>
            ✕
          </button>
        )}
      </div>

      {open && (
        <div id={`${id}-opcoes`} className="mt-2 animate-fade-up space-y-3 rounded-xl border border-line bg-card p-3">
          {mine.length > 0 && <Group title={usedLabel} options={mine} value={value} onPick={choose} strong />}
          {others.length > 0 && <Group title={mine.length ? "Outras sugestões" : "Sugestões"} options={others} value={value} onPick={choose} />}
          {isNew ? (
            <p className="text-xs text-mute">Novo: <strong className="text-ink">“{query.trim()}”</strong> será criado ao salvar.</p>
          ) : (
            mine.length + others.length === 0 && <p className="text-xs text-mute">Digite para criar um novo.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Group({ title, options, value, onPick, strong }: { title: string; options: string[]; value: string; onPick: (v: string) => void; strong?: boolean }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-mute">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const selected = norm(o) === norm(value);
          return (
            <button
              key={o}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(o)}
              aria-pressed={selected}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                selected ? "border-accent bg-accent text-white" : strong ? "border-line bg-surface font-medium text-ink hover:border-accent" : "border-dashed border-line text-mute hover:border-accent hover:text-ink"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
