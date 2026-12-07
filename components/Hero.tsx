import Link from "next/link";
import type { Title } from "@/types/title";

interface Props {
  titles: Title[];
  name: string;
  onAdd: () => void;
  onOpen: (t: Title) => void;
}

export function Hero({ titles, name, onAdd, onOpen }: Props) {
  const pending = titles.filter((t) => t.status !== "assistido");
  const highlight = pending.find((t) => t.status === "assistindo") ?? [...pending].sort((a, b) => b.createdAt - a.createdAt)[0];
  const bg = highlight?.posterUrl;

  const total = titles.length;
  const watched = total - pending.length;
  const pct = total ? Math.round((watched / total) * 100) : 0;

  return (
    <section className="relative isolate overflow-hidden">
      {bg && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg} alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-30 blur-md" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-surface via-surface/85 to-accent/25" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-surface to-transparent" />
      <div className="mx-auto flex max-w-7xl animate-fade-up items-center gap-8 px-4 py-10 sm:py-14">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Olá, {name}</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-black leading-tight sm:text-5xl">
            {highlight ? (
              <>
                {highlight.status === "assistindo" ? "Continue assistindo: " : "Que tal assistir "}
                <span className="text-accent">{highlight.name}</span>
                {highlight.status === "assistindo" ? "" : "?"}
              </>
            ) : (
              "Sua biblioteca pessoal de filmes e séries"
            )}
          </h1>
          <p className="mt-3 line-clamp-3 max-w-xl text-mute">
            {highlight?.synopsis || (highlight ? "Está na sua lista esperando a hora certa." : "Cadastre o que você quer assistir e acompanhe tudo em um só lugar.")}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {highlight ? (
              <button type="button" onClick={() => onOpen(highlight)} className="btn-primary">Ver detalhes</button>
            ) : (
              <button type="button" onClick={onAdd} className="btn-primary">+ Adicionar título</button>
            )}
            {total > 0 && <Link href="/categoria?slug=todos" className="btn-ghost">Minha lista</Link>}
          </div>

          {total > 0 && (
            <div className="mt-8 max-w-md">
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <span><strong className="text-ink">{total}</strong> <span className="text-mute">na lista</span></span>
                <span><strong className="text-accent">{watched}</strong> <span className="text-mute">assistidos</span></span>
                <span><strong className="text-ink">{pending.length}</strong> <span className="text-mute">faltam</span></span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso da lista: ${pct}%`}>
                <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}
        </div>

        {bg && (
          <button type="button" onClick={() => highlight && onOpen(highlight)} className="hidden w-44 shrink-0 rotate-2 overflow-hidden rounded-2xl border border-line shadow-2xl shadow-black/50 transition hover:rotate-0 md:block lg:w-52" aria-label={`Abrir ${highlight?.name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bg} alt="" className="aspect-[2/3] w-full object-cover" />
          </button>
        )}
      </div>
    </section>
  );
}
