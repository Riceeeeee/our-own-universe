'use client';

import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

type PresenceState = Record<string, { isHugging: boolean }>;

type HugSectionProps = {
  presenceState: PresenceState;
  specialConnection: boolean;
  isPlayingHug: boolean;
  pendingHugs: number;
  hugSequence: number;
  onSendHug: () => void;
  onStartHugging: () => void;
  onStopHugging: () => void;
};

function PersonStatus({ name, active, online }: { name: string; active: boolean; online: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative flex h-12 w-12 items-center justify-center rounded-full border bg-white/55 font-serif text-lg font-semibold text-[var(--wine)] shadow-sm transition ${active ? 'scale-105 border-[var(--coral)] shadow-[0_0_0_5px_rgba(244,163,174,0.18)]' : 'border-white/80'}`}>
        {name.charAt(0)}
        <span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[var(--cream)] ${online ? 'bg-emerald-400' : 'bg-[var(--blush-deep)]'}`} />
      </div>
      <span className="text-xs font-semibold text-[var(--wine-soft)]">{name}</span>
    </div>
  );
}

export function HugSection({
  presenceState,
  specialConnection,
  isPlayingHug,
  pendingHugs,
  hugSequence,
  onSendHug,
  onStartHugging,
  onStopHugging,
}: HugSectionProps) {
  return (
    <section aria-labelledby="hug-title" className="relative py-5 text-center sm:py-8">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--soft-pink)]/65 blur-3xl" />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <div className="mb-4 flex w-full items-center justify-center gap-7 sm:gap-10">
          <PersonStatus name="Quang" active={Boolean(presenceState.Quang?.isHugging)} online={Boolean(presenceState.Quang)} />

          <div className="relative">
            <motion.div
              aria-hidden="true"
              animate={specialConnection ? { scale: [1, 1.08, 1], opacity: [0.55, 0.85, 0.55] } : { scale: [1, 1.04, 1] }}
              transition={{ duration: specialConnection ? 1.15 : 3, repeat: Infinity, ease: 'easeInOut' }}
              className={`absolute -inset-5 rounded-full border ${specialConnection ? 'border-[var(--coral)] bg-[var(--soft-pink)]/60 shadow-[0_0_45px_rgba(230,91,111,0.35)]' : 'border-white/80 bg-white/25 shadow-[0_18px_45px_rgba(174,63,91,0.14)]'}`}
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onPointerDown={onStartHugging}
              onPointerUp={onStopHugging}
              onPointerCancel={onStopHugging}
              onPointerLeave={onStopHugging}
              onClick={onSendHug}
              aria-label="Gửi một cái ôm; nhấn giữ để kết nối"
              className="relative flex h-36 w-36 touch-none select-none flex-col items-center justify-center rounded-full border border-white/90 bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,0.96),rgba(251,211,216,0.82)_62%,rgba(244,163,174,0.72))] text-[var(--wine)] shadow-[inset_0_0_24px_rgba(255,255,255,0.9),0_22px_55px_rgba(174,63,91,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-4 sm:h-44 sm:w-44"
            >
              {pendingHugs > 1 && (
                <motion.span
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute right-2 top-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--wine)] px-1.5 text-xs font-bold text-white shadow-md"
                >
                  +{pendingHugs - 1}
                </motion.span>
              )}
              <motion.div
                key={hugSequence}
                initial={hugSequence > 0 ? { scale: 0.68, y: 8, opacity: 0.55 } : false}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              >
                <Heart
                  aria-hidden="true"
                  className={`h-14 w-14 drop-shadow-[0_10px_12px_rgba(174,63,91,0.24)] transition sm:h-16 sm:w-16 ${specialConnection || isPlayingHug ? 'fill-[var(--coral)] text-[var(--coral)]' : 'fill-[var(--rose)] text-[var(--rose)]'}`}
                  strokeWidth={1.3}
                />
              </motion.div>
              <span id="hug-title" className="mt-2 font-serif text-lg font-semibold sm:text-xl">Gửi một cái ôm</span>
            </motion.button>
          </div>

          <PersonStatus name="Linh" active={Boolean(presenceState.Linh?.isHugging)} online={Boolean(presenceState.Linh)} />
        </div>

        <p className="max-w-xs text-sm leading-relaxed text-[var(--wine-soft)]">
          {specialConnection
            ? 'Hai trái tim đang cùng nhịp 💞'
            : isPlayingHug
              ? pendingHugs > 1
                ? `Một cái ôm đang bay tới · còn ${pendingHugs - 1} trong hàng đợi`
                : 'Một cái ôm đang bay tới 💗'
              : 'Chạm để gửi yêu thương, nhấn giữ cùng nhau để kết nối.'}
        </p>
      </div>
    </section>
  );
}
