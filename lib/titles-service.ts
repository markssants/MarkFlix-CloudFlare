import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  arrayRemove,
  getDocs,
  onSnapshot,
  query,
  where,
  updateDoc,
  writeBatch,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import { getDb } from "./firebase";
import type { Priority, Title, UserList, TitleInput, TitleStatus, TitleType } from "@/types/title";

const titlesCol = (uid: string) => collection(getDb(), "users", uid, "titles");
const titleDoc = (uid: string, id: string) => doc(getDb(), "users", uid, "titles", id);

function fromDoc(id: string, data: DocumentData): Title {
  return {
    id,
    name: data.name ?? "",
    type: data.type ?? "filme",
    genre: data.genre ?? "",
    year: data.year ?? null,
    platform: data.platform ?? "",
    posterUrl: data.posterUrl ?? "",
    rating: data.rating ?? null,
    notes: data.notes ?? "",
    priority: data.priority ?? "media",
    status: data.status ?? "quero",
    season: data.season ?? null,
    episode: data.episode ?? null,
    synopsis: data.synopsis ?? "",
    listIds: Array.isArray(data.listIds) ? data.listIds.filter((x: unknown) => typeof x === "string") : [],
    createdAt: data.createdAt ?? 0,
    updatedAt: data.updatedAt ?? 0,
  };
}

/** Escuta a lista de títulos do usuário em tempo real. */
export function subscribeTitles(
  uid: string,
  onData: (titles: Title[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  return onSnapshot(
    titlesCol(uid),
    (snap) => onData(snap.docs.map((d) => fromDoc(d.id, d.data()))),
    onError,
  );
}

export async function addTitle(uid: string, input: TitleInput): Promise<void> {
  const now = Date.now();
  await addDoc(titlesCol(uid), { ...input, createdAt: now, updatedAt: now });
}

export async function updateTitle(uid: string, id: string, input: Partial<TitleInput>): Promise<void> {
  await updateDoc(titleDoc(uid, id), { ...input, updatedAt: Date.now() });
}

export async function deleteTitle(uid: string, id: string): Promise<void> {
  await deleteDoc(titleDoc(uid, id));
}

export async function markAsWatched(uid: string, id: string, rating: number): Promise<void> {
  await updateTitle(uid, id, { status: "assistido", rating });
}

// ---------- Listas personalizadas ----------

const listsCol = (uid: string) => collection(getDb(), "users", uid, "lists");

export function subscribeLists(uid: string, onData: (lists: UserList[]) => void, onError: (error: unknown) => void): Unsubscribe {
  return onSnapshot(
    listsCol(uid),
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, name: String(d.data().name ?? ""), createdAt: Number(d.data().createdAt ?? 0) }))
          .sort((a, b) => a.createdAt - b.createdAt),
      ),
    onError,
  );
}

export async function addList(uid: string, name: string): Promise<string> {
  const ref = await addDoc(listsCol(uid), { name: name.trim(), createdAt: Date.now() });
  return ref.id;
}

export async function renameList(uid: string, id: string, name: string): Promise<void> {
  await updateDoc(doc(getDb(), "users", uid, "lists", id), { name: name.trim() });
}

/** Exclui a lista e a remove dos títulos (os títulos em si não são apagados). */
export async function deleteList(uid: string, id: string): Promise<void> {
  const snap = await getDocs(query(titlesCol(uid), where("listIds", "array-contains", id)));
  if (!snap.empty) {
    const batch = writeBatch(getDb());
    snap.docs.forEach((d) => batch.update(d.ref, { listIds: arrayRemove(id) }));
    await batch.commit();
  }
  await deleteDoc(doc(getDb(), "users", uid, "lists", id));
}

// ---------- Backup ----------

export interface BackupFile {
  app: "MarkFlix";
  version: 1;
  exportedAt: string;
  titles: TitleInput[];
}

export function buildBackup(titles: Title[]): BackupFile {
  return {
    app: "MarkFlix",
    version: 1,
    exportedAt: new Date().toISOString(),
    titles: titles.map((t) => {
      const copy: Partial<Title> = { ...t };
      delete copy.id;
      delete copy.createdAt;
      delete copy.updatedAt;
      delete copy.listIds;
      return copy as TitleInput;
    }),
  };
}

const TYPES: TitleType[] = ["filme", "serie"];
const STATUSES: TitleStatus[] = ["quero", "assistindo", "assistido"];
const PRIORITIES: Priority[] = ["baixa", "media", "alta"];

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

function sanitize(raw: unknown): TitleInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name);
  if (!name) return null;
  const rating = num(r.rating);
  return {
    name,
    type: TYPES.includes(r.type as TitleType) ? (r.type as TitleType) : "filme",
    genre: str(r.genre),
    year: num(r.year),
    platform: str(r.platform),
    posterUrl: str(r.posterUrl),
    rating: rating === null ? null : Math.min(10, Math.max(0, rating)),
    notes: str(r.notes),
    priority: PRIORITIES.includes(r.priority as Priority) ? (r.priority as Priority) : "media",
    status: STATUSES.includes(r.status as TitleStatus) ? (r.status as TitleStatus) : "quero",
    season: num(r.season),
    episode: num(r.episode),
    synopsis: str(r.synopsis),
    listIds: [],
  };
}

/** Importa um JSON de backup. Retorna a quantidade de títulos importados. */
export async function importBackup(uid: string, jsonText: string): Promise<number> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Arquivo inválido: não é um JSON válido.");
  }
  const list = Array.isArray(parsed) ? parsed : (parsed as { titles?: unknown })?.titles;
  if (!Array.isArray(list)) throw new Error("Arquivo inválido: nenhuma lista de títulos encontrada.");

  const items = list.map(sanitize).filter((t): t is TitleInput => t !== null);
  if (items.length === 0) throw new Error("Nenhum título válido encontrado no arquivo.");

  const now = Date.now();
  // Firestore permite até 500 operações por lote.
  for (let i = 0; i < items.length; i += 400) {
    const batch = writeBatch(getDb());
    items.slice(i, i + 400).forEach((item, idx) => {
      batch.set(doc(titlesCol(uid)), { ...item, createdAt: now + i + idx, updatedAt: now });
    });
    await batch.commit();
  }
  return items.length;
}
