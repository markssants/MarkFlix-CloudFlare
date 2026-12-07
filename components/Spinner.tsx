export function Spinner({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-mute" role="status">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
