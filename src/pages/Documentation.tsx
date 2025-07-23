
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Database, 
  Code, 
  Brain, 
  Mic, 
  Map, 
  Server, 
  Lock,
  Eye,
  Globe,
  FileText,
  Users,
  Settings,
  Zap
} from "lucide-react";

const Documentation = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Documentation Technique
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Documentation complète de l'application de recrutement PMO - Architecture, sécurité, fonctionnalités et déploiement
          </p>
          <div className="flex justify-center gap-2 mt-6">
            <Badge variant="outline" className="bg-blue-500 text-white">React 18</Badge>
            <Badge variant="outline" className="bg-green-500 text-white">TypeScript</Badge>
            <Badge variant="outline" className="bg-purple-500 text-white">Supabase</Badge>
            <Badge variant="outline" className="bg-orange-500 text-white">OpenAI</Badge>
          </div>
        </div>

        {/* Navigation rapide */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Navigation rapide
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" size="sm" onClick={() => document.getElementById('architecture')?.scrollIntoView()}>
                Architecture
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('security')?.scrollIntoView()}>
                Sécurité
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('database')?.scrollIntoView()}>
                Base de données
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('features')?.scrollIntoView()}>
                Fonctionnalités
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('apis')?.scrollIntoView()}>
                APIs
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('ui')?.scrollIntoView()}>
                UI/UX
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('deployment')?.scrollIntoView()}>
                Déploiement
              </Button>
              <Button variant="outline" size="sm" onClick={() => document.getElementById('monitoring')?.scrollIntoView()}>
                Monitoring
              </Button>
            </div>
          </CardContent>
        </Card>

        <ScrollArea className="h-full">
          {/* Architecture et Stack Technique */}
          <Card id="architecture" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Architecture et Stack Technique
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Stack Frontend</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Core Technologies</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>React 18</strong> - Framework principal avec hooks</li>
                      <li>• <strong>TypeScript</strong> - Typage statique</li>
                      <li>• <strong>Vite</strong> - Build tool et dev server</li>
                      <li>• <strong>React Router DOM</strong> - Navigation SPA</li>
                      <li>• <strong>TanStack Query</strong> - Gestion état serveur</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">UI & Styling</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Tailwind CSS</strong> - Framework CSS utility-first</li>
                      <li>• <strong>Radix UI</strong> - Composants accessibles</li>
                      <li>• <strong>Shadcn/ui</strong> - Design system</li>
                      <li>• <strong>Lucide React</strong> - Icônes</li>
                      <li>• <strong>Framer Motion</strong> - Animations</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Architecture Backend</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-purple-600 mb-2">Supabase Stack</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>PostgreSQL</strong> - Base de données principale</li>
                      <li>• <strong>Row Level Security (RLS)</strong> - Sécurité granulaire</li>
                      <li>• <strong>Edge Functions</strong> - Serverless Deno runtime</li>
                      <li>• <strong>Storage</strong> - Stockage fichiers sécurisé</li>
                      <li>• <strong>Real-time</strong> - WebSocket pour updates live</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-orange-600 mb-2">Intégrations externes</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>OpenAI API</strong> - Analyse IA et chat</li>
                      <li>• <strong>Azure SSO</strong> - Authentification admin</li>
                      <li>• <strong>Leaflet</strong> - Cartographie interactive</li>
                      <li>• <strong>PDF.js</strong> - Traitement documents</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sécurité et Authentification */}
          <Card id="security" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Sécurité et Authentification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-red-800 mb-2">🔒 Sécurité Production</h3>
                <p className="text-red-700 text-sm">
                  En production, l'accès administrateur sera exclusivement via <strong>Azure SSO</strong>. 
                  Les politiques temporaires de développement seront supprimées.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Authentification Multi-niveaux</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Candidats (Anonyme)</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Accès sans inscription</li>
                      <li>• Session temporaire sécurisée</li>
                      <li>• Données chiffrées en transit</li>
                      <li>• Consentement RGPD obligatoire</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Administrateurs</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Azure SSO</strong> obligatoire</li>
                      <li>• MFA (Multi-Factor Authentication)</li>
                      <li>• Permissions granulaires</li>
                      <li>• Audit trail complet</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Chiffrement et Protection des Données</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-purple-600 mb-2">Chiffrement en Transit</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>TLS 1.3</strong> - Toutes les communications</li>
                      <li>• <strong>HTTPS enforced</strong> - Redirections automatiques</li>
                      <li>• <strong>Certificate pinning</strong> - Prévention MITM</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-indigo-600 mb-2">Chiffrement au Repos</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>AES-256</strong> - Base de données PostgreSQL</li>
                      <li>• <strong>Encrypted storage</strong> - Fichiers CV et documents</li>
                      <li>• <strong>Secrets management</strong> - Clés API chiffrées</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Row Level Security (RLS)</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-800 mb-2">Politiques de Sécurité</h4>
                  <ul className="space-y-1 text-sm text-blue-700">
                    <li>• <strong>profiles</strong> - Isolation par utilisateur</li>
                    <li>• <strong>mission_preferences</strong> - Accès propriétaire uniquement</li>
                    <li>• <strong>pmo_assessments</strong> - Données sensibles protégées</li>
                    <li>• <strong>audit_logs</strong> - Lecture admin uniquement</li>
                    <li>• <strong>business_rules</strong> - Lecture publique, écriture admin</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Base de données et Modèles */}
          <Card id="database" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Base de données et Modèles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Schéma Principal</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Tables Candidats</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>profiles</strong> - Informations personnelles</li>
                      <li>• <strong>mission_preferences</strong> - Préférences missions</li>
                      <li>• <strong>pmo_assessments</strong> - Évaluations PMO</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Tables Admin</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>user_roles</strong> - Rôles utilisateurs</li>
                      <li>• <strong>user_permissions</strong> - Permissions granulaires</li>
                      <li>• <strong>audit_logs</strong> - Historique actions</li>
                      <li>• <strong>business_rules</strong> - Règles métier</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Modèle de Données Candidat</h3>
                <div className="bg-gray-50 border rounded-lg p-4">
                  <pre className="text-sm text-gray-700 overflow-x-auto">
{`-- Structure principale profiles
{
  id: UUID,
  full_name: string,
  email: string,
  phone: string,
  current_location: string,
  education_level: string,
  years_of_experience: number,
  sectors_of_interest: string[],
  methodologies: string[],
  tools: string[],
  cv_file_path: string,
  application_status: 'pending' | 'accepted' | 'rejected',
  gdpr_accepted: boolean,
  created_at: timestamp,
  updated_at: timestamp
}`}
                  </pre>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Système d'Audit</h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-800 mb-2">Traçabilité Complète</h4>
                  <ul className="space-y-1 text-sm text-yellow-700">
                    <li>• <strong>Triggers automatiques</strong> - Toutes les modifications</li>
                    <li>• <strong>Audit manuel</strong> - Actions admin spécifiques</li>
                    <li>• <strong>Métadonnées</strong> - IP, timestamp, user agent</li>
                    <li>• <strong>Rétention</strong> - Logs conservés 7 ans (RGPD)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fonctionnalités Avancées */}
          <Card id="features" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Fonctionnalités Avancées
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Intelligence Artificielle</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2 flex items-center gap-1">
                      <Brain className="h-4 w-4" />
                      Analyse CV
                    </h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Extraction automatique des compétences</li>
                      <li>• Analyse de l'expérience PMO</li>
                      <li>• Scoring automatisé 0-100</li>
                      <li>• Recommandations personnalisées</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2 flex items-center gap-1">
                      <Mic className="h-4 w-4" />
                      Dictée Vocale
                    </h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Transcription temps réel</li>
                      <li>• Support multi-langues</li>
                      <li>• Intégration Whisper OpenAI</li>
                      <li>• Amélioration accessibilité</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Évaluation Multi-critères</h3>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-medium text-purple-800 mb-2">Système de Scoring</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-purple-600 mb-1">Compétences PMO (40%)</h5>
                      <ul className="space-y-1 text-xs text-purple-700">
                        <li>• Gestion budget (8%)</li>
                        <li>• Gestion parties prenantes (8%)</li>
                        <li>• Gestion risques (8%)</li>
                        <li>• Planification (8%)</li>
                        <li>• Gouvernance (8%)</li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium text-purple-600 mb-1">Expérience (60%)</h5>
                      <ul className="space-y-1 text-xs text-purple-700">
                        <li>• Années d'expérience (15%)</li>
                        <li>• Taille équipes gérées (15%)</li>
                        <li>• Budget projets (15%)</li>
                        <li>• Secteurs d'activité (15%)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Cartographie Interactive</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-green-600 mb-2 flex items-center gap-1">
                      <Map className="h-4 w-4" />
                      Visualisation Géographique
                    </h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Répartition candidats par ville</li>
                      <li>• Zones de mobilité</li>
                      <li>• Heatmap des compétences</li>
                      <li>• Clustering intelligent</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Analytics Avancées</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Tendances de recrutement</li>
                      <li>• Évolution des compétences</li>
                      <li>• Prédictions de marché</li>
                      <li>• Rapports personnalisés</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* APIs et Edge Functions */}
          <Card id="apis" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                APIs et Edge Functions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Edge Functions Supabase</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">analyze-cv</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Analyse automatique des CV</li>
                      <li>• Extraction compétences PMO</li>
                      <li>• Scoring basé sur l'expérience</li>
                      <li>• Recommandations personnalisées</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">evaluate-candidate</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• Évaluation complète candidat</li>
                      <li>• Calcul score final</li>
                      <li>• Analyse secteurs d'intérêt</li>
                      <li>• Recommandation acceptation</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Intégrations Externes</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-orange-600 mb-2">OpenAI API</h4>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <ul className="space-y-1 text-sm text-orange-700">
                        <li>• <strong>GPT-4</strong> - Analyse CV et recommandations</li>
                        <li>• <strong>Whisper</strong> - Transcription vocale</li>
                        <li>• <strong>Embeddings</strong> - Matching compétences</li>
                      </ul>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-purple-600 mb-2">Azure Services</h4>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                      <ul className="space-y-1 text-sm text-purple-700">
                        <li>• <strong>Azure AD</strong> - Authentification SSO</li>
                        <li>• <strong>Azure Storage</strong> - Backup et archivage</li>
                        <li>• <strong>Azure Monitor</strong> - Surveillance applicative</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Gestion des Erreurs</h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-800 mb-2">Stratégies de Résilience</h4>
                  <ul className="space-y-1 text-sm text-red-700">
                    <li>• <strong>Retry logic</strong> - Tentatives automatiques</li>
                    <li>• <strong>Circuit breaker</strong> - Protection surcharge</li>
                    <li>• <strong>Graceful degradation</strong> - Fonctionnalités réduites</li>
                    <li>• <strong>Error boundaries</strong> - Isolation des erreurs</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* UI/UX et Design System */}
          <Card id="ui" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                UI/UX et Design System
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Design System</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Composants Base</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Radix UI</strong> - Primitives accessibles</li>
                      <li>• <strong>Shadcn/ui</strong> - Composants stylés</li>
                      <li>• <strong>Tailwind CSS</strong> - Utility-first styling</li>
                      <li>• <strong>CSS Variables</strong> - Théming dynamique</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Animations</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Framer Motion</strong> - Animations complexes</li>
                      <li>• <strong>Tailwind Animate</strong> - Animations simples</li>
                      <li>• <strong>CSS Transitions</strong> - Micro-interactions</li>
                      <li>• <strong>Loading states</strong> - Feedback utilisateur</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Responsive Design</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium text-blue-800 mb-1">Mobile First</h4>
                      <p className="text-sm text-blue-700">Design optimisé pour smartphones</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-blue-800 mb-1">Breakpoints</h4>
                      <p className="text-sm text-blue-700">sm (640px), md (768px), lg (1024px)</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-blue-800 mb-1">Touch-friendly</h4>
                      <p className="text-sm text-blue-700">Interactions tactiles optimisées</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Accessibilité</h3>
                <div className="space-y-3">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <h4 className="font-medium text-green-800 mb-1">WCAG 2.1 AA</h4>
                    <ul className="space-y-1 text-sm text-green-700">
                      <li>• Navigation clavier complète</li>
                      <li>• Contrastes suffisants</li>
                      <li>• Textes alternatifs</li>
                      <li>• Screen reader friendly</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Déploiement et Configuration */}
          <Card id="deployment" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Déploiement et Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Environnements</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <h4 className="font-medium text-yellow-800 mb-1">Development</h4>
                    <ul className="space-y-1 text-sm text-yellow-700">
                      <li>• Politiques RLS allégées</li>
                      <li>• Données de test</li>
                      <li>• Hot reload activé</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <h4 className="font-medium text-blue-800 mb-1">Staging</h4>
                    <ul className="space-y-1 text-sm text-blue-700">
                      <li>• Réplication production</li>
                      <li>• Tests intégration</li>
                      <li>• Validation métier</li>
                    </ul>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <h4 className="font-medium text-green-800 mb-1">Production</h4>
                    <ul className="space-y-1 text-sm text-green-700">
                      <li>• Azure SSO obligatoire</li>
                      <li>• Monitoring complet</li>
                      <li>• Backups automatiques</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Infrastructure</h3>
                <div className="bg-gray-50 border rounded-lg p-4">
                  <h4 className="font-medium text-gray-800 mb-2">Stack Technique</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-gray-700 mb-1">Frontend</h5>
                      <ul className="space-y-1 text-sm text-gray-600">
                        <li>• <strong>Vercel</strong> - Hébergement statique</li>
                        <li>• <strong>CDN Global</strong> - Distribution contenu</li>
                        <li>• <strong>Edge Computing</strong> - Latence réduite</li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-700 mb-1">Backend</h5>
                      <ul className="space-y-1 text-sm text-gray-600">
                        <li>• <strong>Supabase Cloud</strong> - Infrastructure managed</li>
                        <li>• <strong>PostgreSQL</strong> - Base de données</li>
                        <li>• <strong>Deno Deploy</strong> - Edge functions</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monitoring et Analytics */}
          <Card id="monitoring" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Monitoring et Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Surveillance Application</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-blue-600 mb-2">Métriques Performance</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Core Web Vitals</strong> - LCP, FID, CLS</li>
                      <li>• <strong>Time to Interactive</strong> - Réactivité</li>
                      <li>• <strong>Bundle Size</strong> - Optimisation</li>
                      <li>• <strong>Error Rate</strong> - Stabilité</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Business Analytics</h4>
                    <ul className="space-y-1 text-sm">
                      <li>• <strong>Conversion Rate</strong> - Candidatures</li>
                      <li>• <strong>User Journey</strong> - Parcours utilisateur</li>
                      <li>• <strong>Drop-off Points</strong> - Abandon</li>
                      <li>• <strong>A/B Testing</strong> - Optimisation</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">Alertes et Notifications</h3>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <h4 className="font-medium text-orange-800 mb-2">Système d'Alertes</h4>
                  <ul className="space-y-1 text-sm text-orange-700">
                    <li>• <strong>Erreurs critiques</strong> - Notification immédiate</li>
                    <li>• <strong>Performance dégradée</strong> - Seuils personnalisés</li>
                    <li>• <strong>Sécurité</strong> - Tentatives d'intrusion</li>
                    <li>• <strong>Capacité</strong> - Utilisation ressources</li>
                  </ul>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-3">RGPD et Conformité</h3>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-medium text-purple-800 mb-2">Protection des Données</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-purple-700 mb-1">Consentement</h5>
                      <ul className="space-y-1 text-sm text-purple-600">
                        <li>• Consentement explicite</li>
                        <li>• Granularité des choix</li>
                        <li>• Révocation facilitée</li>
                      </ul>
                    </div>
                    <div>
                      <h5 className="font-medium text-purple-700 mb-1">Droits Utilisateur</h5>
                      <ul className="space-y-1 text-sm text-purple-600">
                        <li>• Droit d'accès</li>
                        <li>• Droit de rectification</li>
                        <li>• Droit à l'effacement</li>
                        <li>• Portabilité des données</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact et Support */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Contact et Support
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <p className="text-gray-600">
                  Cette documentation est maintenue par l'équipe technique de Migso-Pcubed.
                </p>
                <div className="flex justify-center gap-4">
                  <Badge variant="outline">Version 1.0</Badge>
                  <Badge variant="outline">Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollArea>
      </div>
    </div>
  );
};

export default Documentation;
