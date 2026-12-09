import { STATUS_LABEL, TYPE_LABEL, type Title, type TitleStatus, type TitleType, type UserList } from "@/types/title";

export type CategoryKind = "todos" | "lista" | "tipo" | "status" | "genero" | "plataforma";

export interface Category {
  kind: CategoryKind;
  value: string;
  label: string;
  href: string;
  match: (t: Title) => boolean;
}

export const KIND_LABEL: Record<CategoryKind, string> = {
  todos: "Minha lista",
  lista: "Lista",
  tipo: "Tipo",
  status: "Status",
  genero: "Gênero",
  plataforma: "Plataforma",
};

const href = (kind: CategoryKind, value = "") => (kind === "todos" ? "/categoria?slug=todos" : `/categoria?slug=${kind}/${encodeURIComponent(value)}`);

export function makeCategory(kind: CategoryKind, value = "", lists: UserList[] = []): Category | null {
  switch (kind) {
    case "lista": {
      const l = lists.find((x) => x.id === value);
      if (!l) return null;
      return { kind, value, label: l.name, href: href(kind, value), match: (t) => t.listIds.includes(value) };
    }
    case "todos":
      return { kind, value: "", label: "Minha lista completa", href: href(kind), match: () => true };
    case "tipo":
      if (!(value in TYPE_LABEL)) return null;
      return { kind, value, label: value === "filme" ? "Filmes" : "Séries", href: href(kind, value), match: (t) => t.type === value };
    case "status":
      if (!(value in STATUS_LABEL)) return null;
      return { kind, value, label: STATUS_LABEL[value as TitleStatus], href: href(kind, value), match: (t) => t.status === value };
    case "genero":
      if (!value) return null;
      return { kind, value, label: value, href: href(kind, value), match: (t) => t.genre === value };
    case "plataforma":
      if (!value) return null;
      return { kind, value, label: value, href: href(kind, value), match: (t) => t.platform === value };
    default:
      return null;
  }
}

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export function categoryFromSlug(slug: string[] | string | undefined, lists: UserList[] = []): Category | null {
  const parts = (Array.isArray(slug) ? slug : slug ? [slug] : []).map(safeDecode);
  const [kind, value = ""] = parts;
  if (!kind || parts.length > 2) return null;
  return makeCategory(kind as CategoryKind, value, lists);
}

export interface CategoryGroup {
  kind: CategoryKind;
  label: string;
  items: { category: Category; count: number; poster?: string }[];
}

const byName = (a: string, b: string) => a.localeCompare(b, "pt-BR");

/** Agrupa as categorias existentes na biblioteca (somente as que têm títulos). */
export function buildCategoryGroups(titles: Title[]): CategoryGroup[] {
  const item = (c: Category | null) => {
    if (!c) return null;
    const list = titles.filter(c.match);
    if (!list.length) return null;
    return { category: c, count: list.length, poster: list.find((t) => t.posterUrl)?.posterUrl };
  };
  const group = (kind: CategoryKind, values: string[]): CategoryGroup => ({
    kind,
    label: kind === "genero" ? "Gêneros" : kind === "plataforma" ? "Plataformas" : KIND_LABEL[kind],
    items: values.map((v) => item(makeCategory(kind, v))).filter((x): x is NonNullable<typeof x> => !!x),
  });

  const genres = [...new Set(titles.map((t) => t.genre).filter(Boolean))].sort(byName);
  const platforms = [...new Set(titles.map((t) => t.platform).filter(Boolean))].sort(byName);

  return [
    group("tipo", ["filme", "serie"] satisfies TitleType[]),
    group("status", ["assistindo", "quero", "assistido"] satisfies TitleStatus[]),
    group("genero", genres),
    group("plataforma", platforms),
  ].filter((g) => g.items.length > 0);
}
