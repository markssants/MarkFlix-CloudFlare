import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";

// Layout compartilhado: mantém login, navbar e a assinatura da biblioteca entre as páginas.
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
