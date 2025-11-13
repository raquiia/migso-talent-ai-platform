# Guide de Migration vers Lovable Cloud

## Contexte
Migration d'une application Supabase externe vers Lovable Cloud pour:
- ✅ Conformité SOC 2 Type 2, ISO 27001:2022, GDPR
- ✅ Déploiement simplifié (frontend + backend)
- ✅ Réduction des coûts (usage-based)
- ✅ Gestion centralisée

---

## Prérequis

- [ ] Compte Lovable avec accès à Lovable Cloud
- [ ] Accès au projet Supabase actuel (moumaajdtyfvuyhvllph)
- [ ] Fichiers d'export dans `/migration-export`
- [ ] Temps disponible: 2h30-3h30

---

## Étape 1: Préparation (15 min)

### 1.1 Backup du Projet Actuel
```bash
# Garder le projet Supabase actuel comme backup
# Ne PAS supprimer l'ancien projet avant validation complète
```

### 1.2 Vérifier les Fichiers d'Export
- [x] `schema-export.sql` - Structure base de données complète
- [x] `edge-functions-list.md` - Liste des 10 edge functions
- [x] `migration-guide.md` - Ce guide
- [x] `migration-checklist.md` - Checklist de validation

---

## Étape 2: Créer un Nouveau Projet Lovable (5 min)

### 2.1 Créer le Projet
1. Aller sur [lovable.dev](https://lovable.dev)
2. Cliquer sur "New Project"
3. Nommer le projet (ex: "PMO Recruitment Platform")

### 2.2 Activer Lovable Cloud
1. Aller dans **Project Settings**
2. Onglet **Cloud**
3. Cliquer sur **Enable Lovable Cloud**
4. Attendre la création automatique de l'infrastructure Supabase

### 2.3 Noter les Nouvelles Credentials
Une fois Lovable Cloud activé, noter:
- Nouveau `SUPABASE_URL`
- Nouveau `SUPABASE_ANON_KEY`
- Nouveau `SUPABASE_SERVICE_ROLE_KEY`

---

## Étape 3: Recréer la Structure de Données (30-45 min)

### 3.1 Exécuter le Schéma SQL
1. Dans Lovable, aller à **Cloud** → **Database**
2. Ouvrir l'éditeur SQL
3. Copier-coller le contenu de `schema-export.sql`
4. Exécuter le script complet
5. Vérifier qu'il n'y a pas d'erreurs

### 3.2 Créer le Trigger Auth
```sql
-- À exécuter séparément dans l'éditeur SQL
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();
```

### 3.3 Vérifier les Tables Créées
Tables à vérifier:
- [x] profiles
- [x] user_roles
- [x] pmo_assessments
- [x] mission_preferences
- [x] business_rules
- [x] candidate_sessions
- [x] audit_logs
- [x] user_permissions

### 3.4 Vérifier les Functions
Functions à vérifier:
- [x] is_admin()
- [x] handle_new_user()
- [x] update_updated_at_column()
- [x] insert_audit_log()
- [x] audit_trigger_function()
- [x] cleanup_expired_sessions()

### 3.5 Vérifier les RLS Policies
Utiliser l'outil de linter RLS dans Lovable Cloud:
```
Cloud → Database → Security
```
Vérifier qu'il n'y a pas d'erreurs critiques.

---

## Étape 4: Créer le Storage Bucket (5 min)

### 4.1 Créer le Bucket
1. Aller à **Cloud** → **Storage**
2. Cliquer sur **Create Bucket**
3. Nom: `candidate-cvs`
4. Type: **Private**

### 4.2 Ajouter les Policies
Exécuter dans l'éditeur SQL:
```sql
-- Users can upload their own CV
CREATE POLICY "Users can upload own CV" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'candidate-cvs' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Users can read their own CV
CREATE POLICY "Users can read own CV" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'candidate-cvs' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Admins can view all CVs
CREATE POLICY "Admins can view all CVs" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'candidate-cvs' AND
    public.is_admin(auth.uid())
  );
```

---

## Étape 5: Configurer les Secrets (5 min)

### 5.1 Ajouter les Secrets
1. Aller à **Cloud** → **Secrets**
2. Ajouter les secrets suivants:

| Secret Name | Description | Requis pour |
|-------------|-------------|-------------|
| `OPENAI_API_KEY` | Clé API OpenAI | voice-to-text, analyze-cv, chat-completion |
| `LOVABLE_API_KEY` | Clé API Lovable | admin-chat, (optionnel pour analyze-cv) |

> Note: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` sont auto-générés

---

## Étape 6: Migrer les Edge Functions (20-30 min)

### 6.1 Copier les Edge Functions
Pour chaque fonction dans `edge-functions-list.md`:

1. Créer un nouveau fichier dans Lovable:
   ```
   supabase/functions/[nom-fonction]/index.ts
   ```

2. Copier le code depuis l'ancien projet

3. **Ne pas modifier** les imports Supabase - ils utiliseront automatiquement les nouvelles credentials

### 6.2 Liste des Functions à Copier
- [ ] evaluate-candidate
- [ ] save-session-data
- [ ] admin-chat
- [ ] analyze-cv
- [ ] extract-cv-text
- [ ] sync-cv-data
- [ ] auto-save-session
- [ ] resume-session
- [ ] voice-to-text
- [ ] chat-completion

### 6.3 Mettre à Jour config.toml
1. Ouvrir `supabase/config.toml`
2. Copier la configuration depuis `edge-functions-list.md`
3. S'assurer que `verify_jwt` est correctement configuré pour chaque fonction

---

## Étape 7: Migrer le Code Frontend (15-20 min)

### 7.1 Copier les Fichiers
Copier tous les fichiers du projet actuel vers le nouveau projet Lovable:
- [ ] src/components/
- [ ] src/pages/
- [ ] src/hooks/
- [ ] src/lib/
- [ ] src/assets/
- [ ] src/index.css
- [ ] tailwind.config.ts

### 7.2 Mettre à Jour le Client Supabase
**Important:** Le fichier `src/integrations/supabase/client.ts` sera automatiquement généré par Lovable Cloud avec les nouvelles credentials.

**Ne PAS copier** l'ancien fichier `client.ts`.

### 7.3 Vérifier les Imports
Tous les imports Supabase doivent utiliser:
```typescript
import { supabase } from "@/integrations/supabase/client";
```

### 7.4 Vérifier les Hooks
Hooks à vérifier:
- [ ] useAuth.tsx
- [ ] useSession.tsx
- [ ] useAdminCheck.ts
- [ ] useAdminData.tsx
- [ ] useCandidateData.tsx

---

## Étape 8: Configuration de l'Authentification (5 min)

### 8.1 Configurer les Providers
1. Aller à **Cloud** → **Authentication**
2. Activer **Email Authentication**
3. Configurer **Email Templates** si nécessaire

### 8.2 Configurer les Redirections
Dans le code, vérifier les URLs de redirection:
```typescript
// useAuth.tsx - ligne 42
const redirectUrl = `${window.location.origin}/personal-info`;
```

S'assurer que ces URLs correspondent au domaine Lovable Cloud.

---

## Étape 9: Tests Complets (30-45 min)

### 9.1 Tests d'Authentification
- [ ] Créer un compte (signup)
- [ ] Vérifier email de confirmation
- [ ] Se connecter (login)
- [ ] Se déconnecter (logout)
- [ ] Réinitialiser le mot de passe

### 9.2 Tests du Parcours Candidat
- [ ] Informations personnelles
- [ ] Upload CV
- [ ] Qualifications
- [ ] Compétences PMO
- [ ] Cas pratique PMO
- [ ] Préférences de mission
- [ ] Validation finale

### 9.3 Tests des Edge Functions
Tester chaque fonction via l'interface:
- [ ] evaluate-candidate (à la fin du parcours)
- [ ] analyze-cv (lors de l'upload CV)
- [ ] voice-to-text (si utilisée)
- [ ] chat-completion (assistant IA)
- [ ] auto-save-session (sauvegarde automatique)

### 9.4 Tests du Dashboard Admin
- [ ] Se connecter en tant qu'admin
- [ ] Voir la liste des candidats
- [ ] Voir les détails d'un candidat
- [ ] Filtrer les candidats
- [ ] Exporter les données
- [ ] Utiliser le chat IA admin
- [ ] Consulter les logs d'audit

### 9.5 Tests RLS (Sécurité)
- [ ] Un utilisateur ne peut voir que son profil
- [ ] Un utilisateur ne peut modifier que ses données
- [ ] Un admin peut voir tous les profils
- [ ] Les logs d'audit sont visibles uniquement par les admins

---

## Étape 10: Déploiement (2 min)

### 10.1 Publier l'Application
1. Cliquer sur **Publish** (en haut à droite)
2. Attendre le déploiement (30-60 secondes)
3. Le frontend ET le backend sont déployés automatiquement

### 10.2 Tester en Production
1. Ouvrir l'URL de production
2. Refaire les tests critiques
3. Vérifier les logs dans **Cloud** → **Functions** → **Logs**

---

## Étape 11: Basculement (Post-Migration)

### 11.1 Checklist Avant Basculement
- [ ] Tous les tests passent ✅
- [ ] Aucune erreur dans les logs
- [ ] Performance acceptable
- [ ] Backup de l'ancien projet disponible

### 11.2 Désactiver l'Ancien Projet (Optionnel)
- Ne PAS supprimer l'ancien projet Supabase immédiatement
- Le garder en lecture seule pendant 1-2 semaines
- Surveiller la nouvelle infrastructure
- Supprimer l'ancien projet uniquement après validation complète

---

## Résolution de Problèmes

### Problème: Erreur RLS "policy violation"
**Solution:** Vérifier que l'utilisateur est bien authentifié et que les policies sont correctement configurées.

### Problème: Edge function timeout
**Solution:** Vérifier les logs dans Cloud → Functions → Logs. Potentiellement augmenter la taille de l'instance.

### Problème: Storage upload fails
**Solution:** Vérifier les policies du bucket `candidate-cvs` et que l'utilisateur est authentifié.

### Problème: Missing secrets
**Solution:** Ajouter les secrets manquants dans Cloud → Secrets.

---

## Support

### Documentation Lovable
- [Lovable Cloud Docs](https://docs.lovable.dev/features/cloud)
- [Supabase Docs](https://supabase.com/docs)

### Communauté
- [Discord Lovable](https://discord.com/channels/1119885301872070706/1280461670979993613)

---

## Temps Total Estimé: 2h30 - 3h30

✅ Migration complète avec tests exhaustifs
