import { CalendarHeart, Heart } from 'lucide-react';
import type { ElapsedTime } from './types';
import { SectionHeading } from './SectionHeading';

type RelationshipCounterProps = {
  elapsed: ElapsedTime;
};

const units: Array<{ key: keyof ElapsedTime; label: string }> = [
  { key: 'days', label: 'Ngày' },
  { key: 'hours', label: 'Giờ' },
  { key: 'minutes', label: 'Phút' },
  { key: 'seconds', label: 'Giây' },
];

export function RelationshipCounter({ elapsed }: RelationshipCounterProps) {
  return (
    <section aria-labelledby="relationship-title" className="romantic-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div id="relationship-title">
          <SectionHeading icon={CalendarHeart} title="Bên nhau đã" />
          <p className="ml-[3.25rem] mt-1 text-sm text-[var(--muted-rose)]">
            Từ 15/09/2025 đến hôm nay
          </p>
        </div>
        <Heart aria-hidden="true" className="mt-2 h-5 w-5 fill-[var(--blush)] text-[var(--coral)]" />
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2.5 sm:gap-3">
        {units.map(({ key, label }) => (
          <div
            key={key}
            className="rounded-[1.3rem] border border-white/80 bg-[linear-gradient(145deg,rgba(255,255,255,0.78),rgba(250,216,221,0.62))] px-1 py-4 text-center shadow-[0_8px_22px_rgba(174,63,91,0.08)]"
          >
            <div className="font-serif text-3xl tabular-nums leading-none text-[var(--wine)] sm:text-4xl">
              {String(elapsed[key]).padStart(2, '0')}
            </div>
            <div className="mt-2 text-xs font-medium text-[var(--muted-rose)] sm:text-sm">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
