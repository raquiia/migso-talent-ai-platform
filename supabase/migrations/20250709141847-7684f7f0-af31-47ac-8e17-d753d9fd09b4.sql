-- ⚠️ POLITIQUES TEMPORAIRES POUR DEBUG ADMIN - À SUPPRIMER APRÈS IMPLÉMENTATION AUTH
-- Ces politiques permettent l'accès non authentifié aux données des candidats
-- RISQUE DE SÉCURITÉ : Toutes les données sont exposées publiquement

-- Politique temporaire pour permettre la lecture des profils sans authentification
CREATE POLICY "TEMP - Admin unauthenticated access to profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

-- Politique temporaire pour permettre la lecture des préférences de mission sans authentification  
CREATE POLICY "TEMP - Admin unauthenticated access to mission preferences"
ON public.mission_preferences
FOR SELECT
USING (true);

-- Politique temporaire pour permettre la lecture des évaluations PMO sans authentification
CREATE POLICY "TEMP - Admin unauthenticated access to pmo assessments"
ON public.pmo_assessments  
FOR SELECT
USING (true);