-- Fix security warnings: Set search_path for all functions

-- Fix audit_trigger_function
DROP FUNCTION IF EXISTS public.audit_trigger_function() CASCADE;
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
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
$function$;

-- Fix insert_audit_log
DROP FUNCTION IF EXISTS public.insert_audit_log(text, text, text, text, text);
CREATE OR REPLACE FUNCTION public.insert_audit_log(
    p_action text, 
    p_target_type text, 
    p_target_id text DEFAULT NULL::text, 
    p_details text DEFAULT NULL::text, 
    p_ip_address text DEFAULT NULL::text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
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
$function$;

-- Fix update_updated_at_column
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Fix handle_new_user
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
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
$function$;

-- Recreate triggers that were dropped
DROP TRIGGER IF EXISTS update_business_rules_updated_at ON public.business_rules;
CREATE TRIGGER update_business_rules_updated_at
  BEFORE UPDATE ON public.business_rules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_mission_preferences_updated_at ON public.mission_preferences;
CREATE TRIGGER update_mission_preferences_updated_at
  BEFORE UPDATE ON public.mission_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();