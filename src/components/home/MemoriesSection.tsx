/* Arbitrary Supabase media URLs keep their existing direct loading behavior. */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { WoodenSign, Flowers } from "./StoryIllustrations";
import { StoryDialog } from "./StoryDialog";
import { useModalFocus } from "./useModalFocus";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { CustomAudioPlayer } from "./CustomAudioPlayer";
import type { Memory } from "./types";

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
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const formRef = useModalFocus(
    isFormOpen,
    uploading ? undefined : onCancelForm,
  );
  const selected = memories.find((memory) => memory.id === selectedId);
  return (
    <section
      id="memories"
      aria-labelledby="memories-title"
      className="memories-scene garden-scene"
    >
      <div className="scene-content">
        <WoodenSign id="memories-title">Memories</WoodenSign>
        <p className="scene-subtitle">
          Treo lên đây những khoảnh khắc mình thương.
        </p>
        <details className="memory-search story-disclosure">
          <summary className="text-link">
            <Search size={15} /> Tìm một kỷ niệm
          </summary>
          <label htmlFor="memory-search" className="sr-only">
            Tìm kiếm kỷ niệm
          </label>
          <input
            id="memory-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tên hoặc câu chuyện mình đã lưu…"
          />
        </details>
        <div className="polaroid-gallery" aria-label="Kỷ niệm của chúng mình">
          {memories.slice(0, displayCount).map((memory) => (
            <article className="polaroid" key={memory.id}>
              <span className="photo-clip" aria-hidden="true" />
              <button
                className="polaroid-open"
                onClick={() => setSelectedId(memory.id)}
                title={"Xem kỷ niệm: " + memory.title}
              >
                {memory.media_url && memory.media_type === "image" ? (
                  <img
                    src={memory.media_url}
                    alt={memory.title}
                    loading="lazy"
                    width="320"
                    height="260"
                  />
                ) : (
                  <span className="photo-letter">
                    <Heart size={38} strokeWidth={1} />
                    <span>
                      {memory.media_type === "audio"
                        ? "Một thanh âm thương mến"
                        : "Một câu chuyện của mình"}
                    </span>
                  </span>
                )}
                <h3>{memory.title}</h3>
                <time dateTime={memory.created_at}>
                  {new Date(memory.created_at).toLocaleDateString("vi-VN")}
                </time>
              </button>
            </article>
          ))}
          {!memories.length && (
            <div className="empty-polaroids">
              <div className="empty-polaroid">
                <span className="photo-clip" />
                <span>
                  <Heart size={38} strokeWidth={1} />
                </span>
                <p>
                  {searchQuery
                    ? "Chưa tìm thấy kỷ niệm này"
                    : "Chờ một khoảnh khắc của mình"}
                </p>
              </div>
            </div>
          )}
        </div>
        <button className="storybook-button" onClick={onOpenForm}>
          <Plus size={21} /> Thêm kỷ niệm
        </button>
        {memories.length > displayCount && (
          <button className="text-link" onClick={onLoadMore}>
            Xem thêm ký ức <ChevronDown size={15} />
          </button>
        )}
      </div>
      <Flowers className="garden-flowers left-flowers" pink />
      <Flowers className="garden-flowers right-flowers" />
      {selected && (
        <StoryDialog title={selected.title} onClose={() => setSelectedId(null)}>
          {selected.media_url && selected.media_type === "image" && (
            <img
              src={selected.media_url}
              alt={selected.title}
              className="memory-detail-image"
            />
          )}
          {selected.media_url && selected.media_type === "audio" && (
            <CustomAudioPlayer src={selected.media_url} />
          )}
          <p className="memory-detail-content">{selected.content}</p>
          <p className="memory-detail-meta">
            {selected.created_by} ·{" "}
            {new Date(selected.created_at).toLocaleDateString("vi-VN")}
          </p>
          <div className="dialog-actions">
            <button
              className="storybook-button"
              onClick={() => {
                onEdit(selected);
                setSelectedId(null);
              }}
            >
              <Pencil size={17} /> Chỉnh sửa
            </button>
            <button
              className="icon-button"
              aria-label={"Xóa " + selected.title}
              onClick={() => onDelete(selected.id)}
            >
              <Trash2 size={19} />
            </button>
          </div>
        </StoryDialog>
      )}

      {typeof document !== "undefined" &&
        createPortal(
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
                  disabled={uploading}
                  className="fixed inset-0 z-[70] cursor-default bg-[var(--wine)]/25 backdrop-blur-sm"
                />
                <motion.div
                  ref={formRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="memory-form-title"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", damping: 28, stiffness: 240 }}
                  className="fixed inset-x-0 bottom-0 z-[80] mx-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-[2rem] border-t border-white/90 bg-[var(--cream)]/96 px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-18px_60px_rgba(92,31,47,0.18)] backdrop-blur-2xl sm:px-7"
                >
                  <div className="mx-auto h-1.5 w-12 rounded-full bg-[var(--blush-deep)]" />
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-rose)]">
                        Bảo tàng kỷ niệm
                      </p>
                      <h3
                        id="memory-form-title"
                        className="mt-1 font-serif text-2xl font-semibold text-[var(--wine)]"
                      >
                        {editingMemory
                          ? "Chỉnh sửa kỷ niệm"
                          : "Thêm kỷ niệm mới"}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={onCancelForm}
                      disabled={uploading}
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
                      <label
                        htmlFor="memory-title"
                        className="mb-1.5 block text-sm font-semibold text-[var(--wine-soft)]"
                      >
                        Tiêu đề
                      </label>
                      <input
                        id="memory-title"
                        required
                        value={newTitle}
                        onChange={(event) => onTitleChange(event.target.value)}
                        placeholder="Một khoảnh khắc thật đẹp..."
                        className="min-h-12 w-full rounded-2xl border border-[var(--rose-border)] bg-white/70 px-4 text-base text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="memory-content"
                        className="mb-1.5 block text-sm font-semibold text-[var(--wine-soft)]"
                      >
                        Câu chuyện
                      </label>
                      <textarea
                        id="memory-content"
                        required
                        value={newContent}
                        onChange={(event) =>
                          onContentChange(event.target.value)
                        }
                        placeholder="Viết lại điều mình muốn nhớ..."
                        className="min-h-32 w-full resize-y rounded-2xl border border-[var(--rose-border)] bg-white/70 px-4 py-3 text-base leading-relaxed text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
                      />
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--blush-deep)] bg-[var(--soft-pink)]/55 px-4 text-sm font-semibold text-[var(--wine-soft)] transition hover:bg-[var(--soft-pink)] sm:flex-1">
                        <ImageIcon
                          aria-hidden="true"
                          className="h-5 w-5 text-[var(--rose)]"
                        />
                        Thêm ảnh hoặc âm thanh
                        <input
                          type="file"
                          className="sr-only"
                          accept="image/*,audio/*"
                          onChange={(event) =>
                            onFileChange(event.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                      {selectedFile && (
                        <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-white/65 px-3 py-2 sm:max-w-[45%]">
                          <span className="min-w-0 flex-1 truncate text-sm text-[var(--wine-soft)]">
                            {selectedFile.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => onFileChange(null)}
                            aria-label="Bỏ tệp đã chọn"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted-rose)] hover:bg-[var(--soft-pink)]"
                          >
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
                      {uploading ? (
                        <>
                          <Loader2
                            aria-hidden="true"
                            className="h-5 w-5 animate-spin"
                          />{" "}
                          Đang lưu...
                        </>
                      ) : editingMemory ? (
                        "Cập nhật kỷ niệm"
                      ) : (
                        "Lưu giữ ngay ✨"
                      )}
                    </button>
                  </form>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
