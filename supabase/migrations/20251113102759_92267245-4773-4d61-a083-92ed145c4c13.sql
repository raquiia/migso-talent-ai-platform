-- Update louis.lepotvin@migso-pcubed.com to admin role
UPDATE public.user_roles 
SET role = 'admin'
WHERE user_id = 'e3b8ada1-635d-4849-8afc-9e442a623a39';