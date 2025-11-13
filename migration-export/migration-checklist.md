# Checklist de Migration vers Lovable Cloud

## Avant de Commencer
- [ ] Backup du projet Supabase actuel effectué
- [ ] Fichiers d'export disponibles dans `/migration-export`
- [ ] Compte Lovable actif avec accès à Lovable Cloud
- [ ] 3 heures de temps disponible

---

## Phase 1: Préparation (15 min)
- [ ] Lecture complète du guide de migration
- [ ] Vérification des fichiers d'export
- [ ] Documentation des credentials actuelles (pour référence)

---

## Phase 2: Nouveau Projet (5 min)
- [ ] Nouveau projet Lovable créé
- [ ] Lovable Cloud activé
- [ ] Nouvelles credentials notées:
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_ANON_KEY
  - [ ] SUPABASE_SERVICE_ROLE_KEY

---

## Phase 3: Base de Données (45 min)

### Schéma SQL
- [ ] `schema-export.sql` exécuté sans erreur
- [ ] Trigger `on_auth_user_created` créé

### Tables Créées
- [ ] profiles
- [ ] user_roles
- [ ] pmo_assessments
- [ ] mission_preferences
- [ ] business_rules
- [ ] candidate_sessions
- [ ] audit_logs
- [ ] user_permissions

### Functions Créées
- [ ] is_admin()
- [ ] handle_new_user()
- [ ] update_updated_at_column()
- [ ] insert_audit_log()
- [ ] audit_trigger_function()
- [ ] cleanup_expired_sessions()

### Triggers Créés
- [ ] update_profiles_updated_at
- [ ] update_mission_preferences_updated_at
- [ ] update_business_rules_updated_at
- [ ] update_candidate_sessions_updated_at
- [ ] on_auth_user_created

### RLS Policies
- [ ] RLS activé sur toutes les tables
- [ ] Policies profiles (4 policies)
- [ ] Policies user_roles (2 policies)
- [ ] Policies pmo_assessments (3 policies)
- [ ] Policies mission_preferences (3 policies)
- [ ] Policies business_rules (2 policies)
- [ ] Policies candidate_sessions (4 policies)
- [ ] Policies audit_logs (1 policy)
- [ ] Policies user_permissions (1 policy)
- [ ] Linter RLS exécuté sans erreur critique

### Indexes
- [ ] idx_profiles_email
- [ ] idx_profiles_deleted
- [ ] idx_user_roles_user_id
- [ ] idx_pmo_assessments_user_id
- [ ] idx_mission_preferences_user_id
- [ ] idx_candidate_sessions_session_id
- [ ] idx_candidate_sessions_email
- [ ] idx_candidate_sessions_expires_at
- [ ] idx_audit_logs_user_id
- [ ] idx_audit_logs_timestamp

---

## Phase 4: Storage (5 min)
- [ ] Bucket `candidate-cvs` créé (private)
- [ ] Policy "Users can upload own CV"
- [ ] Policy "Users can read own CV"
- [ ] Policy "Admins can view all CVs"

---

## Phase 5: Secrets (5 min)
- [ ] OPENAI_API_KEY ajouté
- [ ] LOVABLE_API_KEY ajouté
- [ ] Secrets auto-générés vérifiés (SUPABASE_*)

---

## Phase 6: Edge Functions (30 min)

### Functions Copiées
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

### Configuration
- [ ] `supabase/config.toml` mis à jour
- [ ] `verify_jwt` correctement configuré pour chaque fonction

---

## Phase 7: Frontend (20 min)

### Fichiers Copiés
- [ ] src/components/ (tous les composants)
- [ ] src/pages/ (toutes les pages)
- [ ] src/hooks/ (tous les hooks)
- [ ] src/lib/ (utilitaires)
- [ ] src/assets/ (images)
- [ ] src/index.css
- [ ] tailwind.config.ts

### Client Supabase
- [ ] `src/integrations/supabase/client.ts` auto-généré (ne PAS copier l'ancien)
- [ ] Imports Supabase vérifiés dans tous les fichiers

### Hooks Vérifiés
- [ ] useAuth.tsx
- [ ] useSession.tsx
- [ ] useAdminCheck.ts
- [ ] useAdminData.tsx
- [ ] useCandidateData.tsx

---

## Phase 8: Authentification (5 min)
- [ ] Email authentication activé
- [ ] Email templates configurés
- [ ] URLs de redirection vérifiées
- [ ] Confirmation email testée

---

## Phase 9: Tests (45 min)

### Tests Authentification
- [ ] Signup fonctionnel
- [ ] Confirmation email reçue et fonctionnelle
- [ ] Login fonctionnel
- [ ] Logout fonctionnel
- [ ] Reset password fonctionnel

### Tests Parcours Candidat Complet
- [ ] Page "Informations personnelles" (form + sauvegarde)
- [ ] Upload CV (storage + analyze-cv)
- [ ] Page "Qualifications" (diplômes)
- [ ] Page "Compétences PMO" (skills assessment)
- [ ] Page "Expérience PMO" (questionnaire détaillé)
- [ ] Page "Cas pratique" (case study)
- [ ] Page "Secteurs" (industries)
- [ ] Page "Préférences mission" (localisation, salaire)
- [ ] Évaluation finale (evaluate-candidate)
- [ ] Page conclusion positive/négative

### Tests Edge Functions
- [ ] evaluate-candidate (appelé à la fin du parcours)
- [ ] save-session-data (sauvegarde finale)
- [ ] analyze-cv (lors de l'upload CV)
- [ ] extract-cv-text (extraction texte CV)
- [ ] sync-cv-data (synchronisation données CV)
- [ ] auto-save-session (sauvegarde auto pendant le parcours)
- [ ] resume-session (reprise de session)
- [ ] voice-to-text (si dictée vocale utilisée)
- [ ] chat-completion (assistant IA candidat)
- [ ] admin-chat (chat IA admin)

### Tests Dashboard Admin
- [ ] Login admin fonctionnel
- [ ] Liste des candidats affichée
- [ ] Filtres candidats fonctionnels
- [ ] Détails candidat (application summary)
- [ ] Export données
- [ ] Chat IA admin
- [ ] Logs d'audit visibles
- [ ] Gestion permissions
- [ ] Analytics géographiques
- [ ] Recherche candidats

### Tests RLS (Sécurité)
- [ ] Utilisateur anonyme ne peut pas accéder aux données
- [ ] Utilisateur authentifié voit uniquement son profil
- [ ] Utilisateur authentifié peut uniquement modifier ses données
- [ ] Admin voit tous les profils
- [ ] Admin peut modifier tous les profils
- [ ] Logs d'audit visibles uniquement par admins
- [ ] Business rules visibles par tous
- [ ] Storage CVs: utilisateur accède uniquement à son CV
- [ ] Storage CVs: admin accède à tous les CVs

### Tests Performance
- [ ] Temps de chargement page < 3s
- [ ] Upload CV < 10s
- [ ] Analyze CV < 30s
- [ ] Sauvegarde auto instantanée
- [ ] Dashboard admin < 5s

### Tests Responsive
- [ ] Desktop (1920x1080)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

---

## Phase 10: Déploiement (2 min)
- [ ] Click "Publish"
- [ ] Déploiement réussi (frontend + backend)
- [ ] URL de production notée
- [ ] Tests rapides en production

---

## Phase 11: Validation Production (30 min)

### Tests en Production
- [ ] Signup en production
- [ ] Login en production
- [ ] Parcours candidat complet en production
- [ ] Upload CV en production
- [ ] Dashboard admin en production
- [ ] Edge functions logs vérifiés (pas d'erreurs)

### Monitoring
- [ ] Logs Supabase (Database)
- [ ] Logs Edge Functions
- [ ] Logs Authentification
- [ ] Monitoring erreurs actif

---

## Phase 12: Post-Migration

### Documentation
- [ ] Nouvelles credentials documentées
- [ ] URL de production documentée
- [ ] Guide utilisateur mis à jour

### Ancien Projet
- [ ] Ancien projet Supabase mis en lecture seule
- [ ] Backup confirmé
- [ ] Date de suppression planifiée (dans 2 semaines)

### Communication
- [ ] Équipe informée de la migration
- [ ] Utilisateurs informés (si applicable)

---

## Vérifications Finales

### Conformité
- [ ] SOC 2 Type 2 ✅ (Lovable Cloud)
- [ ] ISO 27001:2022 ✅ (Lovable Cloud)
- [ ] GDPR ✅ (Lovable Cloud)

### Coûts
- [ ] Usage-based pricing activé
- [ ] Ancien abonnement Supabase planifié pour annulation

### Support
- [ ] Documentation Lovable Cloud lue
- [ ] Discord Lovable rejoint
- [ ] Contacts support notés

---

## Statut de Migration

**Date de début:** _______________  
**Date de fin:** _______________  
**Durée totale:** _______________  

**Statut:** 
- [ ] ❌ Non commencé
- [ ] 🟡 En cours
- [ ] ✅ Complété et validé

**Notes:**
_____________________________________________
_____________________________________________
_____________________________________________

---

## Problèmes Rencontrés

| Problème | Solution | Date |
|----------|----------|------|
|          |          |      |
|          |          |      |
|          |          |      |

---

## Signatures

**Personne responsable de la migration:**  
Nom: _______________ Date: _______________

**Validation technique:**  
Nom: _______________ Date: _______________

**Validation métier:**  
Nom: _______________ Date: _______________

---

✅ **Migration terminée avec succès**
