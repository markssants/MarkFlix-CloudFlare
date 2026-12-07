"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ConfigWarning } from "@/components/ConfigWarning";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { firebaseErrorMessage } from "@/lib/firebase-errors";

export default function LoginPage() {
  const { user, loading, configured, signInGoogle, signInEmail, signUpEmail } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [user, loading, router]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(firebaseErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Informe um e-mail válido.");
    if (password.length < 6) return setError("A senha deve ter pelo menos 6 caracteres.");
    run(() => (mode === "entrar" ? signInEmail(email, password) : signUpEmail(email, password)));
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgb(229_9_20/0.25),transparent_60%)]" />
      <div className="absolute right-4 top-4"><ThemeToggle /></div>

      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <Logo className="text-5xl" />
          <p className="mt-2 text-mute">Sua biblioteca pessoal de filmes e séries</p>
        </div>

        {!configured ? (
          <ConfigWarning />
        ) : (
          <div className="rounded-2xl border border-line bg-card p-5 shadow-2xl">
            <button type="button" className="btn-ghost w-full" disabled={busy} onClick={() => run(signInGoogle)}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
                <path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
              Continuar com Google
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-mute"><span className="h-px flex-1 bg-line" />ou<span className="h-px flex-1 bg-line" /></div>

            <form onSubmit={submit} noValidate className="space-y-3">
              <div>
                <label htmlFor="email" className="label">E-mail</label>
                <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="senha" className="label">Senha</label>
                <input id="senha" type="password" autoComplete={mode === "entrar" ? "current-password" : "new-password"} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="submit" className="btn-primary w-full" disabled={busy}>
                {busy ? "Aguarde…" : mode === "entrar" ? "Entrar" : "Criar conta"}
              </button>
            </form>

            <button type="button" className="mt-4 w-full text-center text-sm text-mute hover:text-ink" onClick={() => { setMode(mode === "entrar" ? "criar" : "entrar"); setError(""); }}>
              {mode === "entrar" ? "Não tem conta? Criar conta" : "Já tem conta? Entrar"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
