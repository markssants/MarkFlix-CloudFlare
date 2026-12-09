"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useLibrary } from "./LibraryProvider";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/", label: "Início", active: (p: string) => p === "/" },
  { href: "/categorias", label: "Categorias", active: (p: string) => p.startsWith("/categoria") },
  { href: "/listas", label: "Minha lista", active: (p: string) => p.startsWith("/listas") },
];

export function Navbar() {
  const { user, signOut } = useAuth();
  const { openNew } = useLibrary();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 items-center gap-6">
          <Link href="/" aria-label="Início"><Logo /></Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 sm:flex">
            {LINKS.map((l) => (
              <NavLink key={l.href} href={l.href} active={l.active(pathname)}>{l.label}</NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {user?.email && <span className="hidden max-w-[14rem] truncate text-sm text-mute lg:block">{user.email}</span>}
          <button type="button" className="btn-primary hidden !py-2 text-sm sm:inline-flex" onClick={openNew}>+ Adicionar</button>
          <ThemeToggle />
          <button type="button" className="btn-ghost !py-2 text-sm" onClick={() => signOut()}>Sair</button>
        </div>
      </div>
      <nav aria-label="Principal (celular)" className="flex gap-1 overflow-x-auto px-4 pb-2 sm:hidden">
        {LINKS.map((l) => (
          <NavLink key={l.href} href={l.href} active={l.active(pathname)}>{l.label}</NavLink>
        ))}
      </nav>
    </header>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${active ? "bg-card text-ink" : "text-mute hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
