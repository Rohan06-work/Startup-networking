-- Migration: 016_pitch_delete_policy.sql
-- Add DELETE policy for pitch_validations table

CREATE POLICY "Users can delete their own pitch validations" 
ON pitch_validations FOR DELETE 
TO authenticated 
USING (auth.uid() = profile_id);
