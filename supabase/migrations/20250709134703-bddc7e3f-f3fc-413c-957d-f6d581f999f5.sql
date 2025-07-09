-- Supprimer la contrainte de clé étrangère problématique
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- La table profiles peut maintenant accepter des candidats anonymes
-- sans avoir besoin qu'ils existent dans auth.users