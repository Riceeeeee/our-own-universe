'use client';

import { Check, ListChecks, Plus, Trash2 } from 'lucide-react';
import { SectionHeading } from './SectionHeading';
import type { BucketItem } from './types';

type BucketListSectionProps = {
  items: BucketItem[];
  newTitle: string;
  onNewTitleChange: (value: string) => void;
  onAdd: () => void;
  onToggle: (item: BucketItem) => void;
  onDelete: (id: number) => void;
  onDeleteCompleted: () => void;
};

export function BucketListSection({ items, newTitle, onNewTitleChange, onAdd, onToggle, onDelete, onDeleteCompleted }: BucketListSectionProps) {
  return (
    <section id="bucket-list" aria-labelledby="bucket-title" className="romantic-card h-full scroll-mt-24 p-5 sm:p-6">
      <div id="bucket-title">
        <SectionHeading icon={ListChecks} title="Danh sách cùng nhau" />
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onAdd();
        }}
      >
        <label className="sr-only" htmlFor="new-bucket-item">Thêm kế hoạch mới</label>
        <input
          id="new-bucket-item"
          value={newTitle}
          onChange={(event) => onNewTitleChange(event.target.value)}
          placeholder="Mình sẽ cùng nhau..."
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-[var(--rose-border)] bg-white/60 px-4 text-base text-[var(--wine)] outline-none transition placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
        />
        <button
          type="submit"
          aria-label="Thêm kế hoạch"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--rose)] text-white shadow-[0_8px_18px_rgba(174,63,91,0.2)] transition hover:bg-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 active:scale-95"
        >
          <Plus aria-hidden="true" className="h-5 w-5" />
        </button>
      </form>

      <ul className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
        {items.map((item) => (
          <li key={item.id} className="group flex items-start gap-3 rounded-2xl border border-transparent bg-white/42 px-3 py-3 transition hover:border-white/80 hover:bg-white/62">
            <button
              type="button"
              onClick={() => onToggle(item)}
              aria-label={item.is_completed ? `Đánh dấu chưa hoàn thành: ${item.title}` : `Đánh dấu hoàn thành: ${item.title}`}
              aria-pressed={item.is_completed}
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] ${item.is_completed ? 'border-[var(--rose)] bg-[var(--rose)] text-white' : 'border-[var(--blush-deep)] bg-white/70 text-transparent'}`}
            >
              <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />
            </button>
            <div className="min-w-0 flex-1">
              <p className={`break-words text-sm leading-relaxed ${item.is_completed ? 'text-[var(--muted-rose)] line-through' : 'text-[var(--wine-soft)]'}`}>
                {item.title}
              </p>
              <span className="mt-0.5 block text-xs text-[var(--muted-rose)]">Thêm bởi {item.created_by}</span>
            </div>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label={`Xóa ${item.title}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <li className="py-8 text-center text-sm italic text-[var(--muted-rose)]">Chưa có kế hoạch nào.</li>
        )}
      </ul>

      {items.some((item) => item.is_completed) && (
        <div className="mt-4 border-t border-[var(--rose-border)] pt-3 text-right">
          <button
            type="button"
            onClick={onDeleteCompleted}
            className="min-h-10 rounded-xl px-2 text-sm font-semibold text-[var(--muted-rose)] transition hover:text-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
          >
            Xóa việc đã hoàn thành
          </button>
        </div>
      )}
    </section>
  );
}
