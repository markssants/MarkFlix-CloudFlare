export function ConfigWarning() {
  return (
    <div className="mx-auto my-10 max-w-lg rounded-2xl border border-accent bg-card p-6 text-sm" role="alert">
      <h2 className="mb-2 text-lg font-bold text-accent">Firebase não configurado</h2>
      <p className="text-mute">
        Copie <code className="rounded bg-surface px-1">.env.example</code> para <code className="rounded bg-surface px-1">.env.local</code>, preencha as
        credenciais do seu projeto Firebase e reinicie o servidor (<code className="rounded bg-surface px-1">npm run dev</code>). Veja o README.
      </p>
    </div>
  );
}
