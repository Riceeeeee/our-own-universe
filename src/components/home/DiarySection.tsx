"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  Loader2,
  Pencil,
  Search,
  Send,
  Trash2,
  X,
  Check,
} from "lucide-react";
import { WoodenSign, Flowers } from "./StoryIllustrations";
import type { DiaryEntry } from "./types";

type DiarySectionProps = {
  entries: DiaryEntry[];
  userName: string | null;
  onAdd: (entry: {
    day_number: number;
    entry_date: string;
    content: string;
    mood_tag?: string;
  }) => Promise<void>;
  onUpdate: (id: number, content: string, mood_tag?: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onReact: (id: number, emoji: string) => Promise<void>;
};

const START_DATE_TIME = new Date(2025, 8, 15, 0, 0, 0, 0).getTime();

const MOOD_TAGS = [
  { emoji: "💖", label: "Yêu" },
  { emoji: "😤", label: "Dỗi" },
  { emoji: "🥺", label: "Mè nheo" },
  { emoji: "🤑", label: "Nịnh" },
  { emoji: "🥊", label: "Combat" },
  { emoji: "😴", label: "Bơ" },
  { emoji: "🥰", label: "Ngọt ngào" },
];

const REACTION_OPTIONS = ["❤️", "😆", "🥺", "😡", "🥊"];

function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateDayNumber(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const target = new Date(y, m - 1, d, 0, 0, 0, 0);
  const diffTime = target.getTime() - START_DATE_TIME;
  return Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
}

function formatDateDisplay(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y}`;
  } catch {
    return dateStr;
  }
}

export function DiarySection({
  entries,
  userName,
  onAdd,
  onUpdate,
  onDelete,
  onReact,
}: DiarySectionProps) {
  const todayStr = useMemo(() => getTodayString(), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [authorFilter, setAuthorFilter] = useState<"all" | "Quang" | "Linh">(
    "all",
  );
  const [displayCount, setDisplayCount] = useState(8);

  // Editing state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editMood, setEditMood] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Day number calculated strictly from selected date
  const dayNumber = useMemo(
    () => calculateDayNumber(selectedDate),
    [selectedDate],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      await onAdd({
        day_number: dayNumber,
        entry_date: selectedDate,
        content: trimmed,
        mood_tag: selectedMood ?? undefined,
      });
      setContent("");
      setSelectedMood(null);
      setSelectedDate(todayStr);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (entry: DiaryEntry) => {
    setEditingId(entry.id);
    setEditContent(entry.content);
    setEditMood(entry.mood_tag ?? null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
    setEditMood(null);
  };

  const handleSaveEdit = async (id: number) => {
    const trimmed = editContent.trim();
    if (!trimmed || updating) return;

    setUpdating(true);
    try {
      await onUpdate(id, trimmed, editMood ?? undefined);
      setEditingId(null);
    } finally {
      setUpdating(false);
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      // Author filter
      if (authorFilter !== "all" && entry.author_name !== authorFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesContent = entry.content.toLowerCase().includes(query);
        const matchesDay =
          `ngày ${entry.day_number}`.includes(query) ||
          String(entry.day_number).includes(query);
        const matchesTag =
          entry.mood_tag?.toLowerCase().includes(query) ?? false;
        if (!matchesContent && !matchesDay && !matchesTag) return false;
      }
      return true;
    });
  }, [entries, authorFilter, searchQuery]);

  return (
    <section
      id="diary"
      aria-labelledby="diary-title"
      className="diary-scene garden-scene"
    >
      <div className="scene-content">
        <WoodenSign id="diary-title">Love Diary</WoodenSign>
        <p className="scene-subtitle">
          Gom những ngày bình thường thành điều đáng nhớ.
        </p>
        <div className="diary-path">
          {entries.slice(0, 2).map((entry) => (
            <article key={entry.id} className="diary-preview">
              <span className="note-heart" aria-hidden="true">
                ♡
              </span>
              <time dateTime={entry.entry_date}>
                {formatDateDisplay(entry.entry_date)}
              </time>
              <p>{entry.content}</p>
              <span className="note-author">
                {entry.author_name} · Ngày {entry.day_number}
                {entry.mood_tag ? " · " + entry.mood_tag : ""}
              </span>
            </article>
          ))}
          {!entries.length && (
            <p className="empty-story">
              Câu chuyện của mình đang chờ nét bút đầu tiên.
              <br />
              Hôm nay, cậu muốn nhớ điều gì? ♡
            </p>
          )}
        </div>
        <details className="diary-composer story-disclosure">
          <summary className="storybook-button">
            <Pencil size={19} /> + Viết nhật ký
          </summary>
          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-5 rounded-2xl border border-white/80 bg-white/55 p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--rose-border)] pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-xl bg-[linear-gradient(135deg,var(--rose),var(--coral))] px-3 py-1.5 font-serif text-sm font-bold text-white shadow-sm">
                  Ngày {dayNumber}
                </span>
                <label className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--rose-border)] bg-white/80 px-2.5 py-1 text-xs font-medium text-[var(--wine-soft)] transition hover:bg-white">
                  <Calendar
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[var(--rose)]"
                  />
                  <span>{formatDateDisplay(selectedDate)}</span>
                  <input
                    type="date"
                    min="2025-09-15"
                    max={todayStr}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label="Chọn ngày ghi nhật ký"
                    className="absolute inset-0 cursor-pointer opacity-0"
                    title="Chọn ngày ghi nhật ký"
                  />
                </label>
                {selectedDate !== todayStr && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayStr)}
                    className="text-xs text-[var(--rose)] underline underline-offset-2 hover:text-[var(--wine)]"
                  >
                    Về hôm nay
                  </button>
                )}
              </div>

              <span className="text-xs text-[var(--muted-rose)]">
                Viết bởi{" "}
                <strong className="text-[var(--wine)]">
                  {userName ?? "Ẩn danh"}
                </strong>
              </span>
            </div>

            {/* Content input */}
            <div className="mt-3">
              <label htmlFor="diary-content" className="sr-only">
                Nội dung nhật ký
              </label>
              <textarea
                id="diary-content"
                rows={2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hôm nay, chúng mình đã..."
                className="w-full resize-none rounded-xl border border-[var(--rose-border)] bg-white/75 p-3 text-sm leading-relaxed text-[var(--wine)] placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:outline-none focus:ring-2 focus:ring-[var(--soft-pink)]"
              />
            </div>

            {/* Mood Tags & Action */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-[var(--muted-rose)]">
                  Tâm trạng:
                </span>
                {MOOD_TAGS.map((tag) => {
                  const isSelected =
                    selectedMood === `${tag.emoji} ${tag.label}`;
                  return (
                    <button
                      key={tag.label}
                      type="button"
                      onClick={() =>
                        setSelectedMood(
                          isSelected ? null : `${tag.emoji} ${tag.label}`,
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition ${
                        isSelected
                          ? "bg-[var(--rose)] font-semibold text-white shadow-sm"
                          : "bg-white/70 text-[var(--wine-soft)] hover:bg-white"
                      }`}
                    >
                      <span>{tag.emoji}</span>
                      <span className="hidden min-[380px]:inline">
                        {tag.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={!content.trim() || submitting}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,var(--rose),var(--coral))] px-4 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(174,63,91,0.2)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin"
                    />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" className="h-4 w-4" />
                    <span>Ghi lại</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </details>
        <details className="diary-full story-disclosure">
          <summary className="text-link">
            Mở sổ nhật ký · {entries.length} trang <ChevronDown size={15} />
          </summary>
          <div className="full-diary-content">
            {/* Filter and Search Bar */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              {/* Author tabs */}
              <div className="flex rounded-xl bg-white/60 p-1 shadow-inner">
                {(
                  [
                    { id: "all", label: "Tất cả" },
                    { id: "Quang", label: "Quang ghi" },
                    { id: "Linh", label: "Linh ghi" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAuthorFilter(tab.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      authorFilter === tab.id
                        ? "bg-[var(--rose)] text-white shadow-sm"
                        : "text-[var(--wine-soft)] hover:text-[var(--wine)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-rose)]"
                />
                <input
                  type="search"
                  aria-label="Tìm nhật ký"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo ngày hoặc từ khóa..."
                  className="w-full rounded-xl border border-[var(--rose-border)] bg-white/60 py-1.5 pl-9 pr-3 text-xs text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:bg-white"
                />
              </div>
            </div>

            {/* Entries List (Styled like the couple diary meme) */}
            <div className="mt-4 space-y-2.5">
              <AnimatePresence mode="popLayout">
                {filteredEntries.slice(0, displayCount).map((entry) => {
                  const isEditing = editingId === entry.id;
                  const isAuthor = userName === entry.author_name;

                  return (
                    <motion.article
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="group relative rounded-2xl border border-white/80 bg-white/65 p-3.5 shadow-sm transition hover:border-[var(--rose-border)] hover:bg-white/85"
                    >
                      {isEditing ? (
                        // Editing Mode
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-serif font-bold text-[var(--wine)]">
                              Sửa Ngày {entry.day_number}
                            </span>
                            <button
                              type="button"
                              onClick={handleCancelEdit}
                              className="rounded-lg p-1 text-[var(--muted-rose)] hover:bg-[var(--soft-pink)]"
                            >
                              <X aria-hidden="true" className="h-4 w-4" />
                            </button>
                          </div>

                          <textarea
                            rows={2}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full resize-none rounded-xl border border-[var(--rose-border)] bg-white p-2.5 text-sm text-[var(--wine)] focus:border-[var(--rose)] focus:outline-none"
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1">
                              {MOOD_TAGS.map((tag) => {
                                const tagStr = `${tag.emoji} ${tag.label}`;
                                const isSel = editMood === tagStr;
                                return (
                                  <button
                                    key={tag.label}
                                    type="button"
                                    onClick={() =>
                                      setEditMood(isSel ? null : tagStr)
                                    }
                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                      isSel
                                        ? "bg-[var(--rose)] text-white"
                                        : "bg-[var(--soft-pink)] text-[var(--wine-soft)]"
                                    }`}
                                  >
                                    {tag.emoji}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="rounded-lg px-3 py-1 text-xs font-semibold text-[var(--wine-soft)] hover:bg-[var(--soft-pink)]"
                              >
                                Hủy
                              </button>
                              <button
                                type="button"
                                disabled={!editContent.trim() || updating}
                                onClick={() => handleSaveEdit(entry.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--rose)] px-3 py-1 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-50"
                              >
                                {updating ? (
                                  <Loader2
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 animate-spin"
                                  />
                                ) : (
                                  <Check
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                )}
                                <span>Lưu</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              {/* Iconic format: - Ngày [N]: [Nội dung] */}
                              <p className="break-words font-serif text-[0.98rem] leading-relaxed text-[var(--wine)] sm:text-base">
                                <span className="mr-1.5 select-none font-bold text-[var(--rose)]">
                                  -
                                </span>
                                <strong className="font-bold tracking-tight text-[var(--rose)]">
                                  Ngày {entry.day_number}:
                                </strong>{" "}
                                <span className="font-normal text-[var(--foreground)]">
                                  {entry.content}
                                </span>
                              </p>
                            </div>

                            {/* Author action menu */}
                            {isAuthor && (
                              <div className="flex shrink-0 items-center gap-1 opacity-80 transition group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(entry)}
                                  aria-label={`Sửa dòng ngày ${entry.day_number}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)]"
                                >
                                  <Pencil
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        `Bạn có chắc muốn xóa nhật ký Ngày ${entry.day_number}?`,
                                      )
                                    ) {
                                      onDelete(entry.id);
                                    }
                                  }}
                                  aria-label={`Xóa dòng ngày ${entry.day_number}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)]"
                                >
                                  <Trash2
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Metadata & Reactions Footer */}
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rose-border)]/50 pt-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-[var(--soft-pink)] px-2 py-0.5 font-semibold text-[var(--wine-soft)]">
                                {entry.author_name === "Quang" ? "👦" : "👧"}{" "}
                                {entry.author_name}
                              </span>

                              {entry.mood_tag && (
                                <span className="rounded-full border border-[var(--rose-border)] bg-white/70 px-2 py-0.5 text-[var(--wine-soft)]">
                                  {entry.mood_tag}
                                </span>
                              )}

                              <time
                                className="text-[0.7rem] text-[var(--muted-rose)]"
                                dateTime={entry.created_at}
                              >
                                {formatDateDisplay(entry.entry_date)}
                              </time>
                            </div>

                            {/* Reactions bar */}
                            <div className="flex items-center gap-1.5">
                              {/* Current reactions display */}
                              {entry.reactions && (
                                <div className="flex items-center gap-1">
                                  {Object.entries(entry.reactions).map(
                                    ([person, emoji]) => {
                                      if (!emoji) return null;
                                      return (
                                        <span
                                          key={person}
                                          title={`${person} đã thả ${emoji}`}
                                          className="inline-flex items-center gap-0.5 rounded-full border border-[var(--rose-border)] bg-white/90 px-1.5 py-0.5 text-[0.7rem] text-[var(--wine-soft)] shadow-xs"
                                        >
                                          <span>{emoji}</span>
                                          <span className="text-[0.65rem] opacity-75">
                                            {person}
                                          </span>
                                        </span>
                                      );
                                    },
                                  )}
                                </div>
                              )}

                              {/* Reaction picker */}
                              <div className="flex items-center gap-0.5 rounded-full bg-white/60 p-0.5">
                                {REACTION_OPTIONS.map((emoji) => {
                                  const userCurrentReaction = userName
                                    ? entry.reactions?.[userName]
                                    : null;
                                  const isMyReaction =
                                    userCurrentReaction === emoji;
                                  return (
                                    <button
                                      key={emoji}
                                      type="button"
                                      onClick={() => onReact(entry.id, emoji)}
                                      title={
                                        isMyReaction
                                          ? "Bỏ cảm xúc"
                                          : `Thả cảm xúc ${emoji}`
                                      }
                                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs transition hover:scale-125 ${
                                        isMyReaction
                                          ? "bg-[var(--soft-pink)] shadow-xs ring-1 ring-[var(--coral)]"
                                          : "opacity-70 hover:opacity-100"
                                      }`}
                                    >
                                      {emoji}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.article>
                  );
                })}
              </AnimatePresence>

              {filteredEntries.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[var(--blush-deep)] bg-white/30 py-8 text-center">
                  <span className="text-3xl" aria-hidden="true">
                    📖
                  </span>
                  <p className="mt-2 font-serif text-base font-semibold text-[var(--wine)]">
                    {searchQuery
                      ? "Không tìm thấy dòng nhật ký nào khớp"
                      : "Chưa có nhật ký nào cho những ngày này"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted-rose)]">
                    {searchQuery
                      ? "Thử tìm với từ khóa khác xem sao nhé."
                      : "Hãy là người đầu tiên ghi lại một điều đáng yêu hôm nay!"}
                  </p>
                </div>
              )}

              {filteredEntries.length > displayCount && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setDisplayCount((prev) => prev + 8)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--rose-border)] bg-white/60 px-4 text-xs font-semibold text-[var(--wine)] transition hover:bg-white"
                  >
                    Xem thêm các ngày trước
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </details>
      </div>
      <Flowers className="garden-flowers left-flowers" pink />
      <Flowers className="garden-flowers right-flowers" />
    </section>
  );
}
