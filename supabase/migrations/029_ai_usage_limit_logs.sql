-- Create AI usage logs table
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    tool_name TEXT NOT NULL, -- 'matchmaker', 'pitch_validator'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own AI usage logs"
    ON public.ai_usage_logs FOR SELECT
    USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert AI usage logs"
    ON public.ai_usage_logs FOR INSERT
    WITH CHECK (auth.uid() = profile_id);
