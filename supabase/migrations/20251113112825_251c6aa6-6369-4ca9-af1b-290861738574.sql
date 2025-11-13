-- =====================================================
-- CRITICAL SECURITY FIX: Remove TEMP/DEV MODE Policies
-- =====================================================
-- These policies allow unauthenticated public access to sensitive PII
-- and must be removed immediately to comply with GDPR and prevent data breaches

-- 1. PROFILES TABLE - Remove policies exposing all candidate PII
DROP POLICY IF EXISTS "TEMP - Admin unauthenticated access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "TEMP - Admin unauthenticated update access" ON public.profiles;

-- 2. PMO ASSESSMENTS - Remove policy exposing candidate skills and evaluations
DROP POLICY IF EXISTS "TEMP - Admin unauthenticated access to pmo assessments" ON public.pmo_assessments;

-- 3. MISSION PREFERENCES - Remove policy exposing salary expectations and locations
DROP POLICY IF EXISTS "TEMP - Admin unauthenticated access to mission preferences" ON public.mission_preferences;

-- 4. AUDIT LOGS - Remove policy exposing admin activity logs
DROP POLICY IF EXISTS "TEMP - DEV MODE - Allow unauthenticated audit logs access" ON public.audit_logs;

-- 5. BUSINESS RULES - Remove duplicate overly permissive policy
DROP POLICY IF EXISTS "TEMP - DEV MODE - Allow unauthenticated business rules access" ON public.business_rules;

-- 6. USER ROLES - Remove policy exposing user role assignments
DROP POLICY IF EXISTS "TEMP - DEV MODE - Allow unauthenticated user roles access" ON public.user_roles;

-- 7. USER PERMISSIONS - Remove policy exposing permission assignments
DROP POLICY IF EXISTS "TEMP - DEV MODE - Allow unauthenticated user permissions access" ON public.user_permissions;

-- =====================================================
-- VERIFICATION: Remaining policies are secure
-- =====================================================
-- After this migration, access control will be:
-- 
-- PROFILES:
--   ✓ Users can view own profile (auth.uid() = id)
--   ✓ Users can update own profile (auth.uid() = id)
--   ✓ Admins can manage all profiles (is_admin check)
--   ✓ Anyone can insert during registration (with user_id validation)
--
-- PMO_ASSESSMENTS:
--   ✓ Users can manage own assessments (user_id = auth.uid())
--   ✓ Admins can view all assessments (is_admin check)
--   ✓ Anyone can insert during application (with user_id validation)
--
-- MISSION_PREFERENCES:
--   ✓ Users can manage own preferences (user_id = auth.uid())
--   ✓ Admins can view all preferences (is_admin check)
--   ✓ Anyone can insert during application (with user_id validation)
--
-- AUDIT_LOGS:
--   ✓ Admins can view audit logs only (is_admin check)
--   ✓ No public access
--
-- BUSINESS_RULES:
--   ✓ Everyone can view active rules (for eligibility checks)
--   ✓ Only admins can modify (is_admin check)
--
-- USER_ROLES:
--   ✓ Users can view own role (auth.uid() = user_id)
--   ✓ Admins can manage all roles (is_admin check)
--
-- USER_PERMISSIONS:
--   ✓ Only admins can manage permissions (is_admin check)
-- =====================================================