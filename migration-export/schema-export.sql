-- ============================================
-- MIGRATION EXPORT - SUPABASE TO LOVABLE CLOUD
-- Generated: 2025-11-13
-- ============================================
-- This file contains the complete database schema
-- for migration to Lovable Cloud
-- ============================================

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TYPE public.communication_frequency_type AS ENUM ('daily', 'weekly', 'monthly', 'quarterly');
CREATE TYPE public.project_methodology_type AS ENUM ('agile', 'waterfall', 'hybrid', 'other');

-- ============================================
-- TABLES
-- ============================================

-- Table: profiles
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY,
    email TEXT,
    first_name TEXT,
    last_name TEXT,
    full_name TEXT,
    phone TEXT,
    current_company TEXT,
    last_position TEXT,
    education_level TEXT DEFAULT 'Bac+5 - Master 2/Ingénieur',
    education_field TEXT,
    linkedin_profile TEXT,
    current_location TEXT DEFAULT 'Paris, France',
    country TEXT DEFAULT 'FR',
    city TEXT,
    postal_code TEXT,
    street TEXT,
    address_complement TEXT,
    diploma_title TEXT,
    diploma_school TEXT,
    diploma_year TEXT,
    methodologies TEXT[],
    tools TEXT[],
    custom_tools TEXT[],
    sectors_of_interest TEXT[],
    recent_missions TEXT,
    career_changes TEXT,
    career_objective TEXT,
    motivation_migso TEXT,
    ongoing_applications TEXT,
    key_criteria TEXT,
    english_level TEXT,
    english_certification TEXT,
    english_details TEXT,
    cv_file_path TEXT,
    cv_filename TEXT,
    application_status TEXT,
    years_of_experience INTEGER,
    gdpr_accepted BOOLEAN DEFAULT false,
    gdpr_accepted_date TIMESTAMP WITH TIME ZONE,
    data_processing_consent BOOLEAN DEFAULT false,
    data_retention_consent BOOLEAN DEFAULT false,
    sembly_consent BOOLEAN DEFAULT false,
    sembly_consent_date TIMESTAMP WITH TIME ZONE,
    strengths JSONB,
    challenges JSONB,
    deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: user_roles
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    role public.app_role DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: pmo_assessments
CREATE TABLE public.pmo_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    skills_budget_management INTEGER DEFAULT 0,
    skills_stakeholder_management INTEGER DEFAULT 0,
    skills_risk_management INTEGER DEFAULT 0,
    skills_planning INTEGER DEFAULT 0,
    skills_governance INTEGER DEFAULT 0,
    team_size_managed INTEGER,
    largest_project_budget NUMERIC,
    project_methodology public.project_methodology_type,
    remote_team_experience BOOLEAN DEFAULT false,
    international_experience BOOLEAN DEFAULT false,
    certification_pmp BOOLEAN DEFAULT false,
    certification_prince2 BOOLEAN DEFAULT false,
    certification_other TEXT,
    stakeholder_communication_frequency public.communication_frequency_type,
    case_studies_answers JSONB,
    automated_score NUMERIC,
    cv_analysis JSONB,
    cv_pmo_score INTEGER,
    ai_pmo_score INTEGER,
    industries_experience TEXT[] DEFAULT '{}',
    project_tools TEXT[] DEFAULT '{}',
    pmo_skills_essay TEXT,
    risk_management_approach TEXT,
    project_scheduling_approach TEXT,
    project_complexity TEXT,
    project_size TEXT,
    seniority_level TEXT,
    ai_analysis_summary TEXT,
    ai_recommendation TEXT,
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: mission_preferences
CREATE TABLE public.mission_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    availability DATE NOT NULL,
    salary INTEGER NOT NULL,
    mobility_radius INTEGER NOT NULL,
    locations TEXT[] NOT NULL,
    work_mode TEXT NOT NULL,
    mission_type TEXT,
    mission_duration TEXT,
    preferred_team_size TEXT,
    team_preference TEXT,
    transport_preferences TEXT[],
    career_evolution TEXT[],
    additional_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: business_rules
CREATE TABLE public.business_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    country_code TEXT NOT NULL,
    country_name TEXT NOT NULL,
    city_name TEXT NOT NULL,
    min_salary_annual INTEGER NOT NULL,
    max_salary_annual INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'EUR',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Table: candidate_sessions
CREATE TABLE public.candidate_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL,
    email TEXT NOT NULL,
    form_data JSONB NOT NULL DEFAULT '{}',
    current_step TEXT DEFAULT 'personal-info',
    completed_steps TEXT[] DEFAULT ARRAY[]::text[],
    resume_token TEXT,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: audit_logs
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    user_email TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT,
    details TEXT,
    ip_address TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: user_permissions
CREATE TABLE public.user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL,
    permissions JSONB NOT NULL,
    modified_by TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: is_admin
-- Security definer function to check admin status (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = is_admin.user_id 
    AND role = 'admin'
  );
END;
$$;

-- Function: handle_new_user
-- Automatically creates profile and assigns default role on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;

-- Function: update_updated_at_column
-- Automatically updates the updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Function: insert_audit_log
-- Manual audit log insertion function
CREATE OR REPLACE FUNCTION public.insert_audit_log(
    p_action TEXT,
    p_target_type TEXT,
    p_target_id TEXT DEFAULT NULL,
    p_details TEXT DEFAULT NULL,
    p_ip_address TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    log_id UUID;
BEGIN
    INSERT INTO public.audit_logs (
        user_id,
        user_email,
        action,
        target_type,
        target_id,
        details,
        ip_address,
        timestamp
    ) VALUES (
        auth.uid(),
        COALESCE(auth.jwt() ->> 'email', 'anonymous'),
        p_action,
        p_target_type,
        p_target_id,
        p_details,
        p_ip_address,
        NOW()
    ) RETURNING id INTO log_id;
    
    RETURN log_id;
END;
$$;

-- Function: audit_trigger_function
-- Automatically creates audit logs for table changes
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    audit_data JSONB;
BEGIN
    -- Build audit data based on operation
    CASE TG_OP
        WHEN 'INSERT' THEN
            audit_data = row_to_json(NEW)::JSONB;
        WHEN 'UPDATE' THEN
            audit_data = jsonb_build_object(
                'old', row_to_json(OLD)::JSONB,
                'new', row_to_json(NEW)::JSONB
            );
        WHEN 'DELETE' THEN
            audit_data = row_to_json(OLD)::JSONB;
    END CASE;

    -- Insert audit log
    INSERT INTO public.audit_logs (
        user_id,
        user_email,
        action,
        target_type,
        target_id,
        details,
        timestamp
    ) VALUES (
        auth.uid(),
        COALESCE(auth.jwt() ->> 'email', 'system'),
        TG_OP,
        TG_TABLE_NAME,
        CASE 
            WHEN TG_OP = 'DELETE' THEN (OLD.id)::TEXT
            ELSE (NEW.id)::TEXT
        END,
        audit_data::TEXT,
        NOW()
    );

    -- Return appropriate record
    CASE TG_OP
        WHEN 'DELETE' THEN RETURN OLD;
        ELSE RETURN NEW;
    END CASE;
END;
$$;

-- Function: cleanup_expired_sessions
-- Removes expired candidate sessions
CREATE OR REPLACE FUNCTION public.cleanup_expired_sessions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.candidate_sessions
  WHERE expires_at < NOW();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: handle_new_user on auth.users
-- Note: This trigger must be created on auth.users table after migration
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: update_updated_at on profiles
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: update_updated_at on mission_preferences
CREATE TRIGGER update_mission_preferences_updated_at
    BEFORE UPDATE ON public.mission_preferences
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: update_updated_at on business_rules
CREATE TRIGGER update_business_rules_updated_at
    BEFORE UPDATE ON public.business_rules
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger: update_updated_at on candidate_sessions
CREATE TRIGGER update_candidate_sessions_updated_at
    BEFORE UPDATE ON public.candidate_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pmo_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can insert candidate profiles" ON public.profiles
    FOR INSERT WITH CHECK ((auth.uid() IS NULL) OR (auth.uid() = id));

CREATE POLICY "Admins can manage all profiles" ON public.profiles
    FOR ALL USING (public.is_admin(auth.uid()))
    WITH CHECK (public.is_admin(auth.uid()));

-- User Roles RLS Policies
CREATE POLICY "Users can view own role" ON public.user_roles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
    FOR ALL USING (public.is_admin(auth.uid()));

-- PMO Assessments RLS Policies
CREATE POLICY "Users can manage own assessments" ON public.pmo_assessments
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Anyone can insert pmo assessments" ON public.pmo_assessments
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all assessments" ON public.pmo_assessments
    FOR ALL USING (public.is_admin(auth.uid()));

-- Mission Preferences RLS Policies
CREATE POLICY "Users can manage own mission preferences" ON public.mission_preferences
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Anyone can insert mission preferences" ON public.mission_preferences
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all mission preferences" ON public.mission_preferences
    FOR ALL USING (public.is_admin(auth.uid()));

-- Business Rules RLS Policies
CREATE POLICY "Business rules are viewable by everyone" ON public.business_rules
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage business rules" ON public.business_rules
    FOR ALL USING (public.is_admin(auth.uid()));

-- Candidate Sessions RLS Policies
CREATE POLICY "Anyone can view own session" ON public.candidate_sessions
    FOR SELECT USING (true);

CREATE POLICY "Anyone can create a session" ON public.candidate_sessions
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update own session" ON public.candidate_sessions
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Admins can view all sessions" ON public.candidate_sessions
    FOR ALL USING (public.is_admin(auth.uid()));

-- Audit Logs RLS Policies
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
    FOR SELECT USING (public.is_admin(auth.uid()));

-- User Permissions RLS Policies
CREATE POLICY "Admins can manage permissions" ON public.user_permissions
    FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================
-- INDEXES (for performance)
-- ============================================

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_deleted ON public.profiles(deleted);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_pmo_assessments_user_id ON public.pmo_assessments(user_id);
CREATE INDEX idx_mission_preferences_user_id ON public.mission_preferences(user_id);
CREATE INDEX idx_candidate_sessions_session_id ON public.candidate_sessions(session_id);
CREATE INDEX idx_candidate_sessions_email ON public.candidate_sessions(email);
CREATE INDEX idx_candidate_sessions_expires_at ON public.candidate_sessions(expires_at);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_timestamp ON public.audit_logs(timestamp);

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Bucket: candidate-cvs (private)
-- Must be created in Lovable Cloud Storage UI with these policies:

-- Policy: Users can upload their own CV
-- CREATE POLICY "Users can upload own CV" ON storage.objects
--   FOR INSERT WITH CHECK (
--     bucket_id = 'candidate-cvs' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- Policy: Users can read their own CV
-- CREATE POLICY "Users can read own CV" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'candidate-cvs' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- Policy: Admins can view all CVs
-- CREATE POLICY "Admins can view all CVs" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'candidate-cvs' AND
--     public.is_admin(auth.uid())
--   );

-- ============================================
-- NOTES FOR MIGRATION
-- ============================================

-- 1. Execute this SQL in Lovable Cloud database
-- 2. Create auth trigger on auth.users table (see commented trigger above)
-- 3. Create storage bucket 'candidate-cvs' with policies (see commented policies above)
-- 4. Migrate edge functions (see migration-export/edge-functions-list.md)
-- 5. Update frontend Supabase client configuration
-- 6. Test all functionality thoroughly
-- 7. Update secrets in Lovable Cloud (OPENAI_API_KEY, etc.)

-- ============================================
-- END OF SCHEMA EXPORT
-- ============================================
