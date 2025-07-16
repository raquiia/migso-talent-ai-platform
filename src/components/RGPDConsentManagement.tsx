import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, Info, User, Mail, Database, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface RGPDConsentManagementProps {
  currentConsent: boolean;
  onConsentUpdate: (consent: boolean) => void;
  candidateId?: string;
}

export const RGPDConsentManagement = ({ currentConsent, onConsentUpdate, candidateId }: RGPDConsentManagementProps) => {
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
            gdpr_accepted: tempConsent,
            gdpr_accepted_date: tempConsent ? new Date().toISOString() : null,
            data_processing_consent: tempConsent,
            data_retention_consent: tempConsent,
          })
          .eq('id', candidateId);
          
        if (error) {
          console.error('Erreur mise à jour consentement RGPD:', error);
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
        title: tempConsent ? "Consentement accordé" : "Consentement retiré",
        description: tempConsent 
          ? "Vos préférences RGPD ont été mises à jour avec succès."
          : "Votre consentement RGPD a été retiré. Certaines fonctionnalités peuvent être limitées."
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

  const rights = [
    { icon: User, title: "Droit d'accès", description: "Consulter vos données personnelles" },
    { icon: Mail, title: "Droit de rectification", description: "Corriger vos informations" },
    { icon: Database, title: "Droit à l'effacement", description: "Supprimer vos données" },
    { icon: Lock, title: "Droit à la portabilité", description: "Récupérer vos données" }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <ShieldCheck className="w-4 h-4 mr-2" />
          Gérer mon consentement RGPD
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Gestion du consentement RGPD
          </DialogTitle>
          <DialogDescription>
            Gérez vos préférences de confidentialité et vos droits concernant vos données personnelles.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informations sur le traitement */}
          <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  Traitement de vos données
                </h4>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  MI-GSO | PCUBED traite vos données pour l'évaluation de votre candidature, 
                  la communication des résultats et la proposition d'opportunités professionnelles.
                </p>
              </div>
            </div>
          </div>

          {/* Vos droits */}
          <div>
            <h4 className="font-semibold mb-4">Vos droits RGPD</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {rights.map((right, index) => {
                const Icon = right.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg"
                  >
                    <Icon className="w-4 h-4 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium text-sm">{right.title}</div>
                      <div className="text-xs text-muted-foreground">{right.description}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Consentement */}
          <div className="border-t pt-4">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="rgpd-consent"
                checked={tempConsent}
                onCheckedChange={(checked) => setTempConsent(!!checked)}
              />
              <div className="grid gap-1.5 leading-none">
                <Label htmlFor="rgpd-consent" className="font-medium">
                  J'accepte le traitement de mes données personnelles
                </Label>
                <p className="text-sm text-muted-foreground">
                  En accordant ce consentement, vous acceptez que MI-GSO | PCUBED traite vos données 
                  pour l'évaluation de votre candidature et vous contacte concernant des opportunités professionnelles.
                </p>
              </div>
            </div>
          </div>

          {/* Contact DPO */}
          <div className="bg-muted/30 rounded-lg p-4">
            <h5 className="font-medium mb-2">Contact du Délégué à la Protection des Données</h5>
            <p className="text-sm text-muted-foreground">
              Pour exercer vos droits ou pour toute question relative au traitement de vos données :
            </p>
            <p className="text-sm font-medium mt-1">dpo@migso-pcubed.com</p>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave}>
              Sauvegarder mes préférences
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};