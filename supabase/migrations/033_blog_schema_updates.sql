-- Add new columns to the blogs table
ALTER TABLE public.blogs 
  ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Update RLS policies to allow authenticated users to manage their own posts
DROP POLICY IF EXISTS "Blogs public read" ON public.blogs;
CREATE POLICY "Blogs public read" ON public.blogs 
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Blogs admin insert" ON public.blogs;
DROP POLICY IF EXISTS "Blogs user insert" ON public.blogs;
CREATE POLICY "Blogs user insert" ON public.blogs 
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Blogs admin update" ON public.blogs;
DROP POLICY IF EXISTS "Blogs user update" ON public.blogs;
CREATE POLICY "Blogs user update" ON public.blogs 
  FOR UPDATE TO authenticated USING (auth.uid() = author_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Blogs admin delete" ON public.blogs;
DROP POLICY IF EXISTS "Blogs user delete" ON public.blogs;
CREATE POLICY "Blogs user delete" ON public.blogs 
  FOR DELETE TO authenticated USING (auth.uid() = author_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Create database function for atomic view count increments
CREATE OR REPLACE FUNCTION public.increment_blog_views(blog_id UUID)
RETURNS INTEGER AS $$
DECLARE
  new_views INTEGER;
BEGIN
  UPDATE public.blogs
  SET view_count = view_count + 1
  WHERE id = blog_id
  RETURNING view_count INTO new_views;
  RETURN new_views;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
