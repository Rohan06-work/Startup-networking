-- Consume rate-limit capacity atomically so concurrent requests cannot all
-- observe the same counter and pass before the write is committed.
CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_key TEXT,
  p_limit INTEGER,
  p_window_seconds INTEGER
)
RETURNS TABLE (
  allowed BOOLEAN,
  request_count INTEGER,
  retry_after INTEGER
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := clock_timestamp();
  v_window_started_at TIMESTAMPTZ;
  v_expires_at TIMESTAMPTZ;
  v_request_count INTEGER;
  v_allowed BOOLEAN := true;
BEGIN
  IF length(trim(p_key)) = 0 OR p_limit < 1 OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'Invalid rate-limit parameters';
  END IF;

  v_window_started_at := to_timestamp(
    floor(extract(epoch FROM v_now) / p_window_seconds) * p_window_seconds
  );
  v_expires_at := v_window_started_at + make_interval(secs => p_window_seconds);

  INSERT INTO public.rate_limits (
    key,
    window_started_at,
    request_count,
    expires_at
  )
  VALUES (p_key, v_window_started_at, 1, v_expires_at)
  ON CONFLICT (key, window_started_at)
  DO UPDATE
    SET request_count = public.rate_limits.request_count + 1,
        expires_at = EXCLUDED.expires_at
    WHERE public.rate_limits.request_count < p_limit
  RETURNING public.rate_limits.request_count INTO v_request_count;

  IF v_request_count IS NULL THEN
    v_allowed := false;
    SELECT rl.request_count
      INTO v_request_count
      FROM public.rate_limits AS rl
     WHERE rl.key = p_key
       AND rl.window_started_at = v_window_started_at;
  END IF;

  RETURN QUERY
  SELECT
    v_allowed,
    v_request_count,
    greatest(1, ceil(extract(epoch FROM (v_expires_at - v_now)))::INTEGER);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER)
  TO service_role;
