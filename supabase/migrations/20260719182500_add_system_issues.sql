-- Create enums
CREATE TYPE public.system_issue_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.system_issue_status AS ENUM ('open', 'investigating', 'resolved');

-- Create table
CREATE TABLE IF NOT EXISTS public.system_issues (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL,
  severity public.system_issue_severity NOT NULL DEFAULT 'low',
  status public.system_issue_status NOT NULL DEFAULT 'open',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.system_issues ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own issues"
  ON public.system_issues
  FOR SELECT
  USING (auth.uid() = reporter_id);

CREATE POLICY "Users can insert issues"
  ON public.system_issues
  FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- Note: Admin actions in the dashboard will use the service_role key to bypass RLS.
