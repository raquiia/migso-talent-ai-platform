import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';
import { Heart, TrendingUp, BookOpen, Mail, FileText, Users } from 'lucide-react';

const NegativeConclusion = () => {
  const { sessionData, updateSessionData, clearSession } = useSession();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [dataProcessingConsent, setDataProcessingConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (sessionData.personalInfo?.email) {
      setEmail(sessionData.personalInfo.email);
    }
  }, [sessionData.personalInfo]);

  // Get evaluation result from session data
  const evaluationResult = sessionData.evaluationResult;
  const mockScore = evaluationResult?.technicalScore || 45;

  const handleSubmit = async () => {
    if (!email || !gdprConsent) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez renseigner votre email et accepter les conditions RGPD.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Sauvegarder les données dans Supabase
      await saveCandidateData(email, gdprConsent, dataProcessingConsent);

      updateSessionData('gdprConsent', {
        email,
        gdprAccepted: gdprConsent,
        dataProcessingConsent,
        completedAt: new Date().toISOString()
      });

      toast({
        title: "Évaluation soumise avec succès !",
        description: "Vous recevrez vos recommandations personnalisées par email."
      });

      setTimeout(() => {
        clearSession();
        window.location.href = '/';
      }, 3000);

    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de la soumission.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonction pour sauvegarder les données du candidat
  const saveCandidateData = async (email: string, gdprConsent: boolean, dataProcessingConsent: boolean) => {
    try {
      const candidateId = uuidv4();
      
      // Sauvegarder le profil principal avec statut 'rejected'
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: candidateId,
          full_name: sessionData.personalInfo?.fullName || '',
          first_name: sessionData.personalInfo?.firstName || '',
          last_name: sessionData.personalInfo?.lastName || '',
          email: email,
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
          
          // Statuts - profil rejeté
          application_status: 'rejected',
          gdpr_accepted: gdprConsent,
          gdpr_accepted_date: new Date().toISOString(),
          data_processing_consent: dataProcessingConsent,
          
          // Données CV si disponibles
          cv_filename: sessionData.cvAnalysis?.cvFilename || null,
          cv_file_path: sessionData.cvAnalysis?.cvFilePath || null,
        });

      if (profileError) {
        console.error('Erreur sauvegarde profil:', profileError);
        throw profileError;
      }

      // Sauvegarder les autres données si disponibles
      if (sessionData.missionProjection) {
        const locations = [];
        if (sessionData.missionProjection.primaryCity && sessionData.missionProjection.primaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.primaryCity} (${sessionData.missionProjection.primaryCountry})`);
        }
        if (sessionData.missionProjection.secondaryCity && sessionData.missionProjection.secondaryCity !== 'none') {
          locations.push(`${sessionData.missionProjection.secondaryCity} (${sessionData.missionProjection.secondaryCountry})`);
        }
        
        await supabase
          .from('mission_preferences')
          .insert({
            user_id: candidateId,
            availability: sessionData.missionProjection?.availability || new Date().toISOString(),
            salary: sessionData.missionProjection?.salary || 0,
            work_mode: sessionData.missionProjection?.workMode || 'hybrid',
            locations: locations.length > 0 ? locations : ['Aucune ville compatible'],
            mobility_radius: sessionData.missionProjection?.mobilityRadius || 50,
            mission_type: sessionData.missionProjection?.missionType || '',
            mission_duration: sessionData.missionProjection?.missionDuration || '',
            preferred_team_size: sessionData.missionProjection?.preferredTeamSize || '',
            career_evolution: sessionData.missionProjection?.careerEvolution || [],
            additional_info: sessionData.missionProjection?.additionalInfo || '',
          });
      }

      if (sessionData.pmoSkills) {
        await supabase
          .from('pmo_assessments')
          .insert({
            user_id: candidateId,
            ai_pmo_score: mockScore,
            ai_recommendation: 'Profil avec potentiel à développer',
            ai_analysis_summary: 'Profil nécessitant un développement de compétences',
            cv_analysis: sessionData.cvAnalysis || null,
          });
      }

      console.log('✅ Données du candidat rejeté sauvegardées avec succès');
      
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <Card className="card-elevated">
          <CardHeader className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="mx-auto w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mb-4"
            >
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </motion.div>
            
            <CardTitle className="text-3xl text-gradient-primary">
              {evaluationResult?.rejectionReason === 'no_compatible_city' ? 'Désolé ! 🌍' : 'Merci pour votre intérêt ! 🌟'}
            </CardTitle>
            <CardDescription className="text-lg">
              {evaluationResult?.rejectionMessage || 'Votre profil présente un potentiel que nous souhaitons vous aider à développer'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Score Display */}
            <div className="text-center space-y-4">
              <div className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-lg p-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  <span className="text-sm font-medium text-muted-foreground">Score PMO</span>
                </div>
                <div className="text-4xl font-bold text-gradient-primary">{mockScore}/100</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Profil avec un excellent potentiel de développement
                </p>
              </div>
            </div>

            {/* Encouraging Message */}
            <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Ne vous découragez pas ! 💪
              </h3>
              <p className="text-blue-800 dark:text-blue-200 text-sm">
                Votre profil montre une base solide. Avec quelques développements ciblés, 
                vous pourriez rapidement accéder aux missions PMO premium de MIGSO.
              </p>
            </div>

            {/* Development Recommendations */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Nos recommandations pour progresser :
              </h3>
              
              <div className="grid gap-3">
                {[
                  {
                    icon: BookOpen,
                    title: "Formation certifiante",
                    description: "Obtenez une certification PMP ou PRINCE2 pour renforcer vos compétences"
                  },
                  {
                    icon: Users,
                    title: "Expérience terrain",
                    description: "Participez à des projets plus complexes pour développer votre expertise"
                  },
                  {
                    icon: TrendingUp,
                    title: "Accompagnement MIGSO",
                    description: "Bénéficiez de notre programme de mentoring pour accélérer votre progression"
                  },
                  {
                    icon: Heart,
                    title: "Réseau professionnel",
                    description: "Rejoignez nos événements pour élargir votre réseau PMO"
                  }
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg"
                    >
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">{item.title}</h4>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Email and Consent */}
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold">Restons en contact</h3>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email de contact</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="gdpr"
                    checked={gdprConsent}
                    onCheckedChange={(checked) => setGdprConsent(!!checked)}
                    required
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="gdpr" className="text-sm font-medium">
                      Consentement RGPD *
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      J'accepte le traitement de mes données pour recevoir mes recommandations et être accompagné par MIGSO.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="marketing"
                    checked={dataProcessingConsent}
                    onCheckedChange={(checked) => setDataProcessingConsent(!!checked)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="marketing" className="text-sm font-medium">
                      Programme d'accompagnement
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      J'accepte de recevoir des informations sur les formations et opportunités de développement.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  <span>Vos données sont sécurisées et conformes au RGPD</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full btn-hero py-4 text-lg"
            >
              {isSubmitting ? (
                "Soumission en cours..."
              ) : (
                <span className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Recevoir mon plan de développement
                </span>
              )}
            </Button>
            
            <p className="text-center text-xs text-muted-foreground">
              Vous recevrez un plan de développement personnalisé sous 48h
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default NegativeConclusion;