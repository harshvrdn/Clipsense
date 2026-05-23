-- Run this in the Supabase SQL editor

-- Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro')),
  credits_used INTEGER DEFAULT 0,
  credits_limit INTEGER DEFAULT 3,
  dodo_customer_id TEXT,
  dodo_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id),
  youtube_url TEXT NOT NULL,
  video_id TEXT NOT NULL,
  title TEXT,
  channel TEXT,
  duration_seconds INTEGER,
  status TEXT DEFAULT 'pending'
    CHECK (status IN ('pending','processing','done','failed')),
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.summaries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id UUID REFERENCES public.videos(id) ON DELETE CASCADE,
  tldr TEXT,
  bullets JSONB,
  full_text TEXT,
  topics JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.clips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  video_id UUID REFERENCES public.videos(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  start_time INTEGER NOT NULL,
  end_time INTEGER NOT NULL,
  reason TEXT NOT NULL,
  importance_score INTEGER CHECK (importance_score BETWEEN 1 AND 10),
  clip_type TEXT CHECK (clip_type IN
    ('key_insight','quote','definition','example','conclusion','hook')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE clips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own their data" ON profiles
  FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users own their videos" ON videos
  FOR ALL USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Users see their summaries" ON summaries
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM videos v WHERE v.id = video_id AND (v.user_id = auth.uid() OR v.user_id IS NULL))
  );
CREATE POLICY "Users see their clips" ON clips
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM videos v WHERE v.id = video_id AND (v.user_id = auth.uid() OR v.user_id IS NULL))
  );

-- Trigger: create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper RPC for incrementing credits
CREATE OR REPLACE FUNCTION public.increment_credits(user_id UUID)
RETURNS void AS $$
  UPDATE public.profiles
  SET credits_used = credits_used + 1
  WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;
