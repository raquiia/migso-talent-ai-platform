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
import { useAuth } from '@/hooks/useAuth';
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

  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Load existing data
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profile) {
        setFormData({
          diplomaTitle: profile.diploma_title || '',
          diplomaSchool: profile.diploma_school || '',
          diplomaYear: profile.diploma_year || '',
          educationField: profile.education_field || '',
          recentMissions: profile.recent_missions || '',
          careerChanges: profile.career_changes || '',
          selectedMethodologies: profile.methodologies || [],
          selectedTools: profile.tools || [],
          customTools: profile.custom_tools || [],
          englishLevel: profile.english_level || '',
          englishCertification: profile.english_certification || '',
          englishDetails: profile.english_details || ''
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          diploma_title: formData.diplomaTitle,
          diploma_school: formData.diplomaSchool,
          diploma_year: formData.diplomaYear,
          education_field: formData.educationField,
          recent_missions: formData.recentMissions,
          career_changes: formData.careerChanges,
          methodologies: formData.selectedMethodologies,
          tools: formData.selectedTools,
          custom_tools: formData.customTools,
          english_level: formData.englishLevel,
          english_certification: formData.englishCertification,
          english_details: formData.englishDetails,
          updated_at: new Date().toISOString()
        })
        .eq('id', user?.id);

      if (error) throw error;

      toast({
        title: "Qualifications sauvegardées",
        description: "Vos informations de qualification ont été enregistrées."
      });

      navigate('/sectors-info');
    } catch (error: any) {
      toast({
        title: "Erreur de sauvegarde",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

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

            <form onSubmit={handleSubmit}>
              <div className="flex justify-between">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => navigate('/personal-info')}
                >
                  Retour
                </Button>
                
                <Button 
                  type="submit" 
                  className="btn-hero"
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Continuer
                </Button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QualificationsInfo;