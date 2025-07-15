import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, Settings, DollarSign, Users, Globe, Wifi, MessageCircle, Award } from 'lucide-react';

const PMOExperience = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    projectMethodology: '',
    largestProjectBudget: '',
    teamSizeManaged: '',
    internationalExperience: '',
    remoteTeamExperience: '',
    stakeholderCommunicationFrequency: '',
    certificationPmp: false,
    certificationPrince2: false,
    certificationOther: ''
  });

  useEffect(() => {
    if (sessionData.pmoExperience) {
      setFormData(sessionData.pmoExperience);
    }
  }, [sessionData.pmoExperience]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCertificationChange = (type: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [type]: checked
    }));
  };

  const handleContinue = () => {
    const requiredFields = ['projectMethodology', 'internationalExperience', 'remoteTeamExperience'];
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    updateSessionData('pmoExperience', formData);
    navigate('/pmo-case-study');
  };

  const handleBack = () => {
    updateSessionData('pmoExperience', formData);
    navigate('/pmo-skills');
  };

  const formatBudget = (budget: string) => {
    const numBudget = parseFloat(budget);
    if (isNaN(numBudget)) return budget;
    if (numBudget >= 1000000) return `${(numBudget / 1000000).toFixed(1)}M€`;
    if (numBudget >= 1000) return `${(numBudget / 1000).toFixed(0)}k€`;
    return `${numBudget}€`;
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gradient-primary mb-2">
                  Expérience PMO
                </h1>
                <p className="text-muted-foreground">
                  Étape 5/7 - Partagez votre expérience concrète en gestion de projet
                </p>
              </div>
            </div>
            <Progress value={71} className="h-2 mb-4" />
          </div>

          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">
                Détails de votre expérience
              </CardTitle>
              <CardDescription>
                Ces informations nous aident à mieux comprendre votre profil PMO
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Project Methodology */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Settings className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label htmlFor="methodology" className="text-base font-medium">
                      Méthodologie préférée *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Quelle approche utilisez-vous principalement ?
                    </p>
                  </div>
                </div>
                <Select onValueChange={(value) => handleInputChange('projectMethodology', value)} value={formData.projectMethodology}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisissez votre méthodologie préférée" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="agile">Agile / Scrum</SelectItem>
                    <SelectItem value="waterfall">Waterfall / Cascade</SelectItem>
                    <SelectItem value="hybrid">Hybride</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Budget Experience */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label htmlFor="budget" className="text-base font-medium">
                      Plus grand budget géré (€)
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Montant du plus important projet que vous avez géré
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id="budget"
                    type="number"
                    placeholder="Ex: 500000"
                    value={formData.largestProjectBudget}
                    onChange={(e) => handleInputChange('largestProjectBudget', e.target.value)}
                    className="flex-1"
                  />
                  {formData.largestProjectBudget && (
                    <Badge variant="outline">
                      {formatBudget(formData.largestProjectBudget)}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Team Size */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label htmlFor="teamSize" className="text-base font-medium">
                      Taille d'équipe maximum gérée
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Nombre maximum de personnes dans une équipe projet
                    </p>
                  </div>
                </div>
                <Input
                  id="teamSize"
                  type="number"
                  placeholder="Ex: 15"
                  value={formData.teamSizeManaged}
                  onChange={(e) => handleInputChange('teamSizeManaged', e.target.value)}
                  className="w-full"
                />
              </div>

              {/* International Experience */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Globe className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-base font-medium">
                      Expérience internationale *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Avez-vous géré des projets avec des équipes internationales ?
                    </p>
                  </div>
                </div>
                <Select onValueChange={(value) => handleInputChange('internationalExperience', value)} value={formData.internationalExperience}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionnez votre expérience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Oui, j'ai une expérience internationale</SelectItem>
                    <SelectItem value="false">Non, uniquement en local</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Remote Team Experience */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Wifi className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-base font-medium">
                      Expérience équipes remote *
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Avez-vous géré des équipes en télétravail/distanciel ?
                    </p>
                  </div>
                </div>
                <Select onValueChange={(value) => handleInputChange('remoteTeamExperience', value)} value={formData.remoteTeamExperience}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionnez votre expérience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Oui, j'ai géré des équipes remote</SelectItem>
                    <SelectItem value="false">Non, uniquement en présentiel</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stakeholder Communication */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-base font-medium">
                      Communication stakeholders
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Fréquence habituelle de communication avec les parties prenantes
                    </p>
                  </div>
                </div>
                <Select onValueChange={(value) => handleInputChange('stakeholderCommunicationFrequency', value)} value={formData.stakeholderCommunicationFrequency}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionnez la fréquence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Quotidienne</SelectItem>
                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                    <SelectItem value="bi_weekly">Bi-hebdomadaire</SelectItem>
                    <SelectItem value="monthly">Mensuelle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Certifications */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Award className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-base font-medium">
                      Certifications PMO
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Sélectionnez vos certifications en gestion de projet
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3 ml-13">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="pmp"
                      checked={formData.certificationPmp}
                      onChange={(e) => handleCertificationChange('certificationPmp', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <Label htmlFor="pmp" className="text-sm font-medium">
                      PMP (Project Management Professional)
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="prince2"
                      checked={formData.certificationPrince2}
                      onChange={(e) => handleCertificationChange('certificationPrince2', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <Label htmlFor="prince2" className="text-sm font-medium">
                      PRINCE2
                    </Label>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="otherCert" className="text-sm font-medium">
                      Autres certifications
                    </Label>
                    <Input
                      id="otherCert"
                      placeholder="Ex: PMI-ACP, Scrum Master, etc."
                      value={formData.certificationOther}
                      onChange={(e) => handleInputChange('certificationOther', e.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Précédent
                </Button>

                <Button
                  onClick={handleContinue}
                  className="btn-hero flex items-center gap-2"
                >
                  Continuer
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default PMOExperience;