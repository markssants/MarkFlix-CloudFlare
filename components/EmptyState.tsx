import type { ReactNode } from "react";

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <div className="mb-3 text-4xl" aria-hidden>🎬</div>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mb-5 mt-1 max-w-sm text-mute">{text}</p>
      {action}
    </div>
  );
}
