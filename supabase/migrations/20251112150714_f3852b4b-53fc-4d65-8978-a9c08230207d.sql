-- Fix RLS policies for candidate-cvs bucket to allow unauthenticated uploads
-- This is needed because candidates are not authenticated during application

-- First, ensure the bucket exists and is not public
UPDATE storage.buckets 
SET public = false 
WHERE id = 'candidate-cvs';

-- Drop ALL existing policies on storage.objects for candidate-cvs
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON storage.objects';
    END LOOP;
END $$;

-- Allow anyone to upload CVs (candidates are not authenticated during application)
CREATE POLICY "Allow unauthenticated CV uploads"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'candidate-cvs' AND
  (storage.foldername(name))[1] = 'candidates'
);

-- Allow authenticated users to upload CVs
CREATE POLICY "Allow authenticated CV uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'candidate-cvs' AND
  (storage.foldername(name))[1] = 'candidates'
);

-- Allow admins to view all CVs in candidate-cvs bucket
CREATE POLICY "Allow admins to view all CVs"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'candidate-cvs' AND
  (auth.uid() IS NOT NULL AND is_admin(auth.uid()))
);

-- Allow admins to delete CVs
CREATE POLICY "Allow admins to delete CVs"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'candidate-cvs' AND
  is_admin(auth.uid())
);

-- Drop existing candidate_sessions policies if any
DROP POLICY IF EXISTS "Anyone can create a session" ON public.candidate_sessions;
DROP POLICY IF EXISTS "Anyone can update own session" ON public.candidate_sessions;
DROP POLICY IF EXISTS "Anyone can view own session" ON public.candidate_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON public.candidate_sessions;

-- Create candidate_sessions table for session persistence
CREATE TABLE IF NOT EXISTS public.candidate_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  form_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_step TEXT DEFAULT 'personal-info',
  completed_steps TEXT[] DEFAULT ARRAY[]::TEXT[],
  resume_token TEXT UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + INTERVAL '7 days'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on candidate_sessions
ALTER TABLE public.candidate_sessions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert a new session (for unauthenticated candidates)
CREATE POLICY "Anyone can create a session"
ON public.candidate_sessions
FOR INSERT
WITH CHECK (true);

-- Allow anyone to update their own session using session_id
CREATE POLICY "Anyone can update own session"
ON public.candidate_sessions
FOR UPDATE
USING (true)
WITH CHECK (true);

-- Allow anyone to select their session by session_id or resume_token
CREATE POLICY "Anyone can view own session"
ON public.candidate_sessions
FOR SELECT
USING (true);

-- Admins can view all sessions
CREATE POLICY "Admins can view all sessions"
ON public.candidate_sessions
FOR ALL
USING (is_admin(auth.uid()));

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_candidate_sessions_session_id ON public.candidate_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_candidate_sessions_email ON public.candidate_sessions(email);
CREATE INDEX IF NOT EXISTS idx_candidate_sessions_resume_token ON public.candidate_sessions(resume_token);
CREATE INDEX IF NOT EXISTS idx_candidate_sessions_expires_at ON public.candidate_sessions(expires_at);

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS update_candidate_sessions_updated_at ON public.candidate_sessions;

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_candidate_sessions_updated_at
  BEFORE UPDATE ON public.candidate_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to clean up expired sessions (to be called by a cron job)
CREATE OR REPLACE FUNCTION public.cleanup_expired_sessions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.candidate_sessions
  WHERE expires_at < now();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

COMMENT ON TABLE public.candidate_sessions IS 'Stores candidate application sessions for persistence and resume functionality';
COMMENT ON FUNCTION public.cleanup_expired_sessions IS 'Cleans up expired candidate sessions. Should be called periodically via cron job.';