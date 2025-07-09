-- Supprimer l'ancienne politique admin qui ne couvre que SELECT
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Créer une nouvelle politique admin complète pour toutes les opérations
CREATE POLICY "Admins can manage all profiles"
ON public.profiles
FOR ALL
TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Ajouter une politique temporaire pour UPDATE sans authentification (admin dashboard)
CREATE POLICY "TEMP - Admin unauthenticated update access"
ON public.profiles
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);