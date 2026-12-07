import type { TitleType } from "@/types/title";

const KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
export const isTmdbEnabled = Boolean(KEY);

export interface TmdbResult {
  id: number;
  name: string;
  year: number | null;
  posterUrl: string;
  synopsis: string;
  type: TitleType;
}

interface RawResult {
  id: number;
  media_type: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
}

export async function searchTmdb(query: string): Promise<TmdbResult[]> {
  if (!KEY) return [];
  const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(KEY)}&language=pt-BR&include_adult=false&query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Não foi possível buscar no TMDB.");
  const data = (await res.json()) as { results?: RawResult[] };
  return (data.results ?? [])
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .slice(0, 6)
    .map((r) => {
      const date = r.release_date || r.first_air_date || "";
      return {
        id: r.id,
        name: r.title || r.name || "",
        year: date ? Number(date.slice(0, 4)) || null : null,
        posterUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : "",
        synopsis: r.overview ?? "",
        type: r.media_type === "tv" ? "serie" : "filme",
      };
    });
}
