"use client";
import { useState } from "react";
import { Bell, Menu, Orbit, X, Heart, ArrowUpRight } from "lucide-react";
type HomeHeaderProps = {
  userName: string | null;
  isSubscribed: boolean;
  onSubscribe: () => void;
  onChangeIdentity: () => void;
};
const links = [
  ["#home", "Về nhà"],
  ["#mood", "Tâm trạng"],
  ["#hug", "Gửi cái ôm"],
  ["#diary", "Love Diary"],
  ["#bucket-list", "Bucket List"],
  ["#memories", "Memories"],
  ["#love-note", "Lời nhắn viết tay"],
  ["#activity", "Hoạt động gần đây"],
];
export function HomeHeader({
  userName,
  isSubscribed,
  onSubscribe,
  onChangeIdentity,
}: HomeHeaderProps) {
  const [open, setOpen] = useState(false);
  return (
    <header className="story-header">
      <a
        className="story-brand"
        href="#home"
        aria-label="Our Own Universe — về đầu trang"
      >
        <span className="brand-orbit">
          <Orbit size={34} strokeWidth={1.4} />
          <Heart size={11} />
        </span>
        <span>Our Own Universe</span>
      </a>
      <nav className="desktop-links" aria-label="Điều hướng nhanh">
        <a href="#diary">Nhật ký</a>
        <a href="#bucket-list">Điều muốn làm</a>
        <a href="#memories">Kỷ niệm</a>
      </nav>
      <button
        className="menu-toggle"
        aria-label={open ? "Đóng menu" : "Mở menu"}
        aria-expanded={open}
        aria-controls="story-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <>
          <button
            className="menu-scrim"
            aria-label="Đóng menu điều hướng"
            onClick={() => setOpen(false)}
          />
          <nav
            id="story-menu"
            className="story-menu"
            aria-label="Tất cả tính năng"
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
            }}
          >
            <p>
              Góc nhỏ của hai đứa <Heart size={16} />
            </p>
            {links.map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => {
                  const target = document.getElementById(href.slice(1));
                  const parent = target?.closest("details");
                  if (parent) parent.open = true;
                  setOpen(false);
                }}
              >
                {label}
                <ArrowUpRight size={15} />
              </a>
            ))}
            <div className="menu-actions">
              <button
                onClick={() => {
                  setOpen(false);
                  onChangeIdentity();
                }}
              >
                Bạn là {userName ?? "…"} · Đổi tên
              </button>
              <button onClick={onSubscribe} disabled={isSubscribed}>
                <Bell size={16} />
                {isSubscribed ? "Đã bật thông báo" : "Nhận thông báo"}
              </button>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
