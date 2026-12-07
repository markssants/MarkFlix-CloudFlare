"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { ConfigWarning } from "./ConfigWarning";
import { LibraryProvider } from "./LibraryProvider";
import { Navbar } from "./Navbar";
import { Spinner } from "./Spinner";

/** Protege a página (exige login), mostra a navbar e compartilha a biblioteca. */
export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (configured && !loading && !user) router.replace("/login");
  }, [configured, loading, user, router]);

  if (!configured) return <ConfigWarning />;
  if (loading || !user) return <Spinner label="Carregando sua biblioteca…" />;

  return (
    <LibraryProvider user={user}>
      <Navbar />
      <main className="pb-24 sm:pb-12">{children}</main>
    </LibraryProvider>
  );
}
