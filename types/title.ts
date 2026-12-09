export type TitleType = "filme" | "serie";
export type TitleStatus = "quero" | "assistindo" | "assistido";
export type Priority = "baixa" | "media" | "alta";

export interface TitleInput {
  name: string;
  type: TitleType;
  genre: string;
  year: number | null;
  platform: string;
  posterUrl: string;
  rating: number | null;
  notes: string;
  priority: Priority;
  status: TitleStatus;
  season: number | null;
  episode: number | null;
  synopsis: string;
  /** Ids das listas personalizadas às quais o título pertence. */
  listIds: string[];
}

export interface UserList {
  id: string;
  name: string;
  createdAt: number;
}

export interface Title extends TitleInput {
  id: string;
  createdAt: number;
  updatedAt: number;
}

export const TYPE_LABEL: Record<TitleType, string> = { filme: "Filme", serie: "Série" };
export const STATUS_LABEL: Record<TitleStatus, string> = {
  quero: "Quero assistir",
  assistindo: "Assistindo",
  assistido: "Assistido",
};
export const PRIORITY_LABEL: Record<Priority, string> = { baixa: "Baixa", media: "Média", alta: "Alta" };
export const PRIORITY_WEIGHT: Record<Priority, number> = { baixa: 1, media: 2, alta: 3 };

export const PLATFORMS = [
  "Netflix",
  "Prime Video",
  "Disney+",
  "Max",
  "Apple TV+",
  "Globoplay",
  "Paramount+",
  "Star+",
  "Crunchyroll",
  "YouTube",
  "Cinema",
  "Outra",
];

export const GENRES = [
  "Ação",
  "Animação",
  "Aventura",
  "Comédia",
  "Crime",
  "Documentário",
  "Drama",
  "Fantasia",
  "Ficção científica",
  "Romance",
  "Suspense",
  "Terror",
  "Outro",
];

export const emptyTitle = (): TitleInput => ({
  name: "",
  type: "filme",
  genre: "",
  year: null,
  platform: "",
  posterUrl: "",
  rating: null,
  notes: "",
  priority: "media",
  status: "quero",
  season: null,
  episode: null,
  synopsis: "",
  listIds: [],
});
