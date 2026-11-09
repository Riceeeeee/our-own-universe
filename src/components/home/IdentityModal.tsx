"use client";

import { ArrowRight, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useModalFocus } from "./useModalFocus";

type IdentityModalProps = {
  onSelect: (name: "Quang" | "Linh") => void;
};

export function IdentityModal({ onSelect }: IdentityModalProps) {
  const ref = useModalFocus(true);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--wine)]/30 p-5 backdrop-blur-md">
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="identity-title"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="romantic-card w-full max-w-sm p-6 text-center sm:p-8"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--soft-pink)] text-[var(--rose)]">
          <Heart aria-hidden="true" className="h-7 w-7 fill-current" />
        </span>
        <h2
          id="identity-title"
          className="mt-4 font-serif text-2xl font-semibold text-[var(--wine)]"
        >
          Chào mừng về nhà
        </h2>
        <p className="mt-2 text-sm text-[var(--wine-soft)]">
          Bạn là ai trong vũ trụ nhỏ này?
        </p>
        <div className="mt-6 grid gap-3">
          {(["Quang", "Linh"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => onSelect(name)}
              className="flex min-h-12 w-full items-center justify-between rounded-2xl border border-[var(--rose-border)] bg-white/65 px-4 text-base font-semibold text-[var(--wine)] transition hover:border-[var(--blush-deep)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
            >
              <span>{name}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 text-[var(--rose)]"
              />
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
