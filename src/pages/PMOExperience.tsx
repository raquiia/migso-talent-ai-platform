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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, Settings, DollarSign, Users, Globe, Wifi, MessageCircle, Award, ChevronDown, ChevronRight } from 'lucide-react';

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
    certificationOther: '',
    // New screening questions
    hasTeamExperience: '',
    hasBudgetExperience: '',
    hasProjectExperience: ''
  });

  const [openSections, setOpenSections] = useState({
    methodology: true,
    budget: false,
    team: false,
    communication: false,
    certifications: false
  });

  useEffect(() => {
    if (sessionData.pmoExperience) {
      setFormData(sessionData.pmoExperience);
    }
  }, [sessionData.pmoExperience]);

  // Auto-open sections based on form data
  useEffect(() => {
    const hasTeamExp = formData.hasTeamExperience === 'yes';
    const hasBudgetExp = formData.hasBudgetExperience === 'yes';
    const hasProjectExp = formData.hasProjectExperience && formData.hasProjectExperience !== 'none';
    
    setOpenSections(prev => ({
      ...prev,
      budget: hasBudgetExp || prev.budget,
      team: hasTeamExp || prev.team,
      communication: hasProjectExp || prev.communication
    }));
  }, [formData.hasTeamExperience, formData.hasBudgetExperience, formData.hasProjectExperience]);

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
    const requiredFields = ['hasProjectExperience'];
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    // Additional validation based on screening questions
    if (formData.hasProjectExperience && formData.hasProjectExperience !== 'none') {
      if (!formData.projectMethodology) {
        missingFields.push('projectMethodology');
      }
    }
    
    if (formData.hasTeamExperience === 'yes') {
      if (!formData.internationalExperience) {
        missingFields.push('internationalExperience');
      }
      if (!formData.remoteTeamExperience) {
        missingFields.push('remoteTeamExperience');
      }
    }
    
    if (missingFields.length > 0) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires pour continuer.",
        variant: "destructive"
      });
      
      // Auto-open sections with missing fields
      setOpenSections(prev => ({
        ...prev,
        methodology: missingFields.includes('hasProjectExperience') || missingFields.includes('projectMethodology'),
        team: missingFields.includes('internationalExperience') || missingFields.includes('remoteTeamExperience')
      }));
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

            <CardContent className="space-y-6">
              {/* Section 1: General Experience & Methodology */}
              <Collapsible 
                open={openSections.methodology} 
                onOpenChange={(open) => setOpenSections(prev => ({ ...prev, methodology: open }))}
              >
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Settings className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold">Expérience générale</h3>
                      <p className="text-sm text-muted-foreground">
                        Méthodologie et approche projets
                      </p>
                    </div>
                    {openSections.methodology ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="hasProjectExp" className="text-base font-medium">
                      Avez-vous déjà participé à des projets en tant que PMO ou chef de projet ? *
                    </Label>
                    <Select onValueChange={(value) => handleInputChange('hasProjectExperience', value)} value={formData.hasProjectExperience}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sélectionnez votre niveau d'expérience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="senior">Oui, j'ai une expérience significative (5+ ans)</SelectItem>
                        <SelectItem value="intermediate">Oui, j'ai une expérience modérée (2-5 ans)</SelectItem>
                        <SelectItem value="junior">Oui, mais je débute (moins de 2 ans)</SelectItem>
                        <SelectItem value="none">Non, je n'ai pas d'expérience directe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.hasProjectExperience && formData.hasProjectExperience !== 'none' && (
                    <div className="space-y-3">
                      <Label htmlFor="methodology" className="text-base font-medium">
                        Méthodologie préférée *
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Quelle approche utilisez-vous principalement ?
                      </p>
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
                  )}
                </CollapsibleContent>
              </Collapsible>

              {/* Section 2: Budget Experience */}
              <Collapsible 
                open={openSections.budget} 
                onOpenChange={(open) => setOpenSections(prev => ({ ...prev, budget: open }))}
              >
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold">Gestion budgétaire</h3>
                      <p className="text-sm text-muted-foreground">
                        Expérience en gestion de budgets projets
                      </p>
                    </div>
                    {openSections.budget ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 space-y-6">
                  <div className="space-y-3">
                    <Label className="text-base font-medium">
                      Avez-vous déjà géré des budgets de projets ?
                    </Label>
                    <Select onValueChange={(value) => handleInputChange('hasBudgetExperience', value)} value={formData.hasBudgetExperience}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sélectionnez votre expérience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Oui, j'ai géré des budgets projets</SelectItem>
                        <SelectItem value="no">Non, je n'ai pas d'expérience budgétaire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.hasBudgetExperience === 'yes' && (
                    <div className="space-y-3">
                      <Label htmlFor="budget" className="text-base font-medium">
                        Plus grand budget géré (€)
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Montant du plus important projet que vous avez géré
                      </p>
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
                  )}
                </CollapsibleContent>
              </Collapsible>

              {/* Section 3: Team Management */}
              <Collapsible 
                open={openSections.team} 
                onOpenChange={(open) => setOpenSections(prev => ({ ...prev, team: open }))}
              >
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold">Gestion d'équipe</h3>
                      <p className="text-sm text-muted-foreground">
                        Expérience en management d'équipes
                      </p>
                    </div>
                    {openSections.team ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 space-y-6">
                  <div className="space-y-3">
                    <Label className="text-base font-medium">
                      Avez-vous déjà géré des équipes projet ?
                    </Label>
                    <Select onValueChange={(value) => handleInputChange('hasTeamExperience', value)} value={formData.hasTeamExperience}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sélectionnez votre expérience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Oui, j'ai géré des équipes</SelectItem>
                        <SelectItem value="no">Non, je n'ai pas d'expérience en management</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.hasTeamExperience === 'yes' && (
                    <>
                      <div className="space-y-3">
                        <Label htmlFor="teamSize" className="text-base font-medium">
                          Taille d'équipe maximum gérée
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Nombre maximum de personnes dans une équipe projet
                        </p>
                        <Select onValueChange={(value) => handleInputChange('teamSizeManaged', value)} value={formData.teamSizeManaged}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Sélectionnez la taille d'équipe" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-3">1-3 personnes</SelectItem>
                            <SelectItem value="4-7">4-7 personnes</SelectItem>
                            <SelectItem value="8-15">8-15 personnes</SelectItem>
                            <SelectItem value="16-30">16-30 personnes</SelectItem>
                            <SelectItem value="30+">Plus de 30 personnes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-base font-medium">
                          Expérience internationale *
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Avez-vous géré des projets avec des équipes internationales ?
                        </p>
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

                      <div className="space-y-3">
                        <Label className="text-base font-medium">
                          Expérience équipes remote *
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Avez-vous géré des équipes en télétravail/distanciel ?
                        </p>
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
                    </>
                  )}
                </CollapsibleContent>
              </Collapsible>

              {/* Section 4: Communication & Certifications */}
              <Collapsible 
                open={openSections.communication} 
                onOpenChange={(open) => setOpenSections(prev => ({ ...prev, communication: open }))}
              >
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="text-base font-semibold">Communication & Certifications</h3>
                      <p className="text-sm text-muted-foreground">
                        Stakeholders et qualifications
                      </p>
                    </div>
                    {openSections.communication ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 space-y-6">
                  <div className="space-y-3">
                    <Label className="text-base font-medium">
                      Communication stakeholders
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Fréquence habituelle de communication avec les parties prenantes
                    </p>
                    <Select onValueChange={(value) => handleInputChange('stakeholderCommunicationFrequency', value)} value={formData.stakeholderCommunicationFrequency}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sélectionnez la fréquence" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Quotidienne</SelectItem>
                        <SelectItem value="weekly">Hebdomadaire</SelectItem>
                        <SelectItem value="bi_weekly">Bi-hebdomadaire</SelectItem>
                        <SelectItem value="monthly">Mensuelle</SelectItem>
                        <SelectItem value="none">Pas d'expérience stakeholder</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-base font-medium">
                        Certifications PMO
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Sélectionnez vos certifications en gestion de projet
                      </p>
                    </div>
                    
                    <div className="space-y-3">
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
                </CollapsibleContent>
              </Collapsible>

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