import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, GraduationCap, Briefcase, Settings, Globe } from 'lucide-react';

const methodologies = [
  'Agile/Scrum',
  'Waterfall',
  'PRINCE2',
  'SAFe',
  'Kanban',
  'Lean',
  'Hybride'
];

const tools = [
  'Microsoft Project',
  'Jira',
  'Confluence',
  'Trello',
  'Monday.com',
  'Asana',
  'Smartsheet',
  'Azure DevOps',
  'Clarity'
];

const QualificationsInfo = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Diplômes
    diplomaTitle: '',
    diplomaSchool: '',
    diplomaYear: '',
    educationField: '',
    
    // Expérience
    recentMissions: '',
    careerChanges: '',
    
    // Méthodologies
    selectedMethodologies: [] as string[],
    
    // Outils
    selectedTools: [] as string[],
    customTools: [] as string[],
    
    // Langues
    englishLevel: '',
    englishCertification: '',
    englishDetails: ''
  });

  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Load existing data and pre-fill from CV analysis
  useEffect(() => {
    if (sessionData.qualifications) {
      setFormData(sessionData.qualifications);
    } else if (sessionData.cvAnalysis) {
      // Pre-fill from CV analysis
      const cvData = sessionData.cvAnalysis;
      
      // Helper function to extract value from complex objects
      const extractValue = (obj: any) => {
        if (obj === null || obj === undefined) return '';
        if (typeof obj === 'string') return obj;
        if (typeof obj === 'number') return obj.toString();
        if (obj._type === 'MaxDepthReached') return obj.value || '';
        return obj;
      };
      
      const preFillData = {
        // Formation data - essayer plusieurs sources possibles
        diplomaTitle: extractValue(cvData.diplomaTitle) || extractValue(cvData.qualifications?.diplomaTitle) || '',
        diplomaSchool: extractValue(cvData.diplomaSchool) || extractValue(cvData.qualifications?.diplomaSchool) || '',
        diplomaYear: extractValue(cvData.diplomaYear) || extractValue(cvData.qualifications?.diplomaYear) || '',
        educationField: extractValue(cvData.educationField) || extractValue(cvData.qualifications?.educationField) || '',
        
        // Experience data
        recentMissions: cvData.professionalExperience?.recentMissions || '',
        careerChanges: cvData.professionalExperience?.careerProgression || '',
        
        // Pre-select methodologies detected in CV
        selectedMethodologies: cvData.methodologies || [],
        
        // Pre-select tools detected in CV
        selectedTools: cvData.tools ? cvData.tools.filter(tool => tools.includes(tool)) : [],
        customTools: cvData.tools ? cvData.tools.filter(tool => !tools.includes(tool)) : [],
        
        // Languages
        englishLevel: extractValue(cvData.englishLevel) || extractValue(cvData.qualifications?.languages?.english) || '',
        englishCertification: extractValue(cvData.englishCertification) || 
          (cvData.qualifications?.certifications?.find(cert => {
            const certStr = extractValue(cert).toLowerCase();
            return certStr.includes('toeic') || certStr.includes('toefl') || certStr.includes('cambridge');
          }) || ''),
        englishDetails: extractValue(cvData.englishDetails) || 
          (cvData.qualifications?.languages?.other?.length ? 
            `Autres langues: ${cvData.qualifications.languages.other.map(extractValue).join(', ')}` : '')
      };
      
      setFormData(preFillData);
      
      // Show toast about pre-filled data
      const hasFormationData = preFillData.diplomaTitle || preFillData.diplomaSchool || preFillData.diplomaYear || preFillData.educationField;
      const hasExperienceData = preFillData.recentMissions || preFillData.careerChanges;
      const hasMethodologies = preFillData.selectedMethodologies.length > 0;
      const hasTools = preFillData.selectedTools.length > 0 || preFillData.customTools.length > 0;
      
      if (hasFormationData || hasExperienceData || hasMethodologies || hasTools) {
        let message = "Données pré-remplies automatiquement : ";
        const parts = [];
        if (hasFormationData) parts.push("formation");
        if (hasExperienceData) parts.push("expérience");
        if (hasMethodologies) parts.push("méthodologies");
        if (hasTools) parts.push("outils");
        message += parts.join(", ");
        
        toast({
          title: "Informations détectées",
          description: message + ". Vérifiez et complétez si nécessaire."
        });
      }
    }
  }, [sessionData.qualifications, sessionData.cvAnalysis, toast]);

  // Function to filter companies to only show those from the last 3 years
  const getRecentCompanies = () => {
    if (!sessionData.cvAnalysis?.professionalExperience?.companies) return [];
    
    const currentYear = new Date().getFullYear();
    const threeYearsAgo = currentYear - 3;
    
    // Helper function to extract value from complex objects
    const extractValue = (obj: any) => {
      if (obj === null || obj === undefined) return '';
      if (typeof obj === 'string') return obj;
      if (typeof obj === 'number') return obj.toString();
      if (obj._type === 'MaxDepthReached') return obj.value || '';
      return obj;
    };
    
    return sessionData.cvAnalysis.professionalExperience.companies.filter((company: any) => {
      const periodStr = extractValue(company.period);
      if (!periodStr) return false;
      
      // Extract year from period string (e.g., "2021-2024", "2022-présent")
      const yearMatch = periodStr.toLowerCase().match(/(\d{4})/g);
      
      if (!yearMatch) return false;
      
      // Get the latest year mentioned
      const latestYear = Math.max(...yearMatch.map(Number));
      
      return latestYear >= threeYearsAgo;
    }).map(company => ({
      ...company,
      name: extractValue(company.name),
      position: extractValue(company.position),
      period: extractValue(company.period),
      missions: extractValue(company.missions)
    }));
  };


  const handleMethodologyChange = (methodology: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      selectedMethodologies: checked
        ? [...prev.selectedMethodologies, methodology]
        : prev.selectedMethodologies.filter(m => m !== methodology)
    }));
  };

  const handleToolChange = (tool: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      selectedTools: checked
        ? [...prev.selectedTools, tool]
        : prev.selectedTools.filter(t => t !== tool)
    }));
  };

  const addCustomTool = () => {
    const newTool = prompt('Quel outil souhaitez-vous ajouter ?');
    if (newTool && !formData.customTools.includes(newTool)) {
      setFormData(prev => ({
        ...prev,
        customTools: [...prev.customTools, newTool]
      }));
    }
  };

  const removeCustomTool = (tool: string) => {
    setFormData(prev => ({
      ...prev,
      customTools: prev.customTools.filter(t => t !== tool)
    }));
  };

  const handleContinue = () => {
    updateSessionData('qualifications', formData);
    
    toast({
      title: "Qualifications sauvegardées",
      description: "Vos qualifications ont été enregistrées avec succès."
    });
    
    navigate('/sectors-info');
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
            <h1 className="text-3xl font-bold text-gradient-primary mb-2">
              Qualifications et Expérience
            </h1>
            <p className="text-muted-foreground">
              Étape 2/6 - Renseignez votre formation et votre expérience professionnelle
            </p>
            <div className="mt-4 w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full w-2/6 transition-all duration-300"></div>
            </div>
          </div>

          <div className="space-y-8">
            {/* Formation */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Formation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="diplomaTitle">Intitulé du diplôme</Label>
                    <Input
                      id="diplomaTitle"
                      value={formData.diplomaTitle}
                      onChange={(e) => setFormData(prev => ({ ...prev, diplomaTitle: e.target.value }))}
                      placeholder="Master en Management de Projet"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="diplomaSchool">École/Université</Label>
                    <Input
                      id="diplomaSchool"
                      value={formData.diplomaSchool}
                      onChange={(e) => setFormData(prev => ({ ...prev, diplomaSchool: e.target.value }))}
                      placeholder="Nom de l'établissement"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="diplomaYear">Année d'obtention</Label>
                    <Input
                      id="diplomaYear"
                      value={formData.diplomaYear}
                      onChange={(e) => setFormData(prev => ({ ...prev, diplomaYear: e.target.value }))}
                      placeholder="2020"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="educationField">Domaine d'étude</Label>
                    <Input
                      id="educationField"
                      value={formData.educationField}
                      onChange={(e) => setFormData(prev => ({ ...prev, educationField: e.target.value }))}
                      placeholder="Management, Ingénierie..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expérience */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Expérience Professionnelle
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Smart experience section based on CV analysis */}
                {(() => {
                  const recentCompanies = getRecentCompanies();
                  return recentCompanies.length > 0 ? (
                    <div className="space-y-4">
                      <div className="bg-muted/50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Expériences récentes détectées</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          Entreprises des 3 dernières années - complétez les informations si nécessaire
                        </p>
                        <div className="space-y-4">
                          {recentCompanies.map((company: any, index: number) => (
                            <div key={index} className="border rounded-lg p-3 bg-background">
                              <div className="flex justify-between items-start mb-2">
                                <h5 className="font-medium">{company.name}</h5>
                                <span className="text-sm text-muted-foreground">{company.period}</span>
                              </div>
                              <div className="space-y-2">
                                <div>
                                  <Label className="text-sm">Poste occupé</Label>
                                  <p className="text-sm font-medium">{company.position}</p>
                                </div>
                                <div>
                                  <Label className="text-sm">Missions principales</Label>
                                  <Textarea
                                    value={company.missions || ''}
                                    onChange={(e) => {
                                      const updatedCompanies = [...sessionData.cvAnalysis.professionalExperience.companies];
                                      updatedCompanies[index] = { ...company, missions: e.target.value };
                                      updateSessionData('cvAnalysis', {
                                        ...sessionData.cvAnalysis,
                                        professionalExperience: {
                                          ...sessionData.cvAnalysis.professionalExperience,
                                          companies: updatedCompanies
                                        }
                                      });
                                    }}
                                    placeholder="Décrivez vos missions et responsabilités..."
                                    rows={2}
                                    className="mt-1"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="recentMissions">Missions récentes (3 dernières années)</Label>
                        <Textarea
                          id="recentMissions"
                          value={formData.recentMissions}
                          onChange={(e) => setFormData(prev => ({ ...prev, recentMissions: e.target.value }))}
                          placeholder="Décrivez brièvement vos missions les plus récentes..."
                          rows={4}
                        />
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-2">
                  <Label htmlFor="careerChanges">Évolutions de carrière</Label>
                  <Textarea
                    id="careerChanges"
                    value={formData.careerChanges}
                    onChange={(e) => setFormData(prev => ({ ...prev, careerChanges: e.target.value }))}
                    placeholder="Décrivez votre évolution professionnelle..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Méthodologies */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Méthodologies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {methodologies.map((methodology) => (
                    <div key={methodology} className="flex items-center space-x-2">
                      <Checkbox
                        id={methodology}
                        checked={formData.selectedMethodologies.includes(methodology)}
                        onCheckedChange={(checked) => handleMethodologyChange(methodology, !!checked)}
                      />
                      <Label htmlFor={methodology} className="text-sm">
                        {methodology}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Outils */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle>Outils maîtrisés</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {tools.map((tool) => (
                    <div key={tool} className="flex items-center space-x-2">
                      <Checkbox
                        id={tool}
                        checked={formData.selectedTools.includes(tool)}
                        onCheckedChange={(checked) => handleToolChange(tool, !!checked)}
                      />
                      <Label htmlFor={tool} className="text-sm">
                        {tool}
                      </Label>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-3">
                    <Label>Autres outils</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addCustomTool}>
                      Ajouter
                    </Button>
                  </div>
                  
                  {formData.customTools.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.customTools.map((tool, index) => (
                        <div key={index} className="flex items-center gap-1 bg-muted px-3 py-1 rounded-full text-sm">
                          {tool}
                          <button
                            type="button"
                            onClick={() => removeCustomTool(tool)}
                            className="ml-1 text-muted-foreground hover:text-destructive"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Langues */}
            <Card className="card-elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Langues
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="englishLevel">Niveau d'anglais</Label>
                    <Select value={formData.englishLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, englishLevel: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner votre niveau" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="debutant">Débutant (A1-A2)</SelectItem>
                        <SelectItem value="intermediaire">Intermédiaire (B1-B2)</SelectItem>
                        <SelectItem value="avance">Avancé (C1-C2)</SelectItem>
                        <SelectItem value="natif">Natif/Bilingue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="englishCertification">Certification anglais</Label>
                    <Input
                      id="englishCertification"
                      value={formData.englishCertification}
                      onChange={(e) => setFormData(prev => ({ ...prev, englishCertification: e.target.value }))}
                      placeholder="TOEIC, TOEFL, Cambridge..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="englishDetails">Précisions sur votre niveau</Label>
                  <Textarea
                    id="englishDetails"
                    value={formData.englishDetails}
                    onChange={(e) => setFormData(prev => ({ ...prev, englishDetails: e.target.value }))}
                    placeholder="Contexte d'utilisation de l'anglais..."
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => {
                  updateSessionData('qualifications', formData);
                  navigate('/personal-info');
                }}
              >
                Retour
              </Button>
              
              <Button 
                onClick={handleContinue}
                className="btn-hero"
              >
                Continuer
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QualificationsInfo;