-- 1. Таблица для коротких игровых видео (Клипов)
CREATE TABLE IF NOT EXISTS public.clips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  game_tag TEXT,
  video_url TEXT NOT NULL,
  likes_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Таблица для собственных прямых эфиров (Стримов)
CREATE TABLE IF NOT EXISTS public.streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  game_tag TEXT,
  room_name TEXT NOT NULL UNIQUE,
  is_live BOOLEAN NOT NULL DEFAULT true,
  viewers_count INT NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);

-- 3. Таблица для игровых новостей и анонсов DLC
CREATE TABLE IF NOT EXISTS public.gaming_news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Релиз', -- 'Релиз', 'DLC', 'Патч', 'Киберспорт'
  game_title TEXT NOT NULL,
  cover_url TEXT,
  source_url TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Включаем защиту строк (RLS)
ALTER TABLE public.clips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_news ENABLE ROW LEVEL SECURITY;

-- Политики доступа для Клипов
CREATE POLICY "Все авторизованные могут смотреть клипы"
  ON public.clips FOR SELECT TO authenticated USING (true);
CREATE POLICY "Пользователи могут загружать свои клипы"
  ON public.clips FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Пользователи могут удалять свои клипы"
  ON public.clips FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Политики доступа для Стримов
CREATE POLICY "Все авторизованные видят стримы"
  ON public.streams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Пользователи могут запускать свой стрим"
  ON public.streams FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Пользователи могут обновлять свой стрим"
  ON public.streams FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Политики доступа для Новостей
CREATE POLICY "Все авторизованные читают новости"
  ON public.gaming_news FOR SELECT TO authenticated USING (true);

-- Создаём бакет в Storage для хранения видеоклипов
INSERT INTO storage.buckets (id, name, public)
VALUES ('clips', 'clips', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Публичный просмотр клипов"
  ON storage.objects FOR SELECT USING (bucket_id = 'clips');
CREATE POLICY "Загрузка клипов авторизованными"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'clips');
