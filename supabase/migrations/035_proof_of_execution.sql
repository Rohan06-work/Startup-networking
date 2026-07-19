-- Migration: 035_proof_of_execution.sql
-- Create telemetry_integrations table and enhance founder_scores table with PoE telemetry data.

-- 1. Create telemetry_integrations table
CREATE TABLE IF NOT EXISTS public.telemetry_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
    github_repo TEXT,
    linear_project_id TEXT,
    stripe_account_id TEXT,
    figma_file_id TEXT,
    posthog_project_id TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on telemetry_integrations
ALTER TABLE public.telemetry_integrations ENABLE ROW LEVEL SECURITY;

-- Create policies for telemetry_integrations
DROP POLICY IF EXISTS "Users can view their own telemetry integrations" ON public.telemetry_integrations;
CREATE POLICY "Users can view their own telemetry integrations" ON public.telemetry_integrations
    FOR SELECT TO authenticated USING (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Users can insert their own telemetry integrations" ON public.telemetry_integrations;
CREATE POLICY "Users can insert their own telemetry integrations" ON public.telemetry_integrations
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = profile_id);

DROP POLICY IF EXISTS "Users can update their own telemetry integrations" ON public.telemetry_integrations;
CREATE POLICY "Users can update their own telemetry integrations" ON public.telemetry_integrations
    FOR UPDATE TO authenticated USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- 2. Add PoE metrics columns to public.founder_scores table
ALTER TABLE public.founder_scores ADD COLUMN IF NOT EXISTS github_commits_count INT DEFAULT 0 NOT NULL;
ALTER TABLE public.founder_scores ADD COLUMN IF NOT EXISTS linear_tickets_completed INT DEFAULT 0 NOT NULL;
ALTER TABLE public.founder_scores ADD COLUMN IF NOT EXISTS stripe_revenue_usd NUMERIC DEFAULT 0.0 NOT NULL;
ALTER TABLE public.founder_scores ADD COLUMN IF NOT EXISTS revenue_growth_rate NUMERIC DEFAULT 0.0 NOT NULL;
