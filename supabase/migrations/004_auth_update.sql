-- 004_auth_update.sql
-- Updates the handle_new_user function to be more robust for OAuth signups (Google/GitHub)
-- Prevents unique constraint violations on the 'username' column if multiple users have the same email local part.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  counter INTEGER := 1;
BEGIN
  -- Extract base username from metadata or email
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'user_name',
    NEW.raw_user_meta_data->>'preferred_username',
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1)
  );

  -- Sanitize to prevent spaces or invalid characters
  base_username := regexp_replace(lower(base_username), '[^a-z0-9_]', '', 'g');
  
  -- If empty after sanitize, give a random one
  IF base_username = '' OR base_username IS NULL THEN
    base_username := 'user_' || substr(md5(random()::text), 1, 8);
  END IF;

  final_username := base_username;

  -- Ensure uniqueness
  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = final_username) LOOP
    final_username := base_username || counter::text;
    counter := counter + 1;
  END LOOP;

  INSERT INTO profiles (id, username, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      ''
    ),
    COALESCE(
      NEW.raw_user_meta_data->>'avatar_url',
      NEW.raw_user_meta_data->>'picture',
      ''
    ),
    COALESCE(NEW.raw_user_meta_data->>'role', 'founder')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
