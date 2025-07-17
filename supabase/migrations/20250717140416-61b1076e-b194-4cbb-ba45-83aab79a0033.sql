-- Add temporary development mode policies to allow unauthenticated access to admin tables

-- Temporary policy for audit logs
CREATE POLICY "TEMP - DEV MODE - Allow unauthenticated audit logs access" 
ON public.audit_logs 
FOR SELECT 
USING (true);

-- Temporary policy for business rules
CREATE POLICY "TEMP - DEV MODE - Allow unauthenticated business rules access" 
ON public.business_rules 
FOR SELECT 
USING (true);

-- Temporary policy for user permissions
CREATE POLICY "TEMP - DEV MODE - Allow unauthenticated user permissions access" 
ON public.user_permissions 
FOR SELECT 
USING (true);

-- Temporary policy for user roles
CREATE POLICY "TEMP - DEV MODE - Allow unauthenticated user roles access" 
ON public.user_roles 
FOR SELECT 
USING (true);