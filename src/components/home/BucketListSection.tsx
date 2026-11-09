"use client";
import { useState } from "react";
import { Heart, Plus, Trash2, ChevronDown } from "lucide-react";
import { WoodenSign, Flowers } from "./StoryIllustrations";
import type { BucketItem } from "./types";
type BucketListSectionProps = {
  items: BucketItem[];
  newTitle: string;
  onNewTitleChange: (value: string) => void;
  onAdd: () => void;
  onToggle: (item: BucketItem) => void;
  onDelete: (id: number) => void;
  onDeleteCompleted: () => void;
};
export function BucketListSection({
  items,
  newTitle,
  onNewTitleChange,
  onAdd,
  onToggle,
  onDelete,
  onDeleteCompleted,
}: BucketListSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  return (
    <section
      id="bucket-list"
      className="bucket-scene garden-scene"
      aria-labelledby="bucket-title"
    >
      <div className="scene-content">
        <WoodenSign id="bucket-title">Bucket List</WoodenSign>
        <p className="scene-subtitle">Những điều nhỏ xíu, muốn làm cùng cậu.</p>
        <svg
          className="bucket-path"
          viewBox="0 0 800 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-60 25C100 85 680-35 780 75S-70 130 50 230"
            fill="none"
            stroke="#fff4df"
            strokeWidth="55"
            strokeLinecap="round"
          />
        </svg>
        <ul className={"bucket-goals " + (expanded ? "expanded" : "")}>
          {items.slice(0, expanded ? items.length : 3).map((item) => (
            <li
              key={item.id}
              className={
                "bucket-goal " + (item.is_completed ? "completed" : "")
              }
            >
              <span className="goal-marker" aria-hidden="true">
                <Heart />
              </span>
              <div className="goal-note">
                <label>
                  <input
                    type="checkbox"
                    checked={item.is_completed}
                    onChange={() => onToggle(item)}
                  />
                  <span>{item.title}</span>
                </label>
                <span className="goal-author">{item.created_by}</span>
                <button
                  className="icon-button goal-delete"
                  onClick={() => onDelete(item.id)}
                  aria-label={"Xóa " + item.title}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        {!items.length && (
          <p className="empty-story">
            Một chuyến đi, một bữa cơm, một ước mơ chung…
            <br />
            Mình bắt đầu từ đâu nhỉ? ♡
          </p>
        )}
        <button
          className="storybook-button sage-button"
          onClick={() => setAdding(!adding)}
          aria-expanded={adding}
        >
          <Plus size={22} /> Thêm mục tiêu
        </button>
        {adding && (
          <form
            className="goal-form"
            onSubmit={(e) => {
              e.preventDefault();
              onAdd();
            }}
          >
            <label htmlFor="new-bucket-item" className="sr-only">
              Mục tiêu mới
            </label>
            <input
              autoFocus
              id="new-bucket-item"
              value={newTitle}
              onChange={(e) => onNewTitleChange(e.target.value)}
              placeholder="Mình sẽ cùng nhau..."
              required
            />
            <button
              className="icon-button"
              type="submit"
              aria-label="Lưu mục tiêu"
            >
              <Plus />
            </button>
          </form>
        )}
        {items.length > 3 && (
          <button
            className="text-link"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? "Thu gọn" : "Tất cả " + items.length + " mục tiêu"}{" "}
            <ChevronDown size={15} />
          </button>
        )}
        {expanded && items.some((item) => item.is_completed) && (
          <button className="text-link" onClick={onDeleteCompleted}>
            Xóa việc đã hoàn thành
          </button>
        )}
      </div>
      <Flowers className="garden-flowers left-flowers" />
      <Flowers className="garden-flowers right-flowers" pink />
    </section>
  );
}
