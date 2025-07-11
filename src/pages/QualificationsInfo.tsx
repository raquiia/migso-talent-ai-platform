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
import { Progress } from '@/components/ui/progress';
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
    englishCertificationScore: '',
    englishDetails: ''
  });

  // English certification options with scoring systems
  const englishCertifications = [
    {
      id: 'none',
      name: 'Aucune certification',
      description: '',
      scoreRequired: false
    },
    {
      id: 'toeic',
      name: 'TOEIC',
      description: 'Test of English for International Communication',
      scoreRequired: true,
      minScore: 10,
      maxScore: 990,
      levels: [
        { min: 805, max: 990, level: 'C1-C2 (Professionnel supérieur)', color: 'text-green-600' },
        { min: 605, max: 804, level: 'B2 (Professionnel)', color: 'text-blue-600' },
        { min: 405, max: 604, level: 'B1 (Intermédiaire avancé)', color: 'text-orange-600' },
        { min: 255, max: 404, level: 'A2 (Intermédiaire)', color: 'text-yellow-600' },
        { min: 10, max: 254, level: 'A1 (Débutant)', color: 'text-red-600' }
      ]
    },
    {
      id: 'toefl',
      name: 'TOEFL iBT',
      description: 'Test of English as a Foreign Language',
      scoreRequired: true,
      minScore: 0,
      maxScore: 120,
      levels: [
        { min: 95, max: 120, level: 'C1-C2 (Avancé)', color: 'text-green-600' },
        { min: 72, max: 94, level: 'B2 (Intermédiaire supérieur)', color: 'text-blue-600' },
        { min: 42, max: 71, level: 'B1 (Intermédiaire)', color: 'text-orange-600' },
        { min: 0, max: 41, level: 'A1-A2 (Débutant)', color: 'text-red-600' }
      ]
    },
    {
      id: 'ielts',
      name: 'IELTS',
      description: 'International English Language Testing System',
      scoreRequired: true,
      minScore: 1,
      maxScore: 9,
      levels: [
        { min: 7.5, max: 9, level: 'C1-C2 (Avancé)', color: 'text-green-600' },
        { min: 5.5, max: 7.4, level: 'B2 (Intermédiaire supérieur)', color: 'text-blue-600' },
        { min: 4, max: 5.4, level: 'B1 (Intermédiaire)', color: 'text-orange-600' },
        { min: 1, max: 3.9, level: 'A1-A2 (Débutant)', color: 'text-red-600' }
      ]
    },
    {
      id: 'cambridge',
      name: 'Cambridge',
      description: 'First Certificate, Advanced, Proficiency',
      scoreRequired: false,
      options: [
        { value: 'fce', label: 'FCE (First Certificate) - B2' },
        { value: 'cae', label: 'CAE (Advanced) - C1' },
        { value: 'cpe', label: 'CPE (Proficiency) - C2' }
      ]
    },
    {
      id: 'other',
      name: 'Autre certification',
      description: 'Spécifiez dans les détails',
      scoreRequired: false
    }
  ];

  // Get current certification details
  const getCurrentCertification = () => {
    return englishCertifications.find(cert => cert.id === formData.englishCertification) || englishCertifications[0];
  };

  // Get score level for current certification and score
  const getScoreLevel = () => {
    const cert = getCurrentCertification();
    if (!cert.scoreRequired || !formData.englishCertificationScore) return null;
    
    const score = parseFloat(formData.englishCertificationScore);
    if (isNaN(score)) return null;
    
    return cert.levels?.find(level => score >= level.min && score <= level.max);
  };

  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Load existing data and pre-fill from CV analysis
  useEffect(() => {
    console.log('🔄 QualificationsInfo useEffect - sessionData:', { 
      hasQualifications: !!sessionData.qualifications, 
      hasCvAnalysis: !!sessionData.cvAnalysis 
    });
    
    if (sessionData.qualifications) {
      console.log('✅ Using existing qualifications data');
      setFormData(sessionData.qualifications);
    } else if (sessionData.cvAnalysis) {
      console.log('🤖 Pre-filling from CV analysis');
      // Pre-fill from CV analysis
      const cvData = sessionData.cvAnalysis;
      
      // Enhanced helper function to extract value from complex objects
      const extractValue = (obj: any): string => {
        if (obj === null || obj === undefined) return '';
        if (typeof obj === 'string') return obj.trim();
        if (typeof obj === 'number') return obj.toString();
        if (typeof obj === 'boolean') return obj.toString();
        
        // Handle MaxDepthReached objects from AI
        if (obj && typeof obj === 'object' && obj._type === 'MaxDepthReached') {
          return extractValue(obj.value);
        }
        
        // Handle arrays - take first element or join
        if (Array.isArray(obj)) {
          return obj.length > 0 ? extractValue(obj[0]) : '';
        }
        
        // Handle objects - try to extract meaningful value
        if (typeof obj === 'object') {
          // Check for common property names that might contain the actual value
          const possibleKeys = ['value', 'name', 'title', 'text', 'content'];
          for (const key of possibleKeys) {
            if (obj[key] !== undefined) {
              return extractValue(obj[key]);
            }
          }
          // If no common key found, stringify the object
          return JSON.stringify(obj);
        }
        
        return String(obj);
      };
      
      // Debug logs pour comprendre la structure des données
      console.log('🔍 CV Analysis data available:', {
        directFields: {
          diplomaTitle: cvData.diplomaTitle,
          diplomaSchool: cvData.diplomaSchool,
          diplomaYear: cvData.diplomaYear,
          educationField: cvData.educationField
        },
        qualifications: cvData.qualifications,
        education: cvData.education,
        formation: cvData.formation
      });

      // Tests d'extraction spécifiques pour le domaine d'étude
      const educationFieldSources = {
        qualifications: cvData.qualifications?.educationField,
        direct: cvData.educationField,
        education: cvData.education?.educationField,
        formation: cvData.formation?.educationField,
        qualificationsEducation: cvData.qualifications?.education,
        qualificationsField: cvData.qualifications?.field,
        diplomaField: cvData.diplomaField,
        field: cvData.field
      };

      console.log('🎓 Education field sources:', educationFieldSources);

      // Extraction avec logs détaillés
      const extractWithLog = (source: any, sourceName: string) => {
        const extracted = extractValue(source);
        console.log(`📝 ${sourceName}: ${JSON.stringify(source)} -> "${extracted}"`);
        return extracted;
      };

      const preFillData = {
        // Formation data - test multiple sources avec logs
        diplomaTitle: extractWithLog(cvData.qualifications?.diplomaTitle, 'qualifications.diplomaTitle') || 
                     extractWithLog(cvData.diplomaTitle, 'diplomaTitle') || '',
        diplomaSchool: extractWithLog(cvData.qualifications?.diplomaSchool, 'qualifications.diplomaSchool') || 
                      extractWithLog(cvData.diplomaSchool, 'diplomaSchool') || '',
        diplomaYear: extractWithLog(cvData.qualifications?.diplomaYear, 'qualifications.diplomaYear') || 
                    extractWithLog(cvData.diplomaYear, 'diplomaYear') || '',
        educationField: extractWithLog(cvData.qualifications?.educationField, 'qualifications.educationField') || 
                       extractWithLog(cvData.educationField, 'educationField') || 
                       extractWithLog(cvData.education?.educationField, 'education.educationField') ||
                       extractWithLog(cvData.formation?.educationField, 'formation.educationField') ||
                       extractWithLog(cvData.qualifications?.field, 'qualifications.field') ||
                       extractWithLog(cvData.diplomaField, 'diplomaField') ||
                       extractWithLog(cvData.field, 'field') || '',
        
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
        englishCertificationScore: '',
        englishDetails: extractValue(cvData.englishDetails) || 
          (cvData.qualifications?.languages?.other?.length ? 
            `Autres langues: ${cvData.qualifications.languages.other.map(extractValue).join(', ')}` : '')
      };
      
      // Debug logs for formation data
      console.log('📚 Formation data extracted:', {
        diplomaTitle: preFillData.diplomaTitle,
        diplomaSchool: preFillData.diplomaSchool,
        diplomaYear: preFillData.diplomaYear,
        educationField: preFillData.educationField
      });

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
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gradient-primary mb-2">
                  Qualifications & Expérience
                </h1>
                <p className="text-muted-foreground">
                  Étape 2/6 - Partagez votre parcours académique et professionnel
                </p>
              </div>
            </div>
            <Progress value={33} className="h-2 mb-4" />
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
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="englishLevel">Niveau d'anglais</Label>
                    <Select value={formData.englishLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, englishLevel: value }))}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Sélectionner votre niveau" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        <SelectItem value="debutant">Débutant (A1-A2)</SelectItem>
                        <SelectItem value="intermediaire">Intermédiaire (B1-B2)</SelectItem>
                        <SelectItem value="avance">Avancé (C1-C2)</SelectItem>
                        <SelectItem value="natif">Natif/Bilingue</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="englishCertification">Type de certification</Label>
                    <Select 
                      value={formData.englishCertification} 
                      onValueChange={(value) => setFormData(prev => ({ 
                        ...prev, 
                        englishCertification: value,
                        englishCertificationScore: '' // Reset score when changing certification type
                      }))}
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Choisir une certification" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border shadow-lg z-50">
                        {englishCertifications.map((cert) => (
                          <SelectItem key={cert.id} value={cert.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{cert.name}</span>
                              {cert.description && (
                                <span className="text-xs text-muted-foreground">{cert.description}</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Certification Score Section */}
                {(() => {
                  const currentCert = getCurrentCertification();
                  
                  if (currentCert.scoreRequired) {
                    const scoreLevel = getScoreLevel();
                    
                    return (
                      <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="certificationScore" className="font-medium">
                            Score {currentCert.name}
                          </Label>
                          <span className="text-xs text-muted-foreground">
                            {currentCert.minScore} - {currentCert.maxScore} points
                          </span>
                        </div>
                        
                        <Input
                          id="certificationScore"
                          type="number"
                          min={currentCert.minScore}
                          max={currentCert.maxScore}
                          value={formData.englishCertificationScore}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            englishCertificationScore: e.target.value 
                          }))}
                          placeholder={`Votre score ${currentCert.name}`}
                        />
                        
                        {/* Score interpretation */}
                        {scoreLevel && (
                          <div className={`p-3 rounded-md border ${scoreLevel.color} bg-opacity-10`}>
                            <div className="flex items-center justify-between">
                              <span className="font-medium">Niveau correspondant:</span>
                              <span className={`font-semibold ${scoreLevel.color}`}>
                                {scoreLevel.level}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* Score reference table */}
                        <div className="mt-4">
                          <Label className="text-sm font-medium mb-2 block">Barème de référence:</Label>
                          <div className="space-y-1 text-xs">
                            {currentCert.levels?.map((level, index) => (
                              <div key={index} className="flex justify-between items-center py-1 px-2 rounded border-l-2" 
                                   style={{ borderLeftColor: level.color.includes('green') ? '#10b981' : 
                                                               level.color.includes('blue') ? '#3b82f6' :
                                                               level.color.includes('orange') ? '#f59e0b' :
                                                               level.color.includes('yellow') ? '#eab308' : '#ef4444' }}>
                                <span>{level.min} - {level.max}</span>
                                <span className={level.color}>{level.level}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  }
                  
                  if (currentCert.id === 'cambridge' && currentCert.options) {
                    return (
                      <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                        <Label className="font-medium">Type de certification Cambridge</Label>
                        <Select 
                          value={formData.englishCertificationScore} 
                          onValueChange={(value) => setFormData(prev => ({ 
                            ...prev, 
                            englishCertificationScore: value 
                          }))}
                        >
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Choisir votre certification" />
                          </SelectTrigger>
                          <SelectContent className="bg-background border shadow-lg z-50">
                            {currentCert.options.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  }
                  
                  return null;
                })()}

                <div className="space-y-2">
                  <Label htmlFor="englishDetails">Contexte d'utilisation et précisions</Label>
                  <Textarea
                    id="englishDetails"
                    value={formData.englishDetails}
                    onChange={(e) => setFormData(prev => ({ ...prev, englishDetails: e.target.value }))}
                    placeholder="Contexte professionnel, expérience internationale, autres langues parlées..."
                    rows={3}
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