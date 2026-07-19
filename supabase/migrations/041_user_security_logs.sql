-- Migration 041: User Security Logs

CREATE TABLE IF NOT EXISTS public.user_security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_security_logs ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY "Users can view their own security logs" 
ON public.user_security_logs
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Insert policy
CREATE POLICY "Users/system can insert security logs" 
ON public.user_security_logs
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Add index on user_id and created_at
CREATE INDEX IF NOT EXISTS user_security_logs_user_id_idx ON public.user_security_logs(user_id, created_at DESC);
