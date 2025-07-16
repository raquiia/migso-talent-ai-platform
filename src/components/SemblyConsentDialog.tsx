import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { MessageSquare, Mic, Shield, Clock, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface SemblyConsentDialogProps {
  currentConsent: boolean;
  onConsentUpdate: (consent: boolean) => void;
  candidateId?: string;
}

export const SemblyConsentDialog = ({ currentConsent, onConsentUpdate, candidateId }: SemblyConsentDialogProps) => {
  const [tempConsent, setTempConsent] = useState(currentConsent);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    try {
      // Sauvegarder en base de données si on a un ID candidat
      if (candidateId) {
        const { error } = await supabase
          .from('profiles')
          .update({
            sembly_consent: tempConsent,
            sembly_consent_date: tempConsent ? new Date().toISOString() : null,
          })
          .eq('id', candidateId);
          
        if (error) {
          console.error('Erreur mise à jour consentement Sembly:', error);
          toast({
            title: "Erreur",
            description: "Impossible de sauvegarder vos préférences. Veuillez réessayer.",
            variant: "destructive"
          });
          return;
        }
      }
      
      // Mettre à jour l'état local
      onConsentUpdate(tempConsent);
      setIsOpen(false);
      toast({
        title: tempConsent ? "Consentement Sembly accordé" : "Consentement Sembly retiré",
        description: tempConsent 
          ? "Vos entretiens Teams pourront être transcrits automatiquement."
          : "La transcription automatique ne sera pas disponible pour vos entretiens."
      });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde.",
        variant: "destructive"
      });
    }
  };

  const features = [
    { icon: Mic, title: "Transcription automatique", description: "Enregistrement et transcription de vos entretiens Teams" },
    { icon: Clock, title: "Gain de temps", description: "Planification d'entretien plus rapide et efficace" },
    { icon: Shield, title: "Sécurité", description: "Données chiffrées et conformes aux standards de sécurité" },
    { icon: CheckCircle, title: "Précision", description: "Analyse IA pour une évaluation plus précise" }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <MessageSquare className="w-4 h-4 mr-2" />
          Gérer Sembly AI
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Consentement Sembly AI
          </DialogTitle>
          <DialogDescription>
            Sembly AI améliore votre expérience d'entretien en transcrivant automatiquement vos échanges Teams.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Qu'est-ce que Sembly */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg p-4">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" />
              Qu'est-ce que Sembly AI ?
            </h4>
            <p className="text-sm text-muted-foreground">
              Sembly AI est un assistant intelligent qui se connecte à vos réunions Microsoft Teams 
              pour les transcrire automatiquement et faciliter l'analyse de votre entretien.
            </p>
          </div>

          {/* Avantages */}
          <div>
            <h4 className="font-semibold mb-4">Avantages de Sembly AI</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                    <Icon className="w-4 h-4 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium text-sm">{feature.title}</div>
                      <div className="text-xs text-muted-foreground">{feature.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Comment ça marche */}
          <div className="bg-amber-50 dark:bg-amber-950/20 rounded-lg p-4">
            <h5 className="font-medium text-amber-900 dark:text-amber-100 mb-2">
              Comment ça fonctionne ?
            </h5>
            <ol className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
              <li>1. Sembly rejoint automatiquement votre réunion Teams</li>
              <li>2. L'outil transcrit et analyse votre entretien en temps réel</li>
              <li>3. Un rapport d'analyse est généré pour nos équipes RH</li>
              <li>4. Vos données sont supprimées après traitement</li>
            </ol>
          </div>

          {/* Consentement */}
          <div className="border-t pt-4">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="sembly-consent"
                checked={tempConsent}
                onCheckedChange={(checked) => setTempConsent(!!checked)}
              />
              <div className="grid gap-1.5 leading-none">
                <Label htmlFor="sembly-consent" className="font-medium">
                  J'accepte l'utilisation de Sembly AI pour mes entretiens
                </Label>
                <p className="text-sm text-muted-foreground">
                  En acceptant, vous autorisez Sembly AI à rejoindre et transcrire vos entretiens Teams 
                  pour une évaluation plus efficace de votre candidature.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave}>
              Confirmer mes préférences
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};