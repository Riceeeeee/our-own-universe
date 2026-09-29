'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { FloatingHearts } from '@/components/FloatingHearts';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ActivitySection } from '@/components/home/ActivitySection';
import { BottomNavigation } from '@/components/home/BottomNavigation';
import { BucketListSection } from '@/components/home/BucketListSection';
import { HomeHeader } from '@/components/home/HomeHeader';
import { HugSection } from '@/components/home/HugSection';
import { IdentityModal } from '@/components/home/IdentityModal';
import { MemoriesSection } from '@/components/home/MemoriesSection';
import { MoodSection } from '@/components/home/MoodSection';
import { RelationshipCounter } from '@/components/home/RelationshipCounter';
import type { ActivityLog, BucketItem, Memory } from '@/components/home/types';

const VAPID_PUBLIC_KEY = 'BDUq_avuUv7N_Wo1fRo_zYtqQnfjTak61W14G1Zgp-y1LreXJuOWRfPkQTDXoigf3zL5QZ8YQwHG4Uo1dPSpPY8';

export default function Home() {
  const [mood, setMood] = useState<number>(50);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const [presenceState, setPresenceState] = useState<Record<string, { isHugging: boolean }>>({});
  const [specialConnection, setSpecialConnection] = useState(false);
  const hugChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const stopHuggingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const heartShapeRef = useRef<ReturnType<typeof confetti.shapeFromPath> | null>(null);
  const [userName, setUserName] = useState<string | null>(() => {
    try {
      return localStorage.getItem('user_name');
    } catch {
      return null;
    }
  });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [bucketItems, setBucketItems] = useState<BucketItem[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [memories, setMemories] = useState<Memory[]>([]);
  const [newMemTitle, setNewMemTitle] = useState('');
  const [newMemContent, setNewMemContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [displayCount, setDisplayCount] = useState(6);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert("Tính năng này yêu cầu trình duyệt hỗ trợ Push API. Nếu bạn dùng iPhone, hãy chọn 'Thêm vào màn hình chính' (Add to Home Screen) để sử dụng nhé!");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Request permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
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
      const user = userName ?? 'Ẩn danh';
      await supabase.from('push_subscriptions').upsert({
        user_name: user,
        subscription: subscription.toJSON(),
      }, { onConflict: 'user_name' });

      setIsSubscribed(true);
      console.log('Push notification subscribed!');
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
    }
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        console.log('Service Worker registered with scope:', registration.scope);
      });
    }
  }, []);

  const computeElapsed = () => {
    const start = new Date(2025, 8, 15).getTime();
    const diff = Math.max(0, Date.now() - start);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  };
  const [elapsed, setElapsed] = useState(computeElapsed);

  const triggerHearts = useCallback(() => {
    const id = Date.now();
    const newHearts = Array.from({ length: 5 }).map((_, i) => ({
      id: id + i,
      x: Math.random() * 80 + 10,
    }));
    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id < id));
    }, 4500);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    const splashId = setTimeout(() => setShowSplash(false), 3500);
    return () => {
      clearTimeout(id);
      clearTimeout(splashId);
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
        .from('bucket_list')
        .select('id,title,created_by,is_completed,created_at')
        .order('created_at', { ascending: false });
      if (data) setBucketItems(data as BucketItem[]);
    };
    fetchBucket();
    const bucketChannel = supabase
      .channel('bucket-list')
      .on(
        'postgres_changes' as const,
        { event: 'INSERT', schema: 'public', table: 'bucket_list' },
        (payload: unknown) => {
          const p = payload as { new: BucketItem }
          setBucketItems((prev) => [p.new, ...prev]);
        }
      )
      .on(
        'postgres_changes' as const,
        { event: 'UPDATE', schema: 'public', table: 'bucket_list' },
        (payload: unknown) => {
          const p = payload as { new: BucketItem }
          setBucketItems((prev) =>
            prev.map((it) => (it.id === p.new.id ? p.new : it))
          );
        }
      )
      .on(
        'postgres_changes' as const,
        { event: 'DELETE', schema: 'public', table: 'bucket_list' },
        (payload: unknown) => {
          const p = payload as { old: { id: number } }
          setBucketItems((prev) => prev.filter((it) => it.id !== p.old.id));
        }
      )
      .subscribe();
    return () => {
      bucketChannel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchMemories = async () => {
      const { data } = await supabase
        .from('memories')
        .select('id,title,content,media_url,media_type,created_by,created_at')
        .order('created_at', { ascending: false });
      if (data) setMemories(data as Memory[]);
    };
    fetchMemories();

    const memoriesChannel = supabase
      .channel('memories-updates')
      .on(
        'postgres_changes' as const,
        { event: 'INSERT', schema: 'public', table: 'memories' },
        (payload: unknown) => {
          const p = payload as { new: Memory }
          setMemories((prev) => [p.new, ...prev]);
        }
      )
      .on(
        'postgres_changes' as const,
        { event: 'UPDATE', schema: 'public', table: 'memories' },
        (payload: unknown) => {
          const p = payload as { new: Memory }
          setMemories((prev) => prev.map(m => m.id === p.new.id ? p.new : m));
        }
      )
      .on(
        'postgres_changes' as const,
        { event: 'DELETE', schema: 'public', table: 'memories' },
        (payload: unknown) => {
          const p = payload as { old: { id: number } }
          setMemories((prev) => prev.filter(m => m.id !== p.old.id));
        }
      )
      .subscribe();

    return () => {
      memoriesChannel.unsubscribe();
    };
  }, []);

  const addBucketItem = async () => {
    const t = newTitle.trim();
    if (!t) return;
    const creator = userName ?? 'Ẩn danh';
    await supabase.from('bucket_list').insert({ title: t, created_by: creator, is_completed: false });
    setNewTitle('');
  };

  const uploadFile = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('memories_assets')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('memories_assets')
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
      let media_type: 'image' | 'audio' | undefined = undefined;

      if (selectedFile) {
        media_url = await uploadFile(selectedFile);
        media_type = selectedFile.type.startsWith('image/') ? 'image' : 'audio';
      }

      const creator = userName ?? 'Ẩn danh';
      await supabase.from('memories').insert({
        title: t,
        content: c,
        created_by: creator,
        media_url,
        media_type
      });
      
      // Success effect
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fb7185', '#fda4af', '#fff']
      });

      setNewMemTitle('');
      setNewMemContent('');
      setSelectedFile(null);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error adding memory:', error);
      alert('Có lỗi xảy ra khi tải lên tệp tin.');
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
        media_type = selectedFile.type.startsWith('image/') ? 'image' : 'audio';
      }

      await supabase.from('memories').update({
        title: t,
        content: c,
        media_url,
        media_type
      }).eq('id', editingMemory.id);
      
      setEditingMemory(null);
      setNewMemTitle('');
      setNewMemContent('');
      setSelectedFile(null);
    } catch (error) {
      console.error('Error updating memory:', error);
      alert('Có lỗi xảy ra khi cập nhật kỷ niệm.');
    } finally {
      setUploading(false);
    }
  };

  const deleteMemory = async (id: number) => {
    if (confirm('Bạn có chắc chắn muốn xóa kỷ niệm này không?')) {
      await supabase.from('memories').delete().eq('id', id);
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
    setNewMemTitle('');
    setNewMemContent('');
    setIsFormOpen(false);
  };

  const filteredMemories = memories.filter(mem => 
    mem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mem.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleBucketItem = async (item: BucketItem) => {
    await supabase.from('bucket_list').update({ is_completed: !item.is_completed }).eq('id', item.id);
  };

  const deleteBucketItem = async (id: number) => {
    await supabase.from('bucket_list').delete().eq('id', id);
  };

  const deleteCompletedItems = async () => {
    await supabase.from('bucket_list').delete().eq('is_completed', true);
  };
  const fireHeartConfetti = useCallback(() => {
    try {
      if (!heartShapeRef.current) {
        const heartPath = 'M24 42C24 42 6 32 6 18C6 12.477 10.477 8 16 8C19.534 8 22.706 9.797 24 12.5C25.294 9.797 28.466 8 32 8C37.523 8 42 12.477 42 18C42 32 24 42 24 42Z';
        heartShapeRef.current = confetti.shapeFromPath({ path: heartPath });
      }
      if (!heartShapeRef.current) return;
      const heartShape = heartShapeRef.current;
      let i = 0;
      const timer = setInterval(() => {
        const drift = (Math.random() - 0.5) * 0.6;
        const gravity = 0.4 + Math.random() * 0.5;
        confetti({
          shapes: [heartShape],
          particleCount: 1,
          colors: ['#FF0000'],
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

  const insertLog = useCallback(
    async (content: string) => {
      const name = userName ?? 'Ẩn danh';
      await supabase.from('mood_logs').insert({ content, user_name: name });
    },
    [userName]
  );

  // Fetch initial mood
  useEffect(() => {
    const fetchMood = async () => {
      const { data, error } = await supabase
        .from('moods')
        .select('mood_level')
        .eq('id', 1)
        .single();

      if (data) {
        setMood(data.mood_level);
      } else if (error) {
        console.error('Error fetching mood:', JSON.stringify(error, null, 2));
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
      .channel('mood-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'moods',
          filter: 'id=eq.1',
        },
        (payload) => {
          if (payload.new && typeof payload.new.mood_level === 'number') {
            setMood(payload.new.mood_level);
          }
        }
      )
      .subscribe();

    // 2. Listen to Broadcast for Hugs (self + others)
    const hugChannel = supabase.channel('global_hug_channel', {
      config: { 
        broadcast: { self: true },
        presence: { key: userName ?? 'Ẩn danh' }
      },
    });
    hugChannelRef.current = hugChannel;

    hugChannel
      .on('broadcast', { event: 'hug_sync_event' }, () => {
        // Show hearts + confetti
        triggerHearts();
        fireHeartConfetti();
        
        // Visual feedback (Pulse Effect)
        setShowPulse(true);
        setTimeout(() => setShowPulse(false), 1000);
      })
      .on('presence', { event: 'sync' }, () => {
        const state = hugChannel.presenceState<{ isHugging: boolean }>();
        console.log('Presence synced:', state); // Debug log
        const newState: Record<string, { isHugging: boolean }> = {};
        
        Object.keys(state).forEach(key => {
          // Dùng some() để kiểm tra nếu ít nhất một phiên kết nối đang hugging
          newState[key] = { isHugging: state[key].some(p => p.isHugging) };
        });
        
        setPresenceState(newState);
        
        // Logic Kết nối: Check if both Quang and Linh are hugging
        const isQuangHugging = newState['Quang']?.isHugging || false;
        const isLinhHugging = newState['Linh']?.isHugging || false;
        
        if (isQuangHugging && isLinhHugging) {
          setSpecialConnection(true);
        } else {
          setSpecialConnection(false);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await hugChannel.track({ isHugging: false });
        }
      });

    return () => {
      moodSubscription.unsubscribe();
      if (hugChannelRef.current) hugChannelRef.current.unsubscribe();
      if (stopHuggingTimerRef.current) clearTimeout(stopHuggingTimerRef.current);
    };
  }, [triggerHearts, fireHeartConfetti, userName]);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data } = await supabase
        .from('mood_logs')
        .select('content,user_name,created_at')
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setLogs(data);
    };
    fetchLogs();

    const logsChannel = supabase
      .channel('mood-logs')
      .on(
        'postgres_changes' as const,
        { event: 'INSERT', schema: 'public', table: 'mood_logs' },
        (payload: unknown) => {
          const p = payload as { new: { content: string; user_name: string; created_at: string } }
          setLogs((prev) => [p.new, ...prev].slice(0, 10));
        }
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
      .from('moods')
      .update({ mood_level: newMood, last_updated: new Date().toISOString() })
      .eq('id', 1);

    if (error) {
      console.error('Error updating mood:', error);
    }
    await insertLog(`đã cập nhật tâm trạng thành ${newMood}`);
  };

  const sendHug = async () => {
    // Local feedback is handled via broadcast (self: true)
    
    // Send to other user
    if (!hugChannelRef.current) {
      hugChannelRef.current = supabase.channel('global_hug_channel', {
        config: { 
          broadcast: { self: true },
          presence: { key: userName ?? 'Ẩn danh' }
        },
      }).subscribe();
    }
    
    const sender = userName ?? 'Quang';
    await hugChannelRef.current.send({
      type: 'broadcast',
      event: 'hug_sync_event',
      payload: { from: sender },
    });
    
    await insertLog('vừa gửi một cái ôm');
  };

  const startHugging = async () => {
    console.log('Start hugging...');
    // Clear stop timer if it exists
    if (stopHuggingTimerRef.current) {
      clearTimeout(stopHuggingTimerRef.current);
      stopHuggingTimerRef.current = null;
    }

    if (hugChannelRef.current) {
      const status = await hugChannelRef.current.track({ isHugging: true });
      console.log('Track status (start):', status);
    }
  };

  const stopHugging = async () => {
    console.log('Stop hugging (waiting 1.5s buffer)...');
    
    // Clear existing timer if any
    if (stopHuggingTimerRef.current) clearTimeout(stopHuggingTimerRef.current);

    // Buffer 1.5s before actually setting isHugging to false
    stopHuggingTimerRef.current = setTimeout(async () => {
      if (hugChannelRef.current) {
        const status = await hugChannelRef.current.track({ isHugging: false });
        console.log('Track status (stop):', status);
      }
      stopHuggingTimerRef.current = null;
    }, 1500);
  };

  // Tự động tắt SpecialConnection sau 30 giây và kích hoạt rung nhịp tim khi kết nối
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (specialConnection) {
      // Haptic Feedback: Nhịp tim khi kết nối thành công
      try {
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }
      } catch {
        console.log('Vibrate not supported');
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
    <>
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#fffdf9_0%,#fde9ea_48%,#f6cbd0_100%)] px-6 text-center"
          >
            <div className="absolute -left-20 top-1/3 h-56 w-56 rounded-full bg-white/55 blur-3xl" />
            <div className="absolute -right-20 bottom-1/4 h-64 w-64 rounded-full bg-[var(--blush)]/65 blur-3xl" />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65 }}
              className="relative"
            >
              <div className="mx-auto mb-5 text-5xl drop-shadow-sm" aria-hidden="true">🪐</div>
              <h1 className="font-serif text-4xl font-semibold tracking-[-0.02em] text-[var(--wine)] sm:text-6xl">
                Our Own Universe
              </h1>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted-rose)]">
                Quang <span className="text-[var(--coral)]">♥</span> Linh
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative min-h-[100dvh] overflow-x-hidden bg-[linear-gradient(180deg,#fff8f3_0%,#fdebec_35%,#fff8f3_100%)] text-[var(--foreground)]">
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-white/65 blur-3xl" />
          <div className="absolute -right-24 top-[28rem] h-80 w-80 rounded-full bg-[var(--blush)]/50 blur-3xl" />
          <div className="absolute bottom-24 left-1/3 h-64 w-64 rounded-full bg-white/55 blur-3xl" />
        </div>

        <FloatingHearts hearts={hearts} />

        <AnimatePresence>
          {showPulse && (
            <motion.div
              initial={{ scale: 0, opacity: 0.72 }}
              animate={{ scale: 3.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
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
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none fixed inset-0 z-[95] border-[3px] border-[var(--coral)]/55 shadow-[inset_0_0_55px_rgba(231,108,124,0.22)]"
            />
          )}
        </AnimatePresence>

        <div className="relative mx-auto w-full max-w-3xl space-y-5 px-4 pb-32 sm:px-6 md:space-y-6 md:pb-28">
          <HomeHeader userName={userName} isSubscribed={isSubscribed} onSubscribe={subscribeToPush} />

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
            onSendHug={sendHug}
            onStartHugging={startHugging}
            onStopHugging={stopHugging}
          />

          <div className="grid items-stretch gap-5 md:grid-cols-2 md:gap-6">
            <ActivitySection logs={logs} />
            <BucketListSection
              items={bucketItems}
              newTitle={newTitle}
              onNewTitleChange={setNewTitle}
              onAdd={addBucketItem}
              onToggle={toggleBucketItem}
              onDelete={deleteBucketItem}
              onDeleteCompleted={deleteCompletedItems}
            />
          </div>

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
        </div>

        {!userName && (
          <IdentityModal
            onSelect={(name) => {
              localStorage.setItem('user_name', name);
              setUserName(name);
            }}
          />
        )}

        <BottomNavigation onAdd={() => setIsFormOpen(true)} />
      </main>
    </>
  );
}
