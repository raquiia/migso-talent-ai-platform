
-- Créer les types enum nécessaires
CREATE TYPE project_methodology_type AS ENUM ('agile', 'waterfall', 'hybrid');
CREATE TYPE communication_frequency_type AS ENUM ('daily', 'weekly', 'bi_weekly', 'monthly');
CREATE TYPE user_role AS ENUM ('admin', 'user');

-- Table principale des profils candidats
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Identité
  first_name text,
  last_name text,
  full_name text,
  email text,
  phone text,
  
  -- Professionnel
  current_company text,
  last_position text,
  years_of_experience integer,
  education_level text DEFAULT 'Bac+5 - Master 2/Ingénieur',
  education_field text,
  linkedin_profile text,
  
  -- Géographique
  current_location text DEFAULT 'Paris, France',
  country text DEFAULT 'FR',
  city text,
  postal_code text,
  street text,
  address_complement text,
  
  -- Académique
  diploma_title text,
  diploma_school text,
  diploma_year text,
  
  -- Compétences
  methodologies text[],
  tools text[],
  custom_tools text[],
  sectors_of_interest text[],
  
  -- Expérience
  recent_missions text,
  career_changes text,
  career_objective text,
  motivation_migso text,
  ongoing_applications text,
  key_criteria text,
  
  -- Langues
  english_level text,
  english_certification text,
  english_details text,
  
  -- CV
  cv_file_path text,
  cv_filename text,
  
  -- Évaluation IA
  strengths jsonb,
  challenges jsonb,
  
  -- RGPD
  gdpr_accepted boolean DEFAULT false,
  gdpr_accepted_date timestamptz,
  data_processing_consent boolean DEFAULT false,
  data_retention_consent boolean DEFAULT false,
  sembly_consent boolean DEFAULT false,
  sembly_consent_date timestamptz,
  
  -- Statut
  application_status text,
  deleted boolean DEFAULT false,
  deleted_at timestamptz,
  
  -- Métadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des préférences de mission
CREATE TABLE public.mission_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Préférences mission
  availability date NOT NULL,
  salary integer NOT NULL,
  mobility_radius integer NOT NULL,
  locations text[] NOT NULL,
  work_mode text NOT NULL,
  mission_type text,
  mission_duration text,
  preferred_team_size text,
  team_preference text,
  transport_preferences text[],
  career_evolution text[],
  additional_info text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des évaluations PMO
CREATE TABLE public.pmo_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Compétences auto-évaluées (0-100)
  skills_budget_management integer DEFAULT 0,
  skills_stakeholder_management integer DEFAULT 0,
  skills_risk_management integer DEFAULT 0,
  skills_planning integer DEFAULT 0,
  skills_governance integer DEFAULT 0,
  
  -- Expérience
  team_size_managed integer,
  largest_project_budget numeric,
  project_methodology project_methodology_type,
  remote_team_experience boolean DEFAULT false,
  international_experience boolean DEFAULT false,
  industries_experience text[] DEFAULT '{}',
  project_tools text[] DEFAULT '{}',
  
  -- Certifications
  certification_pmp boolean DEFAULT false,
  certification_prince2 boolean DEFAULT false,
  certification_other text,
  
  -- Réponses qualitatives
  pmo_skills_essay text,
  risk_management_approach text,
  project_scheduling_approach text,
  stakeholder_communication_frequency communication_frequency_type,
  case_studies_answers jsonb,
  
  -- Scoring et classification
  project_complexity text,
  project_size text,
  seniority_level text,
  automated_score numeric,
  
  -- Analyse IA
  cv_analysis jsonb,
  cv_pmo_score integer,
  ai_analysis_summary text,
  ai_pmo_score integer,
  ai_recommendation text,
  admin_notes text,
  
  created_at timestamptz DEFAULT now()
);

-- Table des rôles utilisateurs
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);

-- Table des permissions granulaires
CREATE TABLE public.user_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL,
  permissions jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  last_modified timestamptz DEFAULT now(),
  modified_by text NOT NULL
);

-- Table des logs d'audit
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text NOT NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text,
  details text,
  ip_address text,
  timestamp timestamptz DEFAULT now()
);

-- Activer RLS sur toutes les tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pmo_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Fonction pour vérifier si l'utilisateur est admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = is_admin.user_id 
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Politiques RLS pour profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR ALL USING (public.is_admin(auth.uid()));

-- Politiques RLS pour mission_preferences
CREATE POLICY "Users can manage own mission preferences" ON public.mission_preferences
  FOR ALL USING (user_id IN (SELECT id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can view all mission preferences" ON public.mission_preferences
  FOR ALL USING (public.is_admin(auth.uid()));

-- Politiques RLS pour pmo_assessments
CREATE POLICY "Users can manage own assessments" ON public.pmo_assessments
  FOR ALL USING (user_id IN (SELECT id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can view all assessments" ON public.pmo_assessments
  FOR ALL USING (public.is_admin(auth.uid()));

-- Politiques RLS pour user_roles
CREATE POLICY "Users can view own role" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.is_admin(auth.uid()));

-- Politiques RLS pour user_permissions
CREATE POLICY "Admins can manage permissions" ON public.user_permissions
  FOR ALL USING (public.is_admin(auth.uid()));

-- Politiques RLS pour audit_logs
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Fonction pour trigger de mise à jour automatique
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers pour mise à jour automatique des timestamps
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_mission_preferences_updated_at
  BEFORE UPDATE ON public.mission_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Fonction pour créer automatiquement un profil lors de l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour créer automatiquement un profil lors de l'inscription
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Créer un utilisateur admin par défaut (optionnel)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email = 'admin@migso.com'
ON CONFLICT DO NOTHING;
