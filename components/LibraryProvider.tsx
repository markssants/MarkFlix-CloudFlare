"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { ConfirmDialog } from "./ConfirmDialog";
import { RatingDialog } from "./RatingDialog";
import { TitleForm } from "./TitleForm";
import { useToast } from "./Toast";
import { firebaseErrorMessage } from "@/lib/firebase-errors";
import { addList, addTitle, deleteList, deleteTitle, importBackup, markAsWatched, renameList, subscribeLists, subscribeTitles, updateTitle } from "@/lib/titles-service";
import type { Title, TitleInput, UserList } from "@/types/title";

interface LibraryContextValue {
  user: User;
  titles: Title[];
  lists: UserList[];
  createList: (name: string) => Promise<string>;
  renameList: (id: string, name: string) => Promise<void>;
  removeList: (id: string) => Promise<void>;
  loading: boolean;
  loadError: string;
  openNew: () => void;
  /** Define valores iniciais para novos títulos (ex.: a página de um gênero). */
  setNewPreset: (preset: Partial<TitleInput> | undefined) => void;
  edit: (t: Title) => void;
  remove: (t: Title) => void;
  watch: (t: Title) => void;
  importFile: (text: string) => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary precisa estar dentro de <LibraryProvider>");
  return ctx;
}

export function LibraryProvider({ user, children }: { user: User; children: ReactNode }) {
  const toast = useToast();
  const [titles, setTitles] = useState<Title[]>([]);
  const [lists, setLists] = useState<UserList[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Title | null>(null);
  const [toDelete, setToDelete] = useState<Title | null>(null);
  const [toWatch, setToWatch] = useState<Title | null>(null);
  const [newPreset, setNewPreset] = useState<Partial<TitleInput> | undefined>();

  useEffect(() => {
    return subscribeTitles(
      user.uid,
      (list) => {
        setTitles(list);
        setLoading(false);
        setLoadError("");
      },
      (err) => {
        setLoadError(firebaseErrorMessage(err));
        setLoading(false);
      },
    );
  }, [user.uid]);

  useEffect(() => subscribeLists(user.uid, setLists, () => {}), [user.uid]);

  const run = async (fn: () => Promise<void>, okMsg: string) => {
    try {
      await fn();
      toast(okMsg);
    } catch (e) {
      toast(firebaseErrorMessage(e), "erro");
      throw e;
    }
  };

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const edit = (t: Title) => {
    setEditing(t);
    setFormOpen(true);
  };

  async function save(data: TitleInput) {
    await run(() => (editing ? updateTitle(user.uid, editing.id, data) : addTitle(user.uid, data)), editing ? "Título atualizado." : "Título adicionado.");
    setFormOpen(false);
  }

  async function createList(name: string) {
    try {
      const id = await addList(user.uid, name);
      toast("Lista criada.");
      return id;
    } catch (e) {
      toast(firebaseErrorMessage(e), "erro");
      throw e;
    }
  }
  const renameListFn = (id: string, name: string) => run(() => renameList(user.uid, id, name), "Lista renomeada.");
  const removeList = (id: string) => run(() => deleteList(user.uid, id), "Lista excluída.");

  async function importFile(text: string) {
    try {
      const n = await importBackup(user.uid, text);
      toast(`${n} título(s) importado(s).`);
    } catch (e) {
      toast(firebaseErrorMessage(e), "erro");
    }
  }

  return (
    <LibraryContext.Provider value={{ user, titles, lists, createList, renameList: renameListFn, removeList, loading, loadError, openNew, setNewPreset, edit, remove: setToDelete, watch: setToWatch, importFile }}>
      {children}

      <button type="button" onClick={openNew} className="btn-primary fixed bottom-5 right-5 z-30 h-14 w-14 !rounded-full !p-0 text-2xl shadow-xl shadow-black/40 sm:hidden" aria-label="Adicionar título">+</button>

      <TitleForm open={formOpen} editing={editing} onClose={() => setFormOpen(false)} onSave={save} titles={titles} lists={lists} preset={newPreset} />
      <ConfirmDialog
        title={toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          await run(() => deleteTitle(user.uid, toDelete.id), "Título excluído.").catch(() => {});
          setToDelete(null);
        }}
      />
      <RatingDialog
        title={toWatch}
        onClose={() => setToWatch(null)}
        onConfirm={async (rating) => {
          if (!toWatch) return;
          await run(() => markAsWatched(user.uid, toWatch.id, rating), "Marcado como assistido.").catch(() => {});
          setToWatch(null);
        }}
      />
    </LibraryContext.Provider>
  );
}
