-- Confirm email and set password for admin user louis.lepotvin@migso-pcubed.com
-- User ID: e3b8ada1-635d-4849-8afc-9e442a623a39

-- Enable pgcrypto extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Update the user to confirm email and set password
UPDATE auth.users
SET 
  email_confirmed_at = CASE 
    WHEN email_confirmed_at IS NULL THEN now() 
    ELSE email_confirmed_at 
  END,
  encrypted_password = crypt('12345678', gen_salt('bf')),
  updated_at = now()
WHERE id = 'e3b8ada1-635d-4849-8afc-9e442a623a39';