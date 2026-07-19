-- Enable the pgvector extension to work with embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS embedding vector(768);

-- Create a matching function to calculate cosine similarity
CREATE OR REPLACE FUNCTION match_profiles(
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  filter_role text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  username text,
  full_name text,
  avatar_url text,
  bio text,
  role text,
  location text,
  skills text[],
  industry text,
  current_stage text,
  looking_for text[],
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.username,
    p.full_name,
    p.avatar_url,
    p.bio,
    p.role::text,
    p.location,
    p.skills,
    p.industry,
    p.current_stage,
    p.looking_for,
    1 - (p.embedding <=> query_embedding) AS similarity
  FROM profiles p
  WHERE 
    p.embedding IS NOT NULL
    AND 1 - (p.embedding <=> query_embedding) > match_threshold
    AND (filter_role IS NULL OR p.role::text = filter_role)
  ORDER BY p.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
