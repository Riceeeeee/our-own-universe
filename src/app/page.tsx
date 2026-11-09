"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { FloatingHearts } from "@/components/FloatingHearts";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import confetti from "canvas-confetti";
import { ActivitySection } from "@/components/home/ActivitySection";
import { SunsetScene } from "@/components/home/StoryIllustrations";
import { BucketListSection } from "@/components/home/BucketListSection";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HugSection } from "@/components/home/HugSection";
import { IdentityModal } from "@/components/home/IdentityModal";
import { MemoriesSection } from "@/components/home/MemoriesSection";
import { MoodSection } from "@/components/home/MoodSection";
import { RelationshipCounter } from "@/components/home/RelationshipCounter";
import { LoveNoteSection } from "@/components/notes/LoveNoteSection";
import { DiarySection } from "@/components/home/DiarySection";
import type {
  ActivityLog,
  BucketItem,
  DiaryEntry,
  LoveNote,
  Memory,
} from "@/components/home/types";

const VAPID_PUBLIC_KEY =
  "BDUq_avuUv7N_Wo1fRo_zYtqQnfjTak61W14G1Zgp-y1LreXJuOWRfPkQTDXoigf3zL5QZ8YQwHG4Uo1dPSpPY8";
const HOLD_MATCH_WINDOW_MS = 5000;
const HOLD_RELEASE_GRACE_MS = 650;
const HUG_EFFECT_DURATION_MS = 950;

export default function Home() {
  const [mood, setMood] = useState<number>(50);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [changingIdentity, setChangingIdentity] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const [pendingHugs, setPendingHugs] = useState(0);
  const [hugSequence, setHugSequence] = useState(0);
  const [presenceState, setPresenceState] = useState<
    Record<string, { isHugging: boolean }>
  >({});
  const [specialConnection, setSpecialConnection] = useState(false);
  const hugChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(
    null,
  );
  const stopHuggingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hugEffectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const holdSignalsRef = useRef<Record<string, number>>({});
  const heartShapeRef = useRef<ReturnType<
    typeof confetti.shapeFromPath
  > | null>(null);
  const [userName, setUserName] = useState<string | null>(() => {
    try {
      return localStorage.getItem("user_name");
    } catch {
      return null;
    }
  });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [bucketItems, setBucketItems] = useState<BucketItem[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [memories, setMemories] = useState<Memory[]>([]);
  const [newMemTitle, setNewMemTitle] = useState("");
  const [newMemContent, setNewMemContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [displayCount, setDisplayCount] = useState(6);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loveNote, setLoveNote] = useState<LoveNote | null>(null);
  const [loveNoteLoading, setLoveNoteLoading] = useState(true);
  const [isLoveNoteComposerOpen, setIsLoveNoteComposerOpen] = useState(false);
  const [sendingLoveNote, setSendingLoveNote] = useState(false);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribeToPush = async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      alert(
        "Tính năng này yêu cầu trình duyệt hỗ trợ Push API. Nếu bạn dùng iPhone, hãy chọn 'Thêm vào màn hình chính' (Add to Home Screen) để sử dụng nhé!",
      );
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      // Request permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        console.warn("Notification permission denied");
        return;
      }

      // Check if already subscribed
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      // Save subscription to Supabase
      const user = userName ?? "Ẩn danh";
      await supabase.from("push_subscriptions").upsert(
        {
          user_name: user,
          subscription: subscription.toJSON(),
        },
        { onConflict: "user_name" },
      );

      setIsSubscribed(true);
      console.log("Push notification subscribed!");
    } catch (error) {
      console.error("Error subscribing to push notifications:", error);
    }
  };

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.warn("Service Worker registration unavailable:", error);
      });
    }
  }, []);

  useEffect(() => {
    if (!userName) {
      setLoveNoteLoading(false);
      return;
    }

    const fetchLoveNote = async () => {
      setLoveNoteLoading(true);
      try {
        const requestedId = new URLSearchParams(window.location.search).get(
          "note",
        );
        const baseQuery = supabase
          .from("love_notes")
          .select(
            "id,sender_name,recipient_name,storage_path,caption,created_at,expires_at,seen_at",
          )
          .gt("expires_at", new Date().toISOString());

        const { data, error } =
          requestedId && /^\d+$/.test(requestedId)
            ? await baseQuery.eq("id", Number(requestedId)).maybeSingle()
            : await baseQuery
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

        if (error) throw error;
        if (!data) {
          setLoveNote(null);
          return;
        }

        const note = data as LoveNote;
        const secondsUntilExpiry = Math.max(
          60,
          Math.ceil((new Date(note.expires_at).getTime() - Date.now()) / 1000),
        );
        const { data: signedUrlData, error: signedUrlError } =
          await supabase.storage
            .from("love_notes")
            .createSignedUrl(note.storage_path, secondsUntilExpiry);

        if (signedUrlError) throw signedUrlError;
        setLoveNote({ ...note, image_url: signedUrlData.signedUrl });

        if (note.recipient_name === userName && !note.seen_at) {
          await supabase
            .from("love_notes")
            .update({ seen_at: new Date().toISOString() })
            .eq("id", note.id);
        }
      } catch (error) {
        console.error("Error fetching love note:", error);
        setLoveNote(null);
      } finally {
        setLoveNoteLoading(false);
      }
    };

    fetchLoveNote();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") fetchLoveNote();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () =>
      document.removeEventListener("visibilitychange", refreshWhenVisible);
  }, [userName]);

  const computeElapsed = () => {
    const start = new Date("2025-09-15T00:00:00+07:00").getTime();
    const diff = Math.max(0, Date.now() - start);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  };
  const [elapsed, setElapsed] = useState(computeElapsed);

  const triggerHearts = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = Date.now();
    const newHearts = Array.from({ length: 5 }).map((_, i) => ({
      id: id + i,
      x: Math.random() * 80 + 10,
    }));
    const newHeartIds = new Set(newHearts.map((heart) => heart.id));
    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((heart) => !newHeartIds.has(heart.id)));
    }, 4500);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => {
      clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => {
      setElapsed(computeElapsed());
    }, 1000);
    return () => clearInterval(id);
  }, [mounted]);

  useEffect(() => {
    const fetchBucket = async () => {
      const { data } = await supabase
        .from("bucket_list")
        .select("id,title,created_by,is_completed,created_at")
        .order("created_at", { ascending: false });
      if (data) setBucketItems(data as BucketItem[]);
    };
    fetchBucket();
    const bucketChannel = supabase
      .channel("bucket-list")
      .on(
        "postgres_changes" as const,
        { event: "INSERT", schema: "public", table: "bucket_list" },
        (payload: unknown) => {
          const p = payload as { new: BucketItem };
          setBucketItems((prev) => [p.new, ...prev]);
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "UPDATE", schema: "public", table: "bucket_list" },
        (payload: unknown) => {
          const p = payload as { new: BucketItem };
          setBucketItems((prev) =>
            prev.map((it) => (it.id === p.new.id ? p.new : it)),
          );
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "DELETE", schema: "public", table: "bucket_list" },
        (payload: unknown) => {
          const p = payload as { old: { id: number } };
          setBucketItems((prev) => prev.filter((it) => it.id !== p.old.id));
        },
      )
      .subscribe();
    return () => {
      bucketChannel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchMemories = async () => {
      const { data } = await supabase
        .from("memories")
        .select("id,title,content,media_url,media_type,created_by,created_at")
        .order("created_at", { ascending: false });
      if (data) setMemories(data as Memory[]);
    };
    fetchMemories();

    const memoriesChannel = supabase
      .channel("memories-updates")
      .on(
        "postgres_changes" as const,
        { event: "INSERT", schema: "public", table: "memories" },
        (payload: unknown) => {
          const p = payload as { new: Memory };
          setMemories((prev) => [p.new, ...prev]);
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "UPDATE", schema: "public", table: "memories" },
        (payload: unknown) => {
          const p = payload as { new: Memory };
          setMemories((prev) =>
            prev.map((m) => (m.id === p.new.id ? p.new : m)),
          );
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "DELETE", schema: "public", table: "memories" },
        (payload: unknown) => {
          const p = payload as { old: { id: number } };
          setMemories((prev) => prev.filter((m) => m.id !== p.old.id));
        },
      )
      .subscribe();

    return () => {
      memoriesChannel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchDiary = async () => {
      const { data, error } = await supabase
        .from("diary_entries")
        .select(
          "id,author_name,entry_date,day_number,content,mood_tag,reactions,created_at,updated_at",
        )
        .order("day_number", { ascending: false })
        .order("created_at", { ascending: false });
      if (data) {
        setDiaryEntries(data as DiaryEntry[]);
      } else if (error) {
        console.error("Error fetching diary entries:", error);
      }
    };
    fetchDiary();

    const diaryChannel = supabase
      .channel("diary-entries-channel")
      .on(
        "postgres_changes" as const,
        { event: "INSERT", schema: "public", table: "diary_entries" },
        (payload: unknown) => {
          const p = payload as { new: DiaryEntry };
          setDiaryEntries((prev) => {
            if (prev.some((e) => e.id === p.new.id)) return prev;
            return [p.new, ...prev].sort(
              (a, b) =>
                b.day_number - a.day_number ||
                new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime(),
            );
          });
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "UPDATE", schema: "public", table: "diary_entries" },
        (payload: unknown) => {
          const p = payload as { new: DiaryEntry };
          setDiaryEntries((prev) =>
            prev.map((it) => (it.id === p.new.id ? p.new : it)),
          );
        },
      )
      .on(
        "postgres_changes" as const,
        { event: "DELETE", schema: "public", table: "diary_entries" },
        (payload: unknown) => {
          const p = payload as { old: { id: number } };
          setDiaryEntries((prev) => prev.filter((it) => it.id !== p.old.id));
        },
      )
      .subscribe();

    return () => {
      diaryChannel.unsubscribe();
    };
  }, []);

  const addBucketItem = async () => {
    const t = newTitle.trim();
    if (!t) return;
    const creator = userName ?? "Ẩn danh";
    await supabase
      .from("bucket_list")
      .insert({ title: t, created_by: creator, is_completed: false });
    setNewTitle("");
  };

  const uploadFile = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("memories_assets")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("memories_assets")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const addMemory = async () => {
    const t = newMemTitle.trim();
    const c = newMemContent.trim();
    if (!t || !c) return;

    setUploading(true);
    try {
      let media_url = undefined;
      let media_type: "image" | "audio" | undefined = undefined;

      if (selectedFile) {
        media_url = await uploadFile(selectedFile);
        media_type = selectedFile.type.startsWith("image/") ? "image" : "audio";
      }

      const creator = userName ?? "Ẩn danh";
      await supabase.from("memories").insert({
        title: t,
        content: c,
        created_by: creator,
        media_url,
        media_type,
      });

      // Success effect
      confetti({
        disableForReducedMotion: true,
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#fb7185", "#fda4af", "#fff"],
      });

      setNewMemTitle("");
      setNewMemContent("");
      setSelectedFile(null);
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error adding memory:", error);
      alert("Có lỗi xảy ra khi tải lên tệp tin.");
    } finally {
      setUploading(false);
    }
  };

  const updateMemory = async () => {
    if (!editingMemory) return;
    const t = newMemTitle.trim();
    const c = newMemContent.trim();
    if (!t || !c) return;

    setUploading(true);
    try {
      let media_url = editingMemory.media_url;
      let media_type = editingMemory.media_type;

      if (selectedFile) {
        media_url = await uploadFile(selectedFile);
        media_type = selectedFile.type.startsWith("image/") ? "image" : "audio";
      }

      await supabase
        .from("memories")
        .update({
          title: t,
          content: c,
          media_url,
          media_type,
        })
        .eq("id", editingMemory.id);

      setEditingMemory(null);
      setIsFormOpen(false);
      setNewMemTitle("");
      setNewMemContent("");
      setSelectedFile(null);
    } catch (error) {
      console.error("Error updating memory:", error);
      alert("Có lỗi xảy ra khi cập nhật kỷ niệm.");
    } finally {
      setUploading(false);
    }
  };

  const sendLoveNote = async (image: Blob, caption: string) => {
    if (!userName) return false;

    setSendingLoveNote(true);
    const recipientName = userName === "Quang" ? "Linh" : "Quang";
    const fileName = `${Date.now()}-${crypto.randomUUID()}.png`;
    const storagePath = `${recipientName.toLowerCase()}/${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("love_notes")
        .upload(storagePath, image, {
          cacheControl: "3600",
          contentType: "image/png",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data, error: insertError } = await supabase
        .from("love_notes")
        .insert({
          sender_name: userName,
          recipient_name: recipientName,
          storage_path: storagePath,
          caption: caption || null,
        })
        .select(
          "id,sender_name,recipient_name,storage_path,caption,created_at,expires_at,seen_at",
        )
        .single();

      if (insertError) {
        await supabase.storage.from("love_notes").remove([storagePath]);
        throw insertError;
      }

      const note = data as LoveNote;
      const secondsUntilExpiry = Math.max(
        60,
        Math.ceil((new Date(note.expires_at).getTime() - Date.now()) / 1000),
      );
      const { data: signedUrlData, error: signedUrlError } =
        await supabase.storage
          .from("love_notes")
          .createSignedUrl(storagePath, secondsUntilExpiry);

      if (signedUrlError) {
        console.error(
          "Love note saved but preview URL failed:",
          signedUrlError,
        );
        setLoveNote(note);
      } else {
        setLoveNote({ ...note, image_url: signedUrlData.signedUrl });
      }

      const { error: pushError } = await supabase.functions.invoke(
        "send-push",
        {
          body: { table: "love_notes", record: note },
        },
      );
      if (pushError) {
        console.error(
          "Love note saved but push notification failed:",
          pushError,
        );
      }

      confetti({
        disableForReducedMotion: true,
        particleCount: 70,
        spread: 58,
        origin: { y: 0.68 },
        colors: ["#b84460", "#e76c7c", "#f9dadd", "#fff8f3"],
      });
      return true;
    } catch (error) {
      console.error("Error sending love note:", error);
      alert("Chưa gửi được lời nhắn. Bạn thử lại giúp mình nhé.");
      return false;
    } finally {
      setSendingLoveNote(false);
    }
  };

  const deleteMemory = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa kỷ niệm này không?")) {
      await supabase.from("memories").delete().eq("id", id);
    }
  };

  const startEditing = (mem: Memory) => {
    setEditingMemory(mem);
    setNewMemTitle(mem.title);
    setNewMemContent(mem.content);
    setIsFormOpen(true);
  };

  const cancelEditing = () => {
    setEditingMemory(null);
    setIsFormOpen(false);
    setNewMemTitle("");
    setNewMemContent("");
    setSelectedFile(null);
    setIsFormOpen(false);
  };

  const filteredMemories = memories.filter(
    (mem) =>
      mem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleBucketItem = async (item: BucketItem) => {
    setBucketItems((previous) =>
      previous.map((goal) =>
        goal.id === item.id
          ? { ...goal, is_completed: !item.is_completed }
          : goal,
      ),
    );
    const { error } = await supabase
      .from("bucket_list")
      .update({ is_completed: !item.is_completed })
      .eq("id", item.id);
    if (error) {
      setBucketItems((previous) =>
        previous.map((goal) =>
          goal.id === item.id
            ? { ...goal, is_completed: item.is_completed }
            : goal,
        ),
      );
      console.error("Error updating goal:", error);
    } else if (!item.is_completed) {
      confetti({
        particleCount: 28,
        spread: 45,
        origin: { y: 0.65 },
        colors: ["#efafbb", "#b8cd9b", "#fff7ed"],
        disableForReducedMotion: true,
      });
    }
  };

  const deleteBucketItem = async (id: number) => {
    await supabase.from("bucket_list").delete().eq("id", id);
  };

  const deleteCompletedItems = async () => {
    await supabase.from("bucket_list").delete().eq("is_completed", true);
  };

  const addDiaryEntry = async (entry: {
    day_number: number;
    entry_date: string;
    content: string;
    mood_tag?: string;
  }) => {
    const author = userName ?? "Ẩn danh";
    const { data, error } = await supabase
      .from("diary_entries")
      .insert({
        author_name: author,
        day_number: entry.day_number,
        entry_date: entry.entry_date,
        content: entry.content,
        mood_tag: entry.mood_tag ?? null,
        reactions: { Quang: null, Linh: null },
      })
      .select(
        "id,author_name,entry_date,day_number,content,mood_tag,reactions,created_at,updated_at",
      )
      .single();

    if (error) {
      console.error("Error adding diary entry:", error);
      alert("Chưa lưu được dòng nhật ký. Bạn kiểm tra lại nhé.");
      return;
    }

    if (data) {
      setDiaryEntries((prev) => {
        if (prev.some((e) => e.id === data.id)) return prev;
        return [data as DiaryEntry, ...prev].sort(
          (a, b) =>
            b.day_number - a.day_number ||
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
      });
    }

    confetti({
      disableForReducedMotion: true,
      particleCount: 55,
      spread: 60,
      origin: { y: 0.65 },
      colors: ["#b84460", "#e76c7c", "#fda4af"],
    });

    await insertLog(`vừa ghi nhật ký Ngày ${entry.day_number}`);

    try {
      await supabase.functions.invoke("send-push", {
        body: {
          table: "diary_entries",
          record: { ...data, author_name: author },
        },
      });
    } catch {
      // Best-effort push notification
    }
  };

  const updateDiaryEntry = async (
    id: number,
    content: string,
    mood_tag?: string,
  ) => {
    const { data, error } = await supabase
      .from("diary_entries")
      .update({
        content,
        mood_tag: mood_tag ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(
        "id,author_name,entry_date,day_number,content,mood_tag,reactions,created_at,updated_at",
      )
      .single();

    if (error) {
      console.error("Error updating diary entry:", error);
      alert("Chưa cập nhật được dòng nhật ký.");
      return;
    }

    if (data) {
      setDiaryEntries((prev) =>
        prev.map((item) => (item.id === id ? (data as DiaryEntry) : item)),
      );
    }
  };

  const deleteDiaryEntry = async (id: number) => {
    const { error } = await supabase
      .from("diary_entries")
      .delete()
      .eq("id", id);
    if (error) {
      console.error("Error deleting diary entry:", error);
      alert("Chưa xóa được dòng nhật ký.");
      return;
    }
    setDiaryEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const reactToDiaryEntry = async (id: number, emoji: string) => {
    if (!userName) return;
    const target = diaryEntries.find((e) => e.id === id);
    if (!target) return;

    const currentReaction = target.reactions?.[userName];
    const nextReaction = currentReaction === emoji ? null : emoji;
    const updatedReactions = {
      ...(target.reactions || {}),
      [userName]: nextReaction,
    };

    // Optimistic update
    setDiaryEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, reactions: updatedReactions } : e,
      ),
    );

    const { error } = await supabase
      .from("diary_entries")
      .update({
        reactions: updatedReactions,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error reacting to diary entry:", error);
      // Revert on error
      setDiaryEntries((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, reactions: target.reactions } : e,
        ),
      );
    }
  };

  const fireHeartConfetti = useCallback(() => {
    try {
      if (!heartShapeRef.current) {
        const heartPath =
          "M24 42C24 42 6 32 6 18C6 12.477 10.477 8 16 8C19.534 8 22.706 9.797 24 12.5C25.294 9.797 28.466 8 32 8C37.523 8 42 12.477 42 18C42 32 24 42 24 42Z";
        heartShapeRef.current = confetti.shapeFromPath({ path: heartPath });
      }
      if (!heartShapeRef.current) return;
      const heartShape = heartShapeRef.current;
      let i = 0;
      const timer = setInterval(() => {
        const drift = (Math.random() - 0.5) * 0.6;
        const gravity = 0.4 + Math.random() * 0.5;
        confetti({
          disableForReducedMotion: true,
          shapes: [heartShape],
          particleCount: 1,
          colors: ["#FF0000"],
          scalar: 3.5,
          origin: { x: 0.5, y: 0.7 },
          drift,
          gravity,
          ticks: 250,
        });
        i += 1;
        if (i >= 10) clearInterval(timer);
      }, 100);
    } catch {}
  }, []);

  const enqueueHugEffect = useCallback(() => {
    setPendingHugs((current) => Math.min(current + 1, 20));
  }, []);

  useEffect(() => {
    if (showPulse || pendingHugs === 0) return;

    setShowPulse(true);
    setHugSequence((current) => current + 1);
    triggerHearts();
    fireHeartConfetti();

    hugEffectTimerRef.current = setTimeout(() => {
      setShowPulse(false);
      setPendingHugs((current) => Math.max(0, current - 1));
      hugEffectTimerRef.current = null;
    }, HUG_EFFECT_DURATION_MS);
  }, [fireHeartConfetti, pendingHugs, showPulse, triggerHearts]);

  useEffect(() => {
    return () => {
      if (hugEffectTimerRef.current) clearTimeout(hugEffectTimerRef.current);
    };
  }, []);

  const registerHoldSignal = useCallback((name: string, isHugging: boolean) => {
    if (!isHugging || (name !== "Quang" && name !== "Linh")) return;

    const now = Date.now();
    holdSignalsRef.current[name] = now;
    const quangStartedAt = holdSignalsRef.current.Quang;
    const linhStartedAt = holdSignalsRef.current.Linh;

    if (
      quangStartedAt &&
      linhStartedAt &&
      now - quangStartedAt <= HOLD_MATCH_WINDOW_MS &&
      now - linhStartedAt <= HOLD_MATCH_WINDOW_MS
    ) {
      setSpecialConnection(true);
    }
  }, []);

  const insertLog = useCallback(
    async (content: string) => {
      const name = userName ?? "Ẩn danh";
      await supabase.from("mood_logs").insert({ content, user_name: name });
    },
    [userName],
  );

  // Fetch initial mood
  useEffect(() => {
    const fetchMood = async () => {
      const { data, error } = await supabase
        .from("moods")
        .select("mood_level")
        .eq("id", 1)
        .single();

      if (data) {
        setMood(data.mood_level);
      } else if (error) {
        console.error("Error fetching mood:", JSON.stringify(error, null, 2));
        // Optional: Create row if not exists (usually better to do in SQL setup)
      }
      setLoading(false);
    };

    fetchMood();
  }, []);

  // Realtime subscription
  useEffect(() => {
    // 1. Listen to DB changes for Mood
    const moodSubscription = supabase
      .channel("mood-updates")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "moods",
          filter: "id=eq.1",
        },
        (payload) => {
          if (payload.new && typeof payload.new.mood_level === "number") {
            setMood(payload.new.mood_level);
          }
        },
      )
      .subscribe();

    // 2. Listen to Broadcast for Hugs (self + others)
    const hugChannel = supabase.channel("global_hug_channel", {
      config: {
        broadcast: { self: true },
        presence: { key: userName ?? "Ẩn danh" },
      },
    });
    hugChannelRef.current = hugChannel;

    hugChannel
      .on("broadcast", { event: "hug_sync_event" }, () => {
        enqueueHugEffect();
      })
      .on("broadcast", { event: "hug_hold_event" }, (message) => {
        const payload = message.payload as {
          userName?: string;
          isHugging?: boolean;
        };
        if (payload.userName) {
          registerHoldSignal(payload.userName, payload.isHugging === true);
        }
      })
      .on("presence", { event: "sync" }, () => {
        const state = hugChannel.presenceState<{ isHugging: boolean }>();
        console.log("Presence synced:", state); // Debug log
        const newState: Record<string, { isHugging: boolean }> = {};

        Object.keys(state).forEach((key) => {
          // Dùng some() để kiểm tra nếu ít nhất một phiên kết nối đang hugging
          newState[key] = { isHugging: state[key].some((p) => p.isHugging) };
        });

        setPresenceState(newState);

        // Logic Kết nối: Check if both Quang and Linh are hugging
        const isQuangHugging = newState["Quang"]?.isHugging || false;
        const isLinhHugging = newState["Linh"]?.isHugging || false;

        // Presence remains the source of truth for live indicators. Once a
        // connection is found, keep the celebration latched instead of
        // immediately turning it off on a slower follow-up sync.
        if (isQuangHugging && isLinhHugging) setSpecialConnection(true);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await hugChannel.track({ isHugging: false });
        }
      });

    return () => {
      moodSubscription.unsubscribe();
      if (hugChannelRef.current) hugChannelRef.current.unsubscribe();
      if (stopHuggingTimerRef.current)
        clearTimeout(stopHuggingTimerRef.current);
    };
  }, [enqueueHugEffect, registerHoldSignal, userName]);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data } = await supabase
        .from("mood_logs")
        .select("content,user_name,created_at")
        .order("created_at", { ascending: false })
        .limit(10);
      if (data) setLogs(data);
    };
    fetchLogs();

    const logsChannel = supabase
      .channel("mood-logs")
      .on(
        "postgres_changes" as const,
        { event: "INSERT", schema: "public", table: "mood_logs" },
        (payload: unknown) => {
          const p = payload as {
            new: { content: string; user_name: string; created_at: string };
          };
          setLogs((prev) => [p.new, ...prev].slice(0, 10));
        },
      )
      .subscribe();

    return () => {
      logsChannel.unsubscribe();
    };
  }, []);

  const handleMoodChange = (value: number[]) => {
    setMood(value[0]);
  };

  const handleMoodCommit = async (value: number[]) => {
    const newMood = value[0];
    // Update DB
    const { error } = await supabase
      .from("moods")
      .update({ mood_level: newMood, last_updated: new Date().toISOString() })
      .eq("id", 1);

    if (error) {
      console.error("Error updating mood:", error);
    }
    await insertLog(`đã cập nhật tâm trạng thành ${newMood}`);
  };

  const sendHug = async () => {
    // Local feedback is handled via broadcast (self: true)

    // Send to other user
    if (!hugChannelRef.current) {
      hugChannelRef.current = supabase
        .channel("global_hug_channel", {
          config: {
            broadcast: { self: true },
            presence: { key: userName ?? "Ẩn danh" },
          },
        })
        .subscribe();
    }

    const sender = userName ?? "Quang";
    await hugChannelRef.current.send({
      type: "broadcast",
      event: "hug_sync_event",
      payload: { from: sender },
    });

    await insertLog("vừa gửi một cái ôm");
  };

  const startHugging = async () => {
    if (stopHuggingTimerRef.current) {
      clearTimeout(stopHuggingTimerRef.current);
      stopHuggingTimerRef.current = null;
    }

    const channel = hugChannelRef.current;
    if (!channel) return;

    const sender = userName ?? "Ẩn danh";
    registerHoldSignal(sender, true);

    // Broadcast gives the other device a fast handshake while Presence keeps
    // the durable live state and online indicators in sync.
    await Promise.all([
      channel.send({
        type: "broadcast",
        event: "hug_hold_event",
        payload: { userName: sender, isHugging: true },
      }),
      channel.track({ isHugging: true }),
    ]);
  };

  const stopHugging = () => {
    if (stopHuggingTimerRef.current) clearTimeout(stopHuggingTimerRef.current);

    stopHuggingTimerRef.current = setTimeout(async () => {
      const channel = hugChannelRef.current;
      const sender = userName ?? "Ẩn danh";

      if (channel) {
        await Promise.all([
          channel.send({
            type: "broadcast",
            event: "hug_hold_event",
            payload: { userName: sender, isHugging: false },
          }),
          channel.track({ isHugging: false }),
        ]);
      }
      stopHuggingTimerRef.current = null;
    }, HOLD_RELEASE_GRACE_MS);
  };

  // Tự động tắt SpecialConnection sau 30 giây và kích hoạt rung nhịp tim khi kết nối
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (specialConnection) {
      // Haptic Feedback: Nhịp tim khi kết nối thành công
      try {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
      } catch {
        console.log("Vibrate not supported");
      }

      timer = setTimeout(() => {
        setSpecialConnection(false);
      }, 30000);
    }
    return () => clearTimeout(timer);
  }, [specialConnection]);

  if (!mounted) {
    return <div className="min-h-[100dvh] bg-[var(--cream)]" />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <main id="home" className="storybook-world">
        <a href="#mood" className="skip-link">
          Đến nội dung chính
        </a>
        <FloatingHearts hearts={hearts} />

        <AnimatePresence>
          {showPulse && (
            <motion.div
              initial={{ scale: 0, opacity: 0.72 }}
              animate={{ scale: 3.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center"
            >
              <div className="h-64 w-64 rounded-full border border-[var(--coral)]/35 bg-[var(--soft-pink)]/55 blur-xl" />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {specialConnection && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.28, 0.62, 0.28] }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none fixed inset-0 z-[95] border-[3px] border-[var(--coral)]/55 shadow-[inset_0_0_55px_rgba(231,108,124,0.22)]"
            />
          )}
        </AnimatePresence>

        <div className="story-journey">
          <HomeHeader
            userName={userName}
            isSubscribed={isSubscribed}
            onSubscribe={subscribeToPush}
            onChangeIdentity={() => setChangingIdentity(true)}
          />

          <RelationshipCounter elapsed={elapsed} />

          <MoodSection
            mood={mood}
            loading={loading}
            onValueChange={handleMoodChange}
            onValueCommit={handleMoodCommit}
          />

          <HugSection
            presenceState={presenceState}
            specialConnection={specialConnection}
            isPlayingHug={showPulse}
            pendingHugs={pendingHugs}
            hugSequence={hugSequence}
            onSendHug={sendHug}
            onStartHugging={startHugging}
            onStopHugging={stopHugging}
          />

          <DiarySection
            entries={diaryEntries}
            userName={userName}
            onAdd={addDiaryEntry}
            onUpdate={updateDiaryEntry}
            onDelete={deleteDiaryEntry}
            onReact={reactToDiaryEntry}
          />

          <BucketListSection
            items={bucketItems}
            newTitle={newTitle}
            onNewTitleChange={setNewTitle}
            onAdd={addBucketItem}
            onToggle={toggleBucketItem}
            onDelete={deleteBucketItem}
            onDeleteCompleted={deleteCompletedItems}
          />

          <MemoriesSection
            memories={filteredMemories}
            displayCount={displayCount}
            searchQuery={searchQuery}
            isFormOpen={isFormOpen}
            editingMemory={editingMemory}
            newTitle={newMemTitle}
            newContent={newMemContent}
            selectedFile={selectedFile}
            uploading={uploading}
            onSearchChange={setSearchQuery}
            onOpenForm={() => setIsFormOpen(true)}
            onCancelForm={cancelEditing}
            onTitleChange={setNewMemTitle}
            onContentChange={setNewMemContent}
            onFileChange={setSelectedFile}
            onSubmit={editingMemory ? updateMemory : addMemory}
            onEdit={startEditing}
            onDelete={deleteMemory}
            onLoadMore={() => setDisplayCount((previous) => previous + 6)}
          />
          <aside className="secondary-garden">
            <details className="secondary-disclosure">
              <summary>
                Lời nhắn viết tay <span>♡</span>
              </summary>
              <LoveNoteSection
                note={loveNote}
                loading={loveNoteLoading}
                userName={userName}
                isComposerOpen={isLoveNoteComposerOpen}
                sending={sendingLoveNote}
                onOpenComposer={() => setIsLoveNoteComposerOpen(true)}
                onCloseComposer={() => setIsLoveNoteComposerOpen(false)}
                onSend={sendLoveNote}
              />
            </details>
            <details className="secondary-disclosure" id="activity">
              <summary>
                Dấu chân trong vũ trụ <span>♡</span>
              </summary>
              <ActivitySection logs={logs} />
            </details>
          </aside>
          <SunsetScene />
        </div>

        {(!userName || changingIdentity) && (
          <IdentityModal
            onSelect={(name) => {
              localStorage.setItem("user_name", name);
              setUserName(name);
              setChangingIdentity(false);
            }}
          />
        )}
      </main>
    </MotionConfig>
  );
}
