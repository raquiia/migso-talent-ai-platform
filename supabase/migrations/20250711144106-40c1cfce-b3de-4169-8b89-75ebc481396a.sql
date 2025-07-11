-- Create audit trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_function()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for key tables
CREATE TRIGGER audit_profiles_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_mission_preferences_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.mission_preferences
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_pmo_assessments_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.pmo_assessments
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_user_roles_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

CREATE TRIGGER audit_user_permissions_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.user_permissions
    FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_function();

-- Function to manually insert audit logs from application
CREATE OR REPLACE FUNCTION public.insert_audit_log(
    p_action TEXT,
    p_target_type TEXT,
    p_target_id TEXT DEFAULT NULL,
    p_details TEXT DEFAULT NULL,
    p_ip_address TEXT DEFAULT NULL
)
RETURNS UUID AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;