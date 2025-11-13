-- ============================================
-- STORAGE POLICIES: Security policies for candidate-cvs bucket
-- ============================================

-- Policy: Users can upload their own CV
CREATE POLICY "Users can upload own CV" 
ON storage.objects
FOR INSERT 
WITH CHECK (
  bucket_id = 'candidate-cvs' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can read their own CV
CREATE POLICY "Users can read own CV" 
ON storage.objects
FOR SELECT 
USING (
  bucket_id = 'candidate-cvs' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Admins can view all CVs
CREATE POLICY "Admins can view all CVs" 
ON storage.objects
FOR SELECT 
USING (
  bucket_id = 'candidate-cvs' AND
  public.is_admin(auth.uid())
);