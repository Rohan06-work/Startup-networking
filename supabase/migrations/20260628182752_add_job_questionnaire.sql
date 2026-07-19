-- Add questionnaire column to jobs
ALTER TABLE public.jobs ADD COLUMN questionnaire JSONB DEFAULT NULL;

-- Add answers column to applications
ALTER TABLE public.applications ADD COLUMN answers JSONB DEFAULT NULL;
