import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Star, Award, Mail, FileText } from 'lucide-react';

const PositiveConclusion = () => {
  const { sessionData, updateSessionData, clearSession } = useSession();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [dataProcessingConsent, setDataProcessingConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Pre-fill email if available from personal info
    if (sessionData.personalInfo?.email) {
      setEmail(sessionData.personalInfo.email);
    }
  }, [sessionData.personalInfo]);

  const mockScore = 78; // This will be calculated by AI later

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
      // Update session with final consent data
      updateSessionData('gdprConsent', {
        email,
        gdprAccepted: gdprConsent,
        dataProcessingConsent,
        completedAt: new Date().toISOString()
      });

      // TODO: Submit to Supabase here
      // const finalData = { ...sessionData, email, gdprConsent, dataProcessingConsent };
      // await supabase.from('profiles').insert(finalData);

      toast({
        title: "Évaluation soumise avec succès !",
        description: "Vous recevrez vos résultats par email sous 24h."
      });

      // Clear session after successful submission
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
              className="mx-auto w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mb-4"
            >
              <CheckCircle className="w-8 h-8 text-success" />
            </motion.div>
            
            <CardTitle className="text-3xl text-gradient-primary">
              Félicitations ! 🎉
            </CardTitle>
            <CardDescription className="text-lg">
              Votre profil PMO présente un excellent potentiel
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Score Display */}
            <div className="text-center space-y-4">
              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Star className="w-5 h-5 text-warning" />
                  <span className="text-sm font-medium text-muted-foreground">Score PMO</span>
                </div>
                <div className="text-4xl font-bold text-gradient-primary">{mockScore}/100</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Profil très attractif pour nos missions premium
                </p>
              </div>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Ce que cela signifie pour vous :
              </h3>
              
              <div className="grid gap-3">
                {[
                  "Accès prioritaire aux missions MIGSO premium",
                  "Mise en relation directe avec nos clients partenaires",
                  "Support personnalisé de nos consultants RH",
                  "Participation aux événements réseau MIGSO"
                ].map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-3 p-3 bg-success/5 rounded-lg"
                  >
                    <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                    <span className="text-sm">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Email and Consent */}
            <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold">Finaliser votre candidature</h3>
              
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
                      J'accepte le traitement de mes données pour recevoir mes résultats et être contacté par MIGSO.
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
                      Communications marketing
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      J'accepte de recevoir des informations sur les opportunités et actualités MIGSO.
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
                  Recevoir mes résultats détaillés
                </span>
              )}
            </Button>
            
            <p className="text-center text-xs text-muted-foreground">
              Vous recevrez un rapport détaillé sous 24h avec vos recommandations personnalisées
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default PositiveConclusion;