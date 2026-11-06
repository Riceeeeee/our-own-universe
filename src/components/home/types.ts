export type ElapsedTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type ActivityLog = {
  content: string;
  user_name: string;
  created_at: string;
};

export type BucketItem = {
  id: number;
  title: string;
  created_by: string;
  is_completed: boolean;
  created_at: string;
};

export type Memory = {
  id: number;
  title: string;
  content: string;
  media_url?: string;
  media_type?: 'image' | 'audio';
  created_by: string;
  created_at: string;
};

export type LoveNote = {
  id: number;
  sender_name: string;
  recipient_name: string;
  storage_path: string;
  caption?: string | null;
  created_at: string;
  expires_at: string;
  seen_at?: string | null;
  image_url?: string;
};

export type DiaryEntry = {
  id: number;
  author_name: string;
  entry_date: string;
  day_number: number;
  content: string;
  mood_tag?: string | null;
  reactions: Record<string, string | null>;
  created_at: string;
  updated_at?: string;
};

