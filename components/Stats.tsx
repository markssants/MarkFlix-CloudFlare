import type { Title } from "@/types/title";

export function Stats({ titles }: { titles: Title[] }) {
  const total = titles.length;
  const watched = titles.filter((t) => t.status === "assistido").length;
  const watching = titles.filter((t) => t.status === "assistindo").length;
  const missing = total - watched;

  const counts = new Map<string, number>();
  titles.forEach((t) => t.genre && counts.set(t.genre, (counts.get(t.genre) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const max = top[0]?.[1] ?? 1;
  const pct = total ? Math.round((watched / total) * 100) : 0;

  return (
    <section aria-label="Estatísticas" className="grid gap-3 lg:grid-cols-[2fr_1fr]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Cadastrados" value={total} />
        <Stat label="Assistidos" value={watched} accent />
        <Stat label="Assistindo" value={watching} />
        <Stat label="Faltam" value={missing} />
        <div className="col-span-2 sm:col-span-4">
          <div className="flex justify-between text-xs text-mute"><span>Progresso</span><span>{pct}%</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-card" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da lista">
            <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4">
        <h3 className="mb-3 text-sm font-bold">Gêneros mais frequentes</h3>
        {top.length === 0 ? (
          <p className="text-sm text-mute">Cadastre títulos com gênero para ver o ranking.</p>
        ) : (
          <ul className="space-y-2">
            {top.map(([g, n]) => (
              <li key={g} className="text-sm">
                <div className="flex justify-between"><span>{g}</span><span className="text-mute">{n}</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-accent" style={{ width: `${(n / max) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className={`text-3xl font-black ${accent ? "text-accent" : ""}`}>{value}</div>
      <div className="text-xs text-mute">{label}</div>
    </div>
  );
}
