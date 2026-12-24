-- Visit records for the weekly Telegram summary. No IP addresses are stored.
CREATE TABLE IF NOT EXISTS public.visit_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  event TEXT NOT NULL,
  visitor TEXT,
  country TEXT,
  city TEXT,
  device TEXT,
  referrer TEXT,
  campaign TEXT
);
CREATE INDEX IF NOT EXISTS visit_events_created_at_idx ON public.visit_events (created_at);

-- One row per week already summarised, so each summary is sent only once.
CREATE TABLE IF NOT EXISTS public.weekly_summaries (
  week_start DATE PRIMARY KEY,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No policies: only the Edge Function's service role can read or write these tables.
ALTER TABLE public.visit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_summaries ENABLE ROW LEVEL SECURITY;

-- Start with the week of 21 December 2026.
INSERT INTO public.weekly_summaries (week_start) VALUES ('2026-12-14') ON CONFLICT DO NOTHING;
