'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Image as ImageIcon, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { CustomAudioPlayer } from './CustomAudioPlayer';
import { SectionHeading } from './SectionHeading';
import type { Memory } from './types';

type MemoriesSectionProps = {
  memories: Memory[];
  displayCount: number;
  searchQuery: string;
  isFormOpen: boolean;
  editingMemory: Memory | null;
  newTitle: string;
  newContent: string;
  selectedFile: File | null;
  uploading: boolean;
  onSearchChange: (value: string) => void;
  onOpenForm: () => void;
  onCancelForm: () => void;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  onEdit: (memory: Memory) => void;
  onDelete: (id: number) => void;
  onLoadMore: () => void;
};

export function MemoriesSection({
  memories,
  displayCount,
  searchQuery,
  isFormOpen,
  editingMemory,
  newTitle,
  newContent,
  selectedFile,
  uploading,
  onSearchChange,
  onOpenForm,
  onCancelForm,
  onTitleChange,
  onContentChange,
  onFileChange,
  onSubmit,
  onEdit,
  onDelete,
  onLoadMore,
}: MemoriesSectionProps) {
  return (
    <section id="memories" aria-labelledby="memories-title" className="scroll-mt-24 pb-4">
      <div className="romantic-card p-5 sm:p-6">
        <div id="memories-title">
          <SectionHeading
            icon={ImageIcon}
            title="Kỷ niệm"
            eyebrow="Bảo tàng của chúng mình"
            action={
              <button
                type="button"
                onClick={onOpenForm}
                className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--rose)] px-3.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(174,63,91,0.18)] transition hover:bg-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">Thêm kỷ niệm</span>
                <span className="sm:hidden">Thêm</span>
              </button>
            }
          />
        </div>

        <div className="relative mt-5">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-rose)]" />
          <label htmlFor="memory-search" className="sr-only">Tìm kiếm kỷ niệm</label>
          <input
            id="memory-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm trong những điều mình đã lưu..."
            className="min-h-12 w-full rounded-2xl border border-[var(--rose-border)] bg-white/58 pl-11 pr-4 text-base text-[var(--wine)] outline-none transition placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {memories.slice(0, displayCount).map((memory) => (
              <motion.article
                key={memory.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="group flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-white/85 bg-white/54 shadow-[0_12px_30px_rgba(126,48,66,0.09)]"
              >
                {memory.media_url && memory.media_type === 'image' && (
                  <div className="aspect-[4/3] overflow-hidden bg-[var(--soft-pink)]">
                    {/* Arbitrary public Supabase URLs are intentionally rendered without Next image optimization. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={memory.media_url} alt={memory.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.025]" />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 break-words font-serif text-lg font-semibold leading-snug text-[var(--wine)]">{memory.title}</h3>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(memory)}
                        aria-label={`Sửa ${memory.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(memory.id)}
                        aria-label={`Xóa ${memory.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {memory.media_url && memory.media_type === 'audio' && (
                    <div className="mt-3"><CustomAudioPlayer src={memory.media_url} /></div>
                  )}

                  <p className="mt-3 flex-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--wine-soft)]">{memory.content}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--rose-border)] pt-3 text-xs text-[var(--muted-rose)]">
                    <time dateTime={memory.created_at}>
                      {new Date(memory.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </time>
                    <span className="max-w-[50%] truncate rounded-full bg-[var(--soft-pink)] px-2.5 py-1 font-semibold text-[var(--wine-soft)]">{memory.created_by}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>

          {memories.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full py-12 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--soft-pink)] text-[var(--rose)]">
                <Heart aria-hidden="true" className="h-6 w-6" />
              </span>
              <p className="mx-auto mt-3 max-w-sm text-sm italic leading-relaxed text-[var(--muted-rose)]">
                {searchQuery ? 'Không tìm thấy kỷ niệm nào khớp với từ khóa.' : 'Chưa có kỷ niệm nào ở đây.'}
              </p>
            </motion.div>
          )}
        </div>

        {memories.length > displayCount && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={onLoadMore}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--rose-border)] bg-white/55 px-5 text-sm font-semibold text-[var(--wine)] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
            >
              Xem thêm ký ức
              <ChevronDown aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isFormOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Đóng biểu mẫu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCancelForm}
              className="fixed inset-0 z-[70] cursor-default bg-[var(--wine)]/25 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="memory-form-title"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 240 }}
              className="fixed inset-x-0 bottom-0 z-[80] mx-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] border-t border-white/90 bg-[var(--cream)]/96 px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-18px_60px_rgba(92,31,47,0.18)] backdrop-blur-2xl sm:px-7"
            >
              <div className="mx-auto h-1.5 w-12 rounded-full bg-[var(--blush-deep)]" />
              <div className="mt-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-rose)]">Bảo tàng kỷ niệm</p>
                  <h3 id="memory-form-title" className="mt-1 font-serif text-2xl font-semibold text-[var(--wine)]">
                    {editingMemory ? 'Chỉnh sửa kỷ niệm' : 'Thêm kỷ niệm mới'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCancelForm}
                  aria-label="Đóng"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--soft-pink)] text-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <form
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  onSubmit();
                }}
              >
                <div>
                  <label htmlFor="memory-title" className="mb-1.5 block text-sm font-semibold text-[var(--wine-soft)]">Tiêu đề</label>
                  <input
                    id="memory-title"
                    value={newTitle}
                    onChange={(event) => onTitleChange(event.target.value)}
                    placeholder="Một khoảnh khắc thật đẹp..."
                    className="min-h-12 w-full rounded-2xl border border-[var(--rose-border)] bg-white/70 px-4 text-base text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
                  />
                </div>
                <div>
                  <label htmlFor="memory-content" className="mb-1.5 block text-sm font-semibold text-[var(--wine-soft)]">Câu chuyện</label>
                  <textarea
                    id="memory-content"
                    value={newContent}
                    onChange={(event) => onContentChange(event.target.value)}
                    placeholder="Viết lại điều mình muốn nhớ..."
                    className="min-h-32 w-full resize-y rounded-2xl border border-[var(--rose-border)] bg-white/70 px-4 py-3 text-base leading-relaxed text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
                  />
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--blush-deep)] bg-[var(--soft-pink)]/55 px-4 text-sm font-semibold text-[var(--wine-soft)] transition hover:bg-[var(--soft-pink)] sm:flex-1">
                    <ImageIcon aria-hidden="true" className="h-5 w-5 text-[var(--rose)]" />
                    Thêm ảnh hoặc âm thanh
                    <input type="file" className="sr-only" accept="image/*,audio/*" onChange={(event) => onFileChange(event.target.files?.[0] ?? null)} />
                  </label>
                  {selectedFile && (
                    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-white/65 px-3 py-2 sm:max-w-[45%]">
                      <span className="min-w-0 flex-1 truncate text-sm text-[var(--wine-soft)]">{selectedFile.name}</span>
                      <button type="button" onClick={() => onFileChange(null)} aria-label="Bỏ tệp đã chọn" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted-rose)] hover:bg-[var(--soft-pink)]">
                        <X aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--rose),var(--coral))] px-5 text-base font-semibold text-white shadow-[0_12px_28px_rgba(174,63,91,0.22)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                >
                  {uploading ? <><Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" /> Đang lưu...</> : editingMemory ? 'Cập nhật kỷ niệm' : 'Lưu giữ ngay ✨'}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
