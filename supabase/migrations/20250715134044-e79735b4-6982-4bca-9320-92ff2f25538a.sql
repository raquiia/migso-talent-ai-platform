-- Create storage bucket for candidate CVs
INSERT INTO storage.buckets (id, name, public) VALUES ('candidate-cvs', 'candidate-cvs', false);

-- Create policies for CV access - only admins can manage CVs
CREATE POLICY "Admins can view all CV files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'candidate-cvs' AND is_admin(auth.uid()));

CREATE POLICY "Admins can upload CV files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'candidate-cvs' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update CV files" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'candidate-cvs' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete CV files" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'candidate-cvs' AND is_admin(auth.uid()));

-- Allow public users to upload their own CV during application process
CREATE POLICY "Anyone can upload CV during application" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'candidate-cvs' AND auth.uid() IS NULL);