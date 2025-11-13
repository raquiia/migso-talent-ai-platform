# Edge Functions à Migrer vers Lovable Cloud

## Liste des 10 Edge Functions

### 1. evaluate-candidate
**Fichier:** `supabase/functions/evaluate-candidate/index.ts`
**Description:** Évalue l'éligibilité d'un candidat selon les règles métier
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:** 
- Tables: `business_rules`, `profiles`, `pmo_assessments`
- Fonction: `save-session-data`

### 2. save-session-data
**Fichier:** `supabase/functions/save-session-data/index.ts`
**Description:** Sauvegarde les données de session candidat
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:**
- Tables: `profiles`, `pmo_assessments`, `mission_preferences`

### 3. admin-chat
**Fichier:** `supabase/functions/admin-chat/index.ts`
**Description:** Chat IA pour les administrateurs avec accès aux données candidats
**JWT requis:** Oui
**Secrets requis:** `LOVABLE_API_KEY`
**Dépendances:**
- Tables: `profiles`, `pmo_assessments`
- Lovable AI Gateway

### 4. analyze-cv
**Fichier:** `supabase/functions/analyze-cv/index.ts`
**Description:** Analyse un CV avec IA pour extraire compétences PMO
**JWT requis:** Non
**Secrets requis:** `OPENAI_API_KEY` ou `LOVABLE_API_KEY`
**Dépendances:**
- Storage: `candidate-cvs`

### 5. extract-cv-text
**Fichier:** `supabase/functions/extract-cv-text/index.ts`
**Description:** Extrait le texte d'un CV (PDF, DOCX)
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:**
- Storage: `candidate-cvs`

### 6. sync-cv-data
**Fichier:** `supabase/functions/sync-cv-data/index.ts`
**Description:** Synchronise les données du CV avec le profil
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:**
- Table: `profiles`

### 7. auto-save-session
**Fichier:** `supabase/functions/auto-save-session/index.ts`
**Description:** Sauvegarde automatique de la progression candidat
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:**
- Table: `candidate_sessions`

### 8. resume-session
**Fichier:** `supabase/functions/resume-session/index.ts`
**Description:** Récupère une session candidat par email ou token
**JWT requis:** Non
**Secrets requis:** Aucun
**Dépendances:**
- Table: `candidate_sessions`

### 9. voice-to-text
**Fichier:** `supabase/functions/voice-to-text/index.ts`
**Description:** Transcription audio vers texte (Whisper)
**JWT requis:** Non
**Secrets requis:** `OPENAI_API_KEY`
**Dépendances:**
- API OpenAI Whisper

### 10. chat-completion
**Fichier:** `supabase/functions/chat-completion/index.ts`
**Description:** Assistant IA pour aider les candidats
**JWT requis:** Non
**Secrets requis:** `OPENAI_API_KEY` ou `LOVABLE_API_KEY`
**Dépendances:**
- API OpenAI ou Lovable AI

---

## Configuration dans `config.toml`

```toml
[functions.evaluate-candidate]
verify_jwt = false

[functions.save-session-data]
verify_jwt = false

[functions.admin-chat]
verify_jwt = true

[functions.analyze-cv]
verify_jwt = false

[functions.extract-cv-text]
verify_jwt = false

[functions.sync-cv-data]
verify_jwt = false

[functions.auto-save-session]
verify_jwt = false

[functions.resume-session]
verify_jwt = false

[functions.voice-to-text]
verify_jwt = false

[functions.chat-completion]
verify_jwt = false
```

---

## Secrets à Configurer dans Lovable Cloud

1. **OPENAI_API_KEY** - Pour voice-to-text, analyze-cv, chat-completion
2. **LOVABLE_API_KEY** - Pour admin-chat (alternatif pour analyze-cv/chat-completion)
3. **SUPABASE_URL** - Sera auto-généré par Lovable Cloud
4. **SUPABASE_ANON_KEY** - Sera auto-généré par Lovable Cloud
5. **SUPABASE_SERVICE_ROLE_KEY** - Sera auto-généré par Lovable Cloud

---

## Notes de Migration

- Toutes les edge functions peuvent être copiées telles quelles
- Les variables d'environnement seront automatiquement injectées par Lovable Cloud
- Les imports Supabase client utiliseront les nouvelles credentials Lovable Cloud
- Tester chaque fonction après migration
