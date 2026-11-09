"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { Clock3, Loader2, PenLine, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { LoveNote } from "@/components/home/types";
import { useModalFocus } from "@/components/home/useModalFocus";
import {
  HandwritingCanvas,
  type HandwritingCanvasHandle,
} from "./HandwritingCanvas";

type LoveNoteSectionProps = {
  note: LoveNote | null;
  loading: boolean;
  userName: string | null;
  isComposerOpen: boolean;
  sending: boolean;
  onOpenComposer: () => void;
  onCloseComposer: () => void;
  onSend: (image: Blob, caption: string) => Promise<boolean>;
};

function formatRemainingTime(expiresAt: string, now: number) {
  const remaining = Math.max(0, new Date(expiresAt).getTime() - now);
  const hours = Math.ceil(remaining / (60 * 60 * 1000));
  if (hours <= 1) return "Còn chưa đầy 1 giờ";
  if (hours < 24) return `Còn ${hours} giờ`;
  const days = Math.ceil(hours / 24);
  return `Còn ${days} ngày`;
}

export function LoveNoteSection({
  note,
  loading,
  userName,
  isComposerOpen,
  sending,
  onOpenComposer,
  onCloseComposer,
  onSend,
}: LoveNoteSectionProps) {
  const canvasRef = useRef<HandwritingCanvasHandle | null>(null);
  const [caption, setCaption] = useState("");
  const [hasDrawing, setHasDrawing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const recipientName = userName === "Quang" ? "Linh" : "Quang";

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const closeComposer = () => {
    if (sending) return;
    setCaption("");
    setHasDrawing(false);
    canvasRef.current?.clear();
    onCloseComposer();
  };

  const sendNote = async () => {
    if (!hasDrawing || sending) return;
    const image = await canvasRef.current?.exportPng();
    if (!image) return;
    const sent = await onSend(image, caption.trim());
    if (sent) closeComposer();
  };

  const composerRef = useModalFocus(
    isComposerOpen,
    sending ? undefined : closeComposer,
  );

  return (
    <section
      id="love-note"
      aria-labelledby="love-note-title"
      className="romantic-card scroll-mt-24 p-5 sm:p-6"
    >
      <div id="love-note-title">
        <SectionHeading
          icon={PenLine}
          title="Lời nhắn cho nhau"
          eyebrow="Viết bằng tay"
          action={
            <button
              type="button"
              onClick={onOpenComposer}
              disabled={!userName}
              className="flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[var(--rose)] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(174,63,91,0.2)] transition hover:bg-[var(--wine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 disabled:opacity-50"
            >
              <PenLine aria-hidden="true" className="h-4 w-4" />
              Viết ngay
            </button>
          }
        />
      </div>

      <div className="mt-5 overflow-hidden rounded-[1.55rem] border border-[var(--rose-border)] bg-[var(--cream)] shadow-[0_12px_30px_rgba(126,48,66,0.09)]">
        {loading ? (
          <div className="flex aspect-[2/1] items-center justify-center text-sm text-[var(--muted-rose)]">
            <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
            Đang mở lời nhắn...
          </div>
        ) : note?.image_url ? (
          <>
            <div className="aspect-[2/1] overflow-hidden bg-[var(--cream)]">
              {/* Signed Supabase URLs are intentionally rendered without Next image optimization. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={note.image_url}
                alt={`Lời nhắn viết tay từ ${note.sender_name}`}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rose-border)] bg-white/55 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--wine)]">
                  {note.sender_name === userName
                    ? `Bạn gửi cho ${note.recipient_name}`
                    : `${note.sender_name} gửi cho bạn`}
                </p>
                {note.caption && (
                  <p className="mt-0.5 break-words text-sm text-[var(--wine-soft)]">
                    {note.caption}
                  </p>
                )}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--soft-pink)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-rose)]">
                <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                {formatRemainingTime(note.expires_at, now)}
              </span>
            </div>
          </>
        ) : (
          <div className="flex aspect-[2/1] flex-col items-center justify-center px-6 text-center">
            <span className="text-4xl" aria-hidden="true">
              💌
            </span>
            <p className="mt-3 font-serif text-lg font-semibold text-[var(--wine)]">
              Chưa có lời nhắn nào ở đây
            </p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-[var(--muted-rose)]">
              Viết vài nét bằng tay cho người ấy. Lời nhắn sẽ tự biến mất sau 2
              ngày.
            </p>
          </div>
        )}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isComposerOpen && (
              <motion.div
                ref={composerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Viết lời nhắn bằng tay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[90] overflow-y-auto bg-[linear-gradient(180deg,#fff8f3,#fde9ea)] px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-6"
              >
                <div className="mx-auto w-full max-w-3xl">
                  <div className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted-rose)]">
                        Gửi cho {recipientName}
                      </p>
                      <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--wine)] sm:text-3xl">
                        Viết điều bạn muốn nói
                      </h2>
                      <p className="mt-1 text-sm text-[var(--wine-soft)]">
                        Dùng ngón tay, chuột hoặc Apple Pencil để viết trực
                        tiếp.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeComposer}
                      disabled={sending}
                      aria-label="Đóng màn hình viết"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/70 text-[var(--wine)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] disabled:opacity-50"
                    >
                      <X aria-hidden="true" className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="romantic-card mt-3 p-3 sm:p-5">
                    <HandwritingCanvas
                      ref={canvasRef}
                      onDrawingChange={setHasDrawing}
                    />

                    <label
                      htmlFor="love-note-caption"
                      className="mt-4 block text-sm font-semibold text-[var(--wine-soft)]"
                    >
                      Chú thích ngắn{" "}
                      <span className="font-normal text-[var(--muted-rose)]">
                        (không bắt buộc)
                      </span>
                    </label>
                    <input
                      id="love-note-caption"
                      value={caption}
                      maxLength={240}
                      onChange={(event) => setCaption(event.target.value)}
                      placeholder="Ví dụ: Một chút yêu thương cho ngày hôm nay..."
                      className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--rose-border)] bg-white/65 px-4 text-base text-[var(--wine)] outline-none placeholder:text-[var(--muted-rose)] focus:border-[var(--rose)] focus:ring-2 focus:ring-[var(--soft-pink)]"
                    />

                    <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={closeComposer}
                        disabled={sending}
                        className="min-h-12 rounded-2xl border border-[var(--rose-border)] bg-white/65 px-5 text-base font-semibold text-[var(--wine-soft)] disabled:opacity-50"
                      >
                        Để sau
                      </button>
                      <button
                        type="button"
                        onClick={sendNote}
                        disabled={!hasDrawing || sending}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--rose),var(--coral))] px-6 text-base font-semibold text-white shadow-[0_12px_28px_rgba(174,63,91,0.22)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {sending ? (
                          <Loader2
                            aria-hidden="true"
                            className="h-5 w-5 animate-spin"
                          />
                        ) : (
                          <Send aria-hidden="true" className="h-5 w-5" />
                        )}
                        {sending ? "Đang gửi..." : `Gửi cho ${recipientName}`}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
