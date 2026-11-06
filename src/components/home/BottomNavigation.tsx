'use client';

import { BookHeart, Heart, Home, Image as ImageIcon, ListChecks, Plus } from 'lucide-react';

type BottomNavigationProps = {
  onAdd: () => void;
};

const links = [
  { href: '#home', label: 'Trang chủ', icon: Home },
  { href: '#diary', label: 'Nhật ký', icon: BookHeart },
  { href: '#bucket-list', label: 'Kế hoạch', icon: ListChecks },
  { href: '#memories', label: 'Kỷ niệm', icon: ImageIcon },
];

export function BottomNavigation({ onAdd }: BottomNavigationProps) {
  return (
    <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-3xl border-t border-white/85 bg-[var(--cream)]/88 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_35px_rgba(126,48,66,0.1)] backdrop-blur-xl md:bottom-4 md:rounded-[1.75rem] md:border md:px-4">
      <div className="grid grid-cols-5 gap-1">
        {links.map(({ href, label, icon: Icon }, index) => (
          <a
            key={href}
            href={href}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[0.7rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] ${index === 0 ? 'bg-[var(--soft-pink)] text-[var(--rose)]' : 'text-[var(--wine-soft)] hover:bg-white/60'}`}
          >
            <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
            {label}
          </a>
        ))}
        <button
          type="button"
          onClick={onAdd}
          className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[0.7rem] font-semibold text-[var(--wine-soft)] transition hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)]"
        >
          <span className="relative">
            <Heart aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
            <Plus aria-hidden="true" className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full bg-[var(--cream)]" strokeWidth={2.5} />
          </span>
          Thêm
        </button>
      </div>
    </nav>
  );
}
