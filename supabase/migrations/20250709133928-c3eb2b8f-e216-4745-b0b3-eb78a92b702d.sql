-- Permettre l'insertion anonyme de candidats dans la table profiles
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Créer une nouvelle politique pour permettre l'insertion anonyme de candidats
CREATE POLICY "Anyone can insert candidate profiles" 
ON public.profiles 
FOR INSERT 
TO public 
WITH CHECK (
  -- Permettre l'insertion si l'utilisateur n'est pas authentifié (candidat anonyme)
  -- OU si l'utilisateur authentifié insère son propre profil
  auth.uid() IS NULL OR auth.uid() = id
);

-- Permettre l'insertion anonyme dans mission_preferences
DROP POLICY IF EXISTS "Users can manage own mission preferences" ON public.mission_preferences;

CREATE POLICY "Anyone can insert mission preferences" 
ON public.mission_preferences 
FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Users can manage own mission preferences" 
ON public.mission_preferences 
FOR ALL 
TO authenticated 
USING (user_id = auth.uid());

-- Permettre l'insertion anonyme dans pmo_assessments
DROP POLICY IF EXISTS "Users can manage own assessments" ON public.pmo_assessments;

CREATE POLICY "Anyone can insert pmo assessments" 
ON public.pmo_assessments 
FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Users can manage own assessments" 
ON public.pmo_assessments 
FOR ALL 
TO authenticated 
USING (user_id = auth.uid());