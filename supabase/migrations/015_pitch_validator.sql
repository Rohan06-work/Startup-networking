-- Migration: 015_pitch_validator.sql
-- Create pitch_validations table

CREATE TABLE IF NOT EXISTS pitch_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    idea_name TEXT NOT NULL,
    tagline TEXT,
    description TEXT NOT NULL,
    industry TEXT,
    viability_score INT NOT NULL,
    pmf_score INT NOT NULL,
    feedback JSONB NOT NULL, -- Format: { strengths: string[], weaknesses: string[], suggestions: string[], tech_stack: string[] }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE pitch_validations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (safe migrations)
DROP POLICY IF EXISTS "Users can insert their own pitch validations" ON pitch_validations;
DROP POLICY IF EXISTS "Users can view their own pitch validations" ON pitch_validations;

-- Add policies
CREATE POLICY "Users can insert their own pitch validations" 
ON pitch_validations FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can view their own pitch validations" 
ON pitch_validations FOR SELECT 
TO authenticated 
USING (auth.uid() = profile_id);
