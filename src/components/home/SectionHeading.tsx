import type { LucideIcon } from 'lucide-react';

type SectionHeadingProps = {
  icon: LucideIcon;
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
};

export function SectionHeading({ icon: Icon, title, eyebrow, action }: SectionHeadingProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--soft-pink)] text-[var(--rose)] shadow-[inset_0_0_0_1px_rgba(174,63,91,0.08)]">
          <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--muted-rose)]">
              {eyebrow}
            </p>
          )}
          <h2 className="font-serif text-xl font-semibold leading-tight text-[var(--wine)] sm:text-2xl">
            {title}
          </h2>
        </div>
      </div>
      {action}
    </div>
  );
}
