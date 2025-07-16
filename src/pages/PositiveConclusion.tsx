import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';
import { 
  Trophy, Sparkles, CheckCircle, Award, CalendarClock, 
  ShieldCheck, MessageSquare, ExternalLink, Bot, Loader2,
  Target, Users, Briefcase, Globe, Mic, MessageCircle
} from 'lucide-react';
import { RGPDConsentManagement } from '@/components/RGPDConsentManagement';
import { SemblyConsentDialog } from '@/components/SemblyConsentDialog';
import { AIAssistantChat } from '@/components/AIAssistantChat';

// Déclaration pour le composant ElevenLabs
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'agent-id': string;
      };
    }
  }
}

const PositiveConclusion = () => {
  const { sessionData } = useSession();
  const { toast } = useToast();
  
  // État de chargement et données
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userLocations, setUserLocations] = useState<string[]>([]);
  const [candidateId, setCandidateId] = useState<string | null>(null);
  
  // Consentements
  const [gdprConsent, setGdprConsent] = useState(false);
  const [semblyConsent, setSemblyConsent] = useState(false);
  
  // Chat IA
  const [showChat, setShowChat] = useState(false);
  const [chatMode, setChatMode] = useState<'text' | 'voice'>('text');

  // Chargement initial et sauvegarde des données
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setIsLoading(true);
        
        // Sauvegarder les données du candidat dans Supabase
        await saveCandidateData();
        
        // Récupérer les données depuis la session
        setUserProfile({
          email: sessionData.personalInfo?.email || '',
          gdprAccepted: true,
          semblyConsent: false
        });
        
        // Récupérer les localisations depuis mission_preferences
        const locations = [];
        if (sessionData.missionProjection?.primaryCity && sessionData.missionProjection.primaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.primaryCity} (${sessionData.missionProjection.primaryCountry})`);
        }
        if (sessionData.missionProjection?.secondaryCity && sessionData.missionProjection.secondaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.secondaryCity} (${sessionData.missionProjection.secondaryCountry})`);
        }
        setUserLocations(locations.length > 0 ? locations : ['Paris']);
        
        setGdprConsent(true);
        setSemblyConsent(false);
        
      } catch (error) {
        console.error('Erreur lors du chargement:', error);
        toast({
          title: "Erreur de sauvegarde",
          description: "Impossible de sauvegarder vos données. Veuillez réessayer.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (sessionData.personalInfo) {
      loadUserData();
    }
  }, [sessionData, toast]);

  // Fonction pour sauvegarder les données du candidat
  const saveCandidateData = async () => {
    try {
      const newCandidateId = uuidv4();
      setCandidateId(newCandidateId);
      
      // 1. Sauvegarder le profil principal
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: newCandidateId,
          full_name: sessionData.personalInfo?.fullName || '',
          first_name: sessionData.personalInfo?.firstName || '',
          last_name: sessionData.personalInfo?.lastName || '',
          email: sessionData.personalInfo?.email || '',
          phone: sessionData.personalInfo?.phone || '',
          current_company: sessionData.personalInfo?.currentCompany || '',
          last_position: sessionData.personalInfo?.lastPosition || '',
          years_of_experience: sessionData.personalInfo?.yearsOfExperience || 0,
          current_location: sessionData.personalInfo?.currentLocation || '',
          linkedin_profile: sessionData.personalInfo?.linkedinProfile || '',
          
          // Qualifications
          education_level: sessionData.qualifications?.educationLevel || '',
          education_field: sessionData.qualifications?.educationField || '',
          diploma_title: sessionData.qualifications?.diplomaTitle || '',
          diploma_school: sessionData.qualifications?.diplomaSchool || '',
          diploma_year: sessionData.qualifications?.diplomaYear || '',
          english_level: sessionData.qualifications?.englishLevel || '',
          english_certification: sessionData.qualifications?.englishCertification || '',
          english_details: sessionData.qualifications?.englishDetails || '',
          
          // Autres données
          sectors_of_interest: sessionData.sectors?.preferences?.map((pref: any) => pref.id) || [],
          methodologies: sessionData.pmoSkills?.methodologies || [],
          tools: sessionData.pmoSkills?.tools || [],
          
          // Motivation et critères
          motivation_migso: sessionData.personalInfo?.motivationMigso || '',
          key_criteria: sessionData.personalInfo?.keyCriteria || '',
          
          // Statuts
          application_status: 'accepted',
          gdpr_accepted: true,
          gdpr_accepted_date: new Date().toISOString(),
          data_processing_consent: gdprConsent,
          sembly_consent: semblyConsent,
          sembly_consent_date: semblyConsent ? new Date().toISOString() : null,
          
          // Données CV si disponibles
          cv_filename: sessionData.cvAnalysis?.cvFilename || null,
          cv_file_path: sessionData.cvAnalysis?.cvFilePath || null,
        });

      if (profileError) {
        console.error('Erreur sauvegarde profil:', profileError);
        throw profileError;
      }

      // 2. Sauvegarder les préférences de mission
      if (sessionData.missionProjection) {
        const locations = [];
        if (sessionData.missionProjection.primaryCity && sessionData.missionProjection.primaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.primaryCity} (${sessionData.missionProjection.primaryCountry})`);
        }
        if (sessionData.missionProjection.secondaryCity && sessionData.missionProjection.secondaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.secondaryCity} (${sessionData.missionProjection.secondaryCountry})`);
        }
        
        const { error: missionError } = await supabase
          .from('mission_preferences')
          .insert({
            user_id: newCandidateId,
            availability: sessionData.missionProjection?.availability || new Date().toISOString(),
            salary: sessionData.missionProjection?.salary || 0,
            work_mode: sessionData.missionProjection?.workMode || 'hybrid',
            locations: locations.length > 0 ? locations : ['Paris'],
            mobility_radius: sessionData.missionProjection?.mobilityRadius || 50,
            mission_duration: sessionData.missionProjection?.missionDuration || '',
            mission_type: sessionData.missionProjection?.missionType || '',
            preferred_team_size: sessionData.missionProjection?.preferredTeamSize || '',
            career_evolution: sessionData.missionProjection?.careerEvolution || [],
            team_preference: sessionData.missionProjection?.teamPreference || '',
            additional_info: sessionData.missionProjection?.additionalInfo || '',
          });

        if (missionError) {
          console.error('Erreur sauvegarde mission:', missionError);
          throw missionError;
        }
      }

      // 3. Sauvegarder l'évaluation PMO
      if (sessionData.pmoSkills) {
        const { error: pmoError } = await supabase
          .from('pmo_assessments')
          .insert({
            user_id: newCandidateId,
            certification_pmp: sessionData.pmoSkills?.certificationPmp || false,
            certification_prince2: sessionData.pmoSkills?.certificationPrince2 || false,
            certification_other: sessionData.pmoSkills?.certificationOther || '',
            project_methodology: sessionData.pmoSkills?.projectMethodology || 'agile',
            team_size_managed: sessionData.pmoSkills?.teamSizeManaged || 0,
            largest_project_budget: sessionData.pmoSkills?.largestProjectBudget || 0,
            project_complexity: sessionData.pmoSkills?.projectComplexity || '',
            project_size: sessionData.pmoSkills?.projectSize || '',
            seniority_level: sessionData.pmoSkills?.seniorityLevel || '',
            skills_planning: sessionData.pmoSkills?.skillsPlanning || 0,
            skills_budget_management: sessionData.pmoSkills?.skillsBudgetManagement || 0,
            skills_stakeholder_management: sessionData.pmoSkills?.skillsStakeholderManagement || 0,
            skills_risk_management: sessionData.pmoSkills?.skillsRiskManagement || 0,
            skills_governance: sessionData.pmoSkills?.skillsGovernance || 0,
            industries_experience: sessionData.pmoSkills?.industriesExperience || [],
            project_tools: sessionData.pmoSkills?.projectTools || [],
            remote_team_experience: sessionData.pmoSkills?.remoteTeamExperience || false,
            international_experience: sessionData.pmoSkills?.internationalExperience || false,
            pmo_skills_essay: sessionData.pmoSkills?.pmoSkillsEssay || '',
            case_studies_answers: sessionData.caseStudyResults || null,
            ai_pmo_score: sessionData.pmoSkills?.aiPmoScore || null,
            cv_pmo_score: sessionData.cvAnalysis?.pmoScore || null,
            ai_recommendation: 'Profil recommandé par l\'IA',
            ai_analysis_summary: sessionData.cvAnalysis?.aiSummary || null,
            cv_analysis: sessionData.cvAnalysis || null,
          });

        if (pmoError) {
          console.error('Erreur sauvegarde PMO:', pmoError);
          throw pmoError;
        }
      }

      console.log('✅ Données du candidat sauvegardées avec succès');
      
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      throw error;
    }
  };

  // Charger le script ElevenLabs
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
    script.async = true;
    script.type = 'text/javascript';
    document.head.appendChild(script);

    return () => {
      // Nettoyer le script au démontage du composant
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  const getLocationText = () => {
    if (userLocations.length === 0) return "en région parisienne";
    if (userLocations.includes('Remote')) return "en télétravail ou sur site";
    return `à ${userLocations.join(', ')}`;
  };

  // État de chargement
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="text-lg font-medium">Préparation de votre parcours...</p>
          <p className="text-muted-foreground">Analyse de vos données en cours</p>
        </motion.div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-purple-100 dark:to-purple-950/20 relative overflow-hidden">
        {/* Effets de flou d'arrière-plan */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary/20 to-purple-400/20 rounded-full filter blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -100, 0], y: [0, 100, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 5 }}
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-blue-400/20 to-primary/20 rounded-full filter blur-3xl"
          />
        </div>

        <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
          {/* Section 1: En-tête de félicitations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}
              className="mx-auto w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-lg relative"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-600/20 rounded-full"
              />
              <Trophy className="w-12 h-12 text-primary relative z-10" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-4xl font-bold mb-4 flex items-center justify-center gap-3"
            >
              Félicitations !
              <motion.div
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
              >
                <Sparkles className="w-8 h-8 text-amber-500" />
              </motion.div>
            </motion.h1>

            <p className="text-xl text-muted-foreground mb-2">
              Votre candidature a été analysée par notre intelligence artificielle
            </p>
            <p className="text-lg font-medium text-primary">
              MI-GSO | PCUBED - Excellence en gestion de projet
            </p>

            {/* Cartes de statut */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                { icon: CheckCircle, title: "Profil Compatible", desc: "Compétences validées par notre algorithme", color: "text-green-600" },
                { icon: Award, title: "Potentiel Élevé", desc: "Parcours professionnel prometteur", color: "text-amber-600" },
                { icon: CalendarClock, title: "Entretien Express", desc: "Planifiez directement votre rendez-vous", color: "text-blue-600" }
              ].map((status, index) => {
                const Icon = status.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="bg-white/80 backdrop-blur-sm rounded-lg p-4 shadow-lg border"
                  >
                    <Icon className={`w-8 h-8 ${status.color} mx-auto mb-2`} />
                    <h3 className="font-semibold text-sm">{status.title}</h3>
                    <p className="text-xs text-muted-foreground">{status.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Section 2: Gestion des consentements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-12"
          >
            <Card className="card-elevated">
              <CardHeader className="bg-gradient-to-r from-primary to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  Gestion de vos consentements
                </CardTitle>
                <CardDescription className="text-white/90">
                  Gérez vos préférences de confidentialité et d'accompagnement
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Colonne RGPD */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <ShieldCheck className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold">Consentement RGPD</h3>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">
                      Contrôlez l'utilisation de vos données personnelles selon le RGPD.
                    </p>

                    {gdprConsent ? (
                      <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-green-900 dark:text-green-100 mb-1">
                          ✅ Consentement RGPD accordé
                        </h4>
                        <p className="text-sm text-green-800 dark:text-green-200">
                          Accordé le {new Date().toLocaleDateString()} - Vos données sont traitées conformément au RGPD
                        </p>
                      </div>
                    ) : (
                      <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-red-900 dark:text-red-100 mb-1">
                          ❌ Consentement RGPD requis
                        </h4>
                        <p className="text-sm text-red-800 dark:text-red-200">
                          Votre consentement est nécessaire pour continuer le processus
                        </p>
                      </div>
                    )}

                    <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 mb-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Vos droits RGPD</h4>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        <li>• Droit d'accès à vos données</li>
                        <li>• Droit de rectification</li>
                        <li>• Droit à l'effacement</li>
                        <li>• Droit à la portabilité</li>
                      </ul>
                    </div>

                    <RGPDConsentManagement 
                      currentConsent={gdprConsent}
                      onConsentUpdate={setGdprConsent}
                      candidateId={candidateId || undefined}
                    />
                  </div>

                  {/* Colonne Sembly */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <MessageSquare className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold">Consentement Sembly AI</h3>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">
                      Autorisez la transcription automatique de vos entretiens Teams.
                    </p>

                    {semblyConsent ? (
                      <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-green-900 dark:text-green-100 mb-1">
                          Consentement accordé
                        </h4>
                        <p className="text-sm text-green-800 dark:text-green-200">
                          Accordé le {new Date().toLocaleDateString()}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-amber-50 dark:bg-amber-950/20 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-1">
                          Consentement non accordé
                        </h4>
                        <p className="text-sm text-amber-800 dark:text-amber-200">
                          La planification d'entretien sera plus longue sans Sembly
                        </p>
                      </div>
                    )}

                    <SemblyConsentDialog 
                      currentConsent={semblyConsent}
                      onConsentUpdate={setSemblyConsent}
                      candidateId={candidateId || undefined}
                    />
                  </div>
                </div>

                {!semblyConsent && (
                  <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      💡 <strong>Conseil :</strong> Accepter Sembly AI accélère votre processus de planification d'entretien
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 3: Planification d'entretien */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="mb-12"
          >
            <Card className="card-elevated">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <CalendarClock className="w-5 h-5" />
                  Planification d'entretien
                </CardTitle>
                <CardDescription className="text-white/90">
                  Réservez directement votre créneau avec nos Business Managers
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Informations */}
                  <div>
                    <h3 className="text-xl font-semibold mb-4">
                      Réservez directement avec un Business Manager
                    </h3>
                    
                    <p className="text-muted-foreground mb-6">
                      Planifiez votre entretien {getLocationText()} avec un de nos experts 
                      en gestion de projet spécialisé dans votre secteur d'activité.
                    </p>

                    <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 mb-6">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3">
                        Processus de réservation
                      </h4>
                      <div className="space-y-3">
                        {[
                          "1. Sélectionnez votre date et créneau préféré",
                          "2. Renseignez vos informations de contact",
                          "3. Recevez votre confirmation + invitation calendrier"
                        ].map((step, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                              {index + 1}
                            </div>
                            <span className="text-sm text-blue-800 dark:text-blue-200">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="flex flex-col justify-center items-center">
                    <Button
                      asChild
                      className="w-full bg-gradient-to-r from-primary to-purple-600 hover:scale-105 transition-transform mb-4 py-6 text-lg"
                    >
                      <a 
                        href="https://outlook.office365.com/owa/calendar/MIGSOPCUBED1@migso-pcubed.com/bookings/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2"
                      >
                        <CalendarClock className="w-5 h-5" />
                        Réserver mon entretien
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                    
                    <p className="text-sm text-muted-foreground text-center">
                      📅 Calendrier mis à jour en temps réel
                    </p>
                  </div>
                </div>

                {/* iFrame intégré */}
                <div className="mt-8">
                  <h4 className="font-semibold mb-4">Réservation directe</h4>
                  <div className="border rounded-lg overflow-hidden bg-white">
                    <iframe
                      src="https://outlook.office.com/book/MIGSORecrutementSuisse@altengroup.eu/"
                      width="100%"
                      height="600"
                      scrolling="yes"
                      style={{ border: 0 }}
                      title="Calendrier de réservation MI-GSO | PCUBED"
                      className="w-full min-h-[600px]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 4: Assistant IA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <Card className="card-elevated">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  Assistant IA conversationnel
                </CardTitle>
                <CardDescription className="text-white/90">
                  Découvrez notre expertise et posez toutes vos questions
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Présentation */}
                  <div>
                    <h3 className="text-xl font-semibold mb-4">
                      Découvrez notre expertise
                    </h3>
                    
                    <p className="text-muted-foreground mb-6">
                      Notre assistant IA spécialisé répond à toutes vos questions sur 
                      MI-GSO | PCUBED, nos métiers et notre culture d'entreprise.
                    </p>

                    <div className="space-y-3">
                      <h4 className="font-medium">Questions populaires :</h4>
                      {[
                        "Quels sont les métiers phares chez MI-GSO | PCUBED ?",
                        "Comment se déroule le processus d'intégration ?",
                        "Quelles formations sont proposées aux consultants ?",
                        "Quelle est la culture d'entreprise chez MI-GSO | PCUBED ?"
                      ].map((question, index) => (
                        <button
                          key={index}
                          onClick={() => setShowChat(true)}
                          className="block w-full text-left text-sm p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors border"
                        >
                          "{question}"
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interface Chat */}
                  <div>
                    {!showChat ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-4"
                      >
                        <motion.div
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                          className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center"
                        >
                          <Bot className="w-8 h-8 text-white" />
                        </motion.div>
                        
                        <div>
                          <h3 className="text-xl font-semibold bg-gradient-to-r from-primary to-purple-700 bg-clip-text text-transparent">
                            Discutez avec notre expert IA
                          </h3>
                          <p className="text-muted-foreground mt-2">
                            Choisissez votre mode de communication préféré
                          </p>
                        </div>
                        
                        {/* Sélecteur de mode */}
                        <div className="flex gap-3 justify-center">
                          <Button
                            onClick={() => setChatMode('text')}
                            variant={chatMode === 'text' ? 'default' : 'outline'}
                            size="sm"
                            className="flex-1"
                          >
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Chat Texte
                          </Button>
                          <Button
                            onClick={() => setChatMode('voice')}
                            variant={chatMode === 'voice' ? 'default' : 'outline'}
                            size="sm"
                            className="flex-1"
                          >
                            <Mic className="w-4 h-4 mr-2" />
                            Chat Vocal
                          </Button>
                        </div>
                        
                        <Button onClick={() => setShowChat(true)} className="btn-hero">
                          {chatMode === 'voice' ? (
                            <>
                              <Mic className="w-4 h-4 mr-2" />
                              Commencer la conversation vocale
                            </>
                          ) : (
                            <>
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Commencer la discussion
                            </>
                          )}
                        </Button>
                        
                        <p className="text-xs text-muted-foreground">
                          {chatMode === 'voice' 
                            ? '🎤 Assistant vocal alimenté par ElevenLabs AI' 
                            : '💬 Assistant textuel spécialisé MI-GSO | PCUBED'
                          }
                        </p>
                      </motion.div>
                    ) : (
                      <div className="space-y-4">
                        {/* En-tête du chat actif */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-primary to-purple-600 text-white p-3 rounded-lg">
                          <div className="flex items-center gap-2">
                            {chatMode === 'voice' ? (
                              <Mic className="w-5 h-5" />
                            ) : (
                              <MessageCircle className="w-5 h-5" />
                            )}
                            <span className="font-medium">
                              {chatMode === 'voice' ? 'Chat Vocal' : 'Chat Texte'} - Assistant MI-GSO | PCUBED
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => setChatMode(chatMode === 'voice' ? 'text' : 'voice')}
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white/20"
                            >
                              {chatMode === 'voice' ? <MessageCircle className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowChat(false)}
                              className="text-white hover:bg-white/20"
                            >
                              ✕
                            </Button>
                          </div>
                        </div>

                        {/* Interface selon le mode */}
                        {chatMode === 'voice' ? (
                          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg p-6 text-center">
                            <div className="space-y-4">
                              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center mb-4">
                                <Mic className="w-10 h-10 text-white" />
                              </div>
                              
                              <h3 className="text-xl font-semibold">
                                Assistant Vocal MI-GSO | PCUBED
                              </h3>
                              
                              <p className="text-muted-foreground">
                                Parlez directement avec notre expert IA spécialisé en gestion de projet
                              </p>
                              
                              {/* Widget ElevenLabs */}
                              <div className="my-6">
                                <elevenlabs-convai agent-id="agent_01jzq4carne4vby4b4qrphqtb5"></elevenlabs-convai>
                              </div>
                              
                              <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
                                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                                  🎤 Instructions vocales
                                </h4>
                                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                  <li>• Cliquez sur le microphone pour commencer</li>
                                  <li>• Parlez clairement et naturellement</li>
                                  <li>• L'IA vous répondra vocalement en temps réel</li>
                                  <li>• Spécialisé uniquement sur MI-GSO | PCUBED</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <AIAssistantChat 
                            isOpen={true}
                            onToggle={() => setShowChat(false)}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default PositiveConclusion;