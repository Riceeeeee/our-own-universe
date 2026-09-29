import { Bell, Heart, Orbit } from 'lucide-react';
import { motion } from 'framer-motion';

type HomeHeaderProps = {
  userName: string | null;
  isSubscribed: boolean;
  onSubscribe: () => void;
};

export function HomeHeader({ userName, isSubscribed, onSubscribe }: HomeHeaderProps) {
  return (
    <header id="home" className="relative scroll-mt-6 px-1 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="flex items-start justify-between gap-4 pr-14">
        <div className="flex min-w-0 items-center gap-3">
          <motion.div
            initial={{ rotate: -8, scale: 0.92 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/70 text-[var(--rose)] shadow-[0_10px_30px_rgba(174,63,91,0.14)] ring-1 ring-white/90"
          >
            <Orbit aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
            <Heart aria-hidden="true" className="absolute h-3 w-3 fill-[var(--coral)] text-[var(--coral)]" />
          </motion.div>
          <div className="min-w-0">
            <h1 className="whitespace-nowrap font-serif text-[1.34rem] font-semibold leading-none tracking-[-0.02em] text-[var(--wine)] min-[420px]:text-[1.55rem] sm:text-4xl">
              Our Own Universe
            </h1>
            <p className="mt-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--muted-rose)] sm:text-sm">
              <span aria-hidden="true" className="text-[var(--coral)]">♥</span>
              Quang &amp; Linh
              <span aria-hidden="true" className="text-[var(--coral)]">♥</span>
            </p>
          </div>
        </div>
      </div>

      <p className="mt-6 max-w-sm font-serif text-lg italic leading-relaxed text-[var(--wine-soft)] sm:text-xl">
        “Cùng nhau, mình tạo nên một vũ trụ thật đẹp.”
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {userName && (
          <span className="inline-flex min-h-9 items-center rounded-full border border-white/80 bg-white/55 px-3 text-sm text-[var(--wine-soft)] shadow-sm backdrop-blur-sm">
            Bạn là <strong className="ml-1 text-[var(--wine)]">{userName}</strong>
          </span>
        )}
        {!isSubscribed && (
          <button
            type="button"
            onClick={onSubscribe}
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--rose-border)] bg-[var(--soft-pink)] px-3 text-sm font-semibold text-[var(--wine)] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2"
          >
            <Bell aria-hidden="true" className="h-4 w-4 text-[var(--rose)]" />
            Nhận thông báo
          </button>
        )}
      </div>
    </header>
  );
}
