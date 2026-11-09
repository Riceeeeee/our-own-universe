import {
  BellRing,
  BookHeart,
  Heart,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import type { ActivityLog } from "./types";

type ActivitySectionProps = {
  logs: ActivityLog[];
};

function activityIcon(content: string) {
  if (content.includes("nhật ký")) return BookHeart;
  if (content.includes("kỷ niệm")) return ImageIcon;
  if (content.includes("ôm")) return Heart;
  return Sparkles;
}

export function ActivitySection({ logs }: ActivitySectionProps) {
  return (
    <section
      aria-labelledby="activity-title"
      className="romantic-card h-full p-5 sm:p-6"
    >
      <div id="activity-title">
        <SectionHeading icon={BellRing} title="Hoạt động gần đây" />
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-label="Danh sách hoạt động"
        className="mt-4 max-h-72 space-y-1 overflow-y-auto pr-1"
      >
        {logs.map((log, index) => {
          const Icon = activityIcon(log.content);
          return (
            <div
              key={`${log.created_at}-${index}`}
              className="flex items-start gap-3 rounded-2xl px-1 py-2.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--soft-pink)] text-[var(--rose)]">
                <Icon aria-hidden="true" className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm leading-relaxed text-[var(--wine-soft)]">
                  <strong className="text-[var(--wine)]">
                    {log.user_name}
                  </strong>{" "}
                  {log.content}
                </p>
                <time
                  className="mt-0.5 block text-xs text-[var(--muted-rose)]"
                  dateTime={log.created_at}
                >
                  {new Date(log.created_at).toLocaleString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "2-digit",
                    month: "2-digit",
                  })}
                </time>
              </div>
            </div>
          );
        })}
        {logs.length === 0 && (
          <p className="py-8 text-center text-sm italic text-[var(--muted-rose)]">
            Chưa có hoạt động nào.
          </p>
        )}
      </div>
    </section>
  );
}
