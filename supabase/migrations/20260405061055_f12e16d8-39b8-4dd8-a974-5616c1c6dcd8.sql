
-- Create gift_sessions table
CREATE TABLE public.gift_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  occasion TEXT,
  relationship TEXT,
  budget INTEGER,
  text_input TEXT,
  answers TEXT[],
  results JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gift_sessions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create sessions
CREATE POLICY "Anyone can create sessions"
ON public.gift_sessions
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read sessions (for sharing)
CREATE POLICY "Anyone can read sessions"
ON public.gift_sessions
FOR SELECT
USING (true);
