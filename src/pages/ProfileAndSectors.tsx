import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { 
  GraduationCap, 
  Briefcase, 
  Settings, 
  Globe, 
  Building2, 
  Factory, 
  Zap, 
  Heart, 
  Phone,
  Store,
  Stethoscope,
  Plus,
  Minus,
  X,
  Plane,
  Monitor,
  Cpu,
  Wheat,
  Truck,
  Target
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const methodologies = [
  'Agile/Scrum', 'Waterfall', 'PRINCE2', 'SAFe', 'Kanban', 'Lean', 'Hybride'
];

const tools = [
  'Microsoft Project', 'Jira', 'Confluence', 'Trello', 'Monday.com', 
  'Asana', 'Smartsheet', 'Azure DevOps', 'Clarity'
];

const baseSectors = [
  { id: 'finance', name: 'Finance', description: 'Banque, assurance, services financiers', icon: Building2, color: 'bg-blue-500' },
  { id: 'telecom', name: 'Télécommunications', description: 'Opérateurs, équipementiers', icon: Phone, color: 'bg-purple-500' },
  { id: 'energy', name: 'Énergie', description: 'Production, distribution, renouvelables', icon: Zap, color: 'bg-yellow-500' },
  { id: 'health', name: 'Santé', description: 'Pharmaceutique, biotechnologie', icon: Stethoscope, color: 'bg-green-500' },
  { id: 'industry', name: 'Industrie', description: 'Automobile, aéronautique', icon: Factory, color: 'bg-gray-500' },
  { id: 'aerospace', name: 'Aéronautique & Défense', description: 'Aéronautique civile et militaire', icon: Plane, color: 'bg-slate-600' },
  { id: 'luxury', name: 'Luxe & Retail', description: 'Mode, cosmétiques', icon: Store, color: 'bg-pink-500' },
  { id: 'media', name: 'Médias & Entertainment', description: 'Médias, jeux vidéo', icon: Monitor, color: 'bg-red-500' },
  { id: 'public', name: 'Secteur Public', description: 'Administration, collectivités', icon: GraduationCap, color: 'bg-indigo-500' },
  { id: 'transport', name: 'Transport & Logistique', description: 'Transport, logistique', icon: Truck, color: 'bg-orange-500' },
  { id: 'technology', name: 'Technologie', description: 'High-tech, logiciels, IA', icon: Cpu, color: 'bg-violet-500' },
  { id: 'agri', name: 'Agroalimentaire', description: 'Production, transformation', icon: Wheat, color: 'bg-amber-600' },
];

const ProfileAndSectors = () => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("qualifications");
  
  // Qualifications data
  const [qualificationsData, setQualificationsData] = useState({
    diplomaTitle: '',
    diplomaSchool: '',
    diplomaYear: '',
    educationField: '',
    recentMissions: '',
    careerChanges: '',
    selectedMethodologies: [] as string[],
    selectedTools: [] as string[],
    customTools: [] as string[],
    englishLevel: '',
    englishCertification: '',
    englishCertificationScore: '',
    englishDetails: ''
  });

  // Sectors data
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [excludedSectors, setExcludedSectors] = useState<string[]>([]);
  const [customSectors, setCustomSectors] = useState<string[]>([]);
  const [newCustomSector, setNewCustomSector] = useState('');

  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Load existing data
  useEffect(() => {
    if (sessionData.qualifications) {
      setQualificationsData(sessionData.qualifications);
    } else if (sessionData.cvAnalysis) {
      // Pre-fill from CV analysis
      const cvData = sessionData.cvAnalysis;
      
      const extractValue = (obj: any): string => {
        if (obj === null || obj === undefined) return '';
        if (typeof obj === 'string') return obj.trim();
        if (typeof obj === 'number') return obj.toString();
        if (typeof obj === 'object' && obj._type === 'MaxDepthReached') return extractValue(obj.value);
        if (Array.isArray(obj)) return obj.length > 0 ? extractValue(obj[0]) : '';
        return String(obj);
      };
      
      setQualificationsData({
        diplomaTitle: extractValue(cvData.qualifications?.diplomaTitle) || extractValue(cvData.diplomaTitle) || '',
        diplomaSchool: extractValue(cvData.qualifications?.diplomaSchool) || extractValue(cvData.diplomaSchool) || '',
        diplomaYear: extractValue(cvData.qualifications?.diplomaYear) || extractValue(cvData.diplomaYear) || '',
        educationField: extractValue(cvData.qualifications?.educationField) || extractValue(cvData.educationField) || '',
        recentMissions: cvData.professionalExperience?.recentMissions || '',
        careerChanges: cvData.professionalExperience?.careerProgression || '',
        selectedMethodologies: cvData.methodologies || [],
        selectedTools: cvData.tools ? cvData.tools.filter((t: string) => tools.includes(t)) : [],
        customTools: cvData.tools ? cvData.tools.filter((t: string) => !tools.includes(t)) : [],
        englishLevel: extractValue(cvData.englishLevel) || '',
        englishCertification: 'none',
        englishCertificationScore: '',
        englishDetails: ''
      });
    }

    // Load sectors
    if (sessionData.sectors) {
      setSelectedSectors(sessionData.sectors.selectedSectors || []);
      setExcludedSectors(sessionData.sectors.excluded || []);
      setCustomSectors(sessionData.sectors.custom || []);
    } else if (sessionData.cvAnalysis?.sectors) {
      // Map CV sectors
      const cvSectors = sessionData.cvAnalysis.sectors;
      const mappedSectors: string[] = [];
      
      cvSectors.forEach((sector: string) => {
        const sectorLower = sector.toLowerCase();
        let mappedId = null;
        
        if (sectorLower.includes('banque') || sectorLower.includes('finance')) mappedId = 'finance';
        else if (sectorLower.includes('industrie')) mappedId = 'industry';
        else if (sectorLower.includes('énergie') || sectorLower.includes('energie')) mappedId = 'energy';
        else if (sectorLower.includes('transport')) mappedId = 'transport';
        else if (sectorLower.includes('telecom')) mappedId = 'telecom';
        else if (sectorLower.includes('public')) mappedId = 'public';
        else if (sectorLower.includes('luxe')) mappedId = 'luxury';
        else if (sectorLower.includes('santé')) mappedId = 'health';
        else if (sectorLower.includes('aéro')) mappedId = 'aerospace';
        else if (sectorLower.includes('tech')) mappedId = 'technology';
        
        if (mappedId && !mappedSectors.includes(mappedId)) {
          mappedSectors.push(mappedId);
        }
      });
      
      setSelectedSectors(mappedSectors);
    }
  }, [sessionData]);

  const handleMethodologyChange = (methodology: string, checked: boolean) => {
    setQualificationsData(prev => ({
      ...prev,
      selectedMethodologies: checked
        ? [...prev.selectedMethodologies, methodology]
        : prev.selectedMethodologies.filter(m => m !== methodology)
    }));
  };

  const handleToolChange = (tool: string, checked: boolean) => {
    setQualificationsData(prev => ({
      ...prev,
      selectedTools: checked
        ? [...prev.selectedTools, tool]
        : prev.selectedTools.filter(t => t !== tool)
    }));
  };

  const addCustomTool = () => {
    const newTool = prompt('Quel outil souhaitez-vous ajouter ?');
    if (newTool && !qualificationsData.customTools.includes(newTool)) {
      setQualificationsData(prev => ({
        ...prev,
        customTools: [...prev.customTools, newTool]
      }));
    }
  };

  const removeCustomTool = (tool: string) => {
    setQualificationsData(prev => ({
      ...prev,
      customTools: prev.customTools.filter(t => t !== tool)
    }));
  };

  const toggleSector = (sectorId: string) => {
    if (selectedSectors.includes(sectorId)) {
      setSelectedSectors(prev => prev.filter(id => id !== sectorId));
    } else {
      setSelectedSectors(prev => [...prev, sectorId]);
      setExcludedSectors(prev => prev.filter(id => id !== sectorId));
    }
  };

  const toggleExcludeSector = (sectorId: string) => {
    if (excludedSectors.includes(sectorId)) {
      setExcludedSectors(prev => prev.filter(id => id !== sectorId));
    } else {
      setExcludedSectors(prev => [...prev, sectorId]);
      setSelectedSectors(prev => prev.filter(id => id !== sectorId));
    }
  };

  const addCustomSector = () => {
    if (newCustomSector.trim() && !customSectors.includes(newCustomSector.trim())) {
      setCustomSectors(prev => [...prev, newCustomSector.trim()]);
      setNewCustomSector('');
      toast({
        title: "Secteur ajouté",
        description: `"${newCustomSector.trim()}" a été ajouté.`
      });
    }
  };

  const handleContinue = () => {
    // Validate qualifications tab is completed
    if (!qualificationsData.diplomaTitle || !qualificationsData.englishLevel) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez compléter au minimum le diplôme et le niveau d'anglais.",
        variant: "destructive"
      });
      setActiveTab("qualifications");
      return;
    }

    // Validate sectors
    if (selectedSectors.length === 0) {
      toast({
        title: "Secteur requis",
        description: "Veuillez sélectionner au moins un secteur d'intérêt.",
        variant: "destructive"
      });
      setActiveTab("sectors");
      return;
    }

    // Save data
    updateSessionData('qualifications', qualificationsData);
    updateSessionData('sectors', {
      selectedSectors,
      excluded: excludedSectors,
      custom: customSectors
    });
    
    toast({
      title: "Données sauvegardées",
      description: "Profil et secteurs enregistrés avec succès."
    });
    
    navigate('/pmo-skills');
  };

  const getAllSectors = () => [...baseSectors, ...customSectors.map(name => ({
    id: `custom_${name}`,
    name,
    description: 'Secteur personnalisé',
    icon: Briefcase,
    color: 'bg-slate-500'
  }))];

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gradient-primary mb-2">
              Profil & Secteurs
            </h1>
            <p className="text-muted-foreground">
              Étape 2/5 - Partagez votre parcours et vos préférences sectorielles
            </p>
            <Progress value={40} className="h-2 mt-4" />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="qualifications" className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                Qualifications
              </TabsTrigger>
              <TabsTrigger value="sectors" className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Secteurs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="qualifications" className="space-y-6">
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
                      <Label htmlFor="diplomaTitle">Intitulé du diplôme *</Label>
                      <Input
                        id="diplomaTitle"
                        value={qualificationsData.diplomaTitle}
                        onChange={(e) => setQualificationsData(prev => ({ ...prev, diplomaTitle: e.target.value }))}
                        placeholder="Master en Management de Projet"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="diplomaSchool">École/Université</Label>
                      <Input
                        id="diplomaSchool"
                        value={qualificationsData.diplomaSchool}
                        onChange={(e) => setQualificationsData(prev => ({ ...prev, diplomaSchool: e.target.value }))}
                        placeholder="Nom de l'établissement"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="diplomaYear">Année d'obtention</Label>
                      <Input
                        id="diplomaYear"
                        value={qualificationsData.diplomaYear}
                        onChange={(e) => setQualificationsData(prev => ({ ...prev, diplomaYear: e.target.value }))}
                        placeholder="2020"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="educationField">Domaine d'étude</Label>
                      <Input
                        id="educationField"
                        value={qualificationsData.educationField}
                        onChange={(e) => setQualificationsData(prev => ({ ...prev, educationField: e.target.value }))}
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
                      value={qualificationsData.recentMissions}
                      onChange={(e) => setQualificationsData(prev => ({ ...prev, recentMissions: e.target.value }))}
                      placeholder="Décrivez brièvement vos missions les plus récentes..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="careerChanges">Évolutions de carrière</Label>
                    <Textarea
                      id="careerChanges"
                      value={qualificationsData.careerChanges}
                      onChange={(e) => setQualificationsData(prev => ({ ...prev, careerChanges: e.target.value }))}
                      placeholder="Décrivez votre évolution professionnelle..."
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Méthodologies & Outils */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Settings className="h-5 w-5" />
                      Méthodologies
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {methodologies.map((methodology) => (
                        <div key={methodology} className="flex items-center space-x-2">
                          <Checkbox
                            id={methodology}
                            checked={qualificationsData.selectedMethodologies.includes(methodology)}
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

                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">Outils maîtrisés</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      {tools.slice(0, 6).map((tool) => (
                        <div key={tool} className="flex items-center space-x-2">
                          <Checkbox
                            id={tool}
                            checked={qualificationsData.selectedTools.includes(tool)}
                            onCheckedChange={(checked) => handleToolChange(tool, !!checked)}
                          />
                          <Label htmlFor={tool} className="text-sm">
                            {tool}
                          </Label>
                        </div>
                      ))}
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={addCustomTool} className="w-full">
                      + Ajouter autre outil
                    </Button>
                    {qualificationsData.customTools.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {qualificationsData.customTools.map((tool, index) => (
                          <Badge key={index} variant="secondary" className="gap-1">
                            {tool}
                            <button onClick={() => removeCustomTool(tool)}>×</button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Langues */}
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Niveau d'anglais *
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="englishLevel">Niveau</Label>
                      <Select value={qualificationsData.englishLevel} onValueChange={(value) => setQualificationsData(prev => ({ ...prev, englishLevel: value }))}>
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
                      <Label htmlFor="englishDetails">Contexte d'utilisation</Label>
                      <Input
                        id="englishDetails"
                        value={qualificationsData.englishDetails}
                        onChange={(e) => setQualificationsData(prev => ({ ...prev, englishDetails: e.target.value }))}
                        placeholder="Ex: Équipes internationales, rapports..."
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sectors" className="space-y-6">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle>Vos secteurs d'intérêt</CardTitle>
                  <CardDescription>
                    Sélectionnez les secteurs qui vous intéressent (au moins 1 requis)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {getAllSectors().map((sector) => {
                      const Icon = sector.icon;
                      const isSelected = selectedSectors.includes(sector.id);
                      const isExcluded = excludedSectors.includes(sector.id);
                      
                      return (
                        <div 
                          key={sector.id} 
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${
                            isSelected ? 'border-primary bg-primary/5' : 
                            isExcluded ? 'border-destructive/30 bg-destructive/5 opacity-60' :
                            'hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full ${sector.color} flex items-center justify-center flex-shrink-0`}>
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm mb-1">{sector.name}</h4>
                              <p className="text-xs text-muted-foreground mb-2">{sector.description}</p>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant={isSelected ? "default" : "outline"}
                                  className="h-7 text-xs"
                                  onClick={() => toggleSector(sector.id)}
                                >
                                  {isSelected ? '✓ Sélectionné' : 'Sélectionner'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs"
                                  onClick={() => toggleExcludeSector(sector.id)}
                                >
                                  {isExcluded ? 'Rétablir' : 'Exclure'}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <Label className="mb-2 block">Ajouter un secteur personnalisé</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Nom du secteur..."
                        value={newCustomSector}
                        onChange={(e) => setNewCustomSector(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addCustomSector()}
                      />
                      <Button onClick={addCustomSector} disabled={!newCustomSector.trim()}>
                        Ajouter
                      </Button>
                    </div>
                  </div>

                  {selectedSectors.length > 0 && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <p className="text-sm font-medium mb-2">
                        {selectedSectors.length} secteur{selectedSectors.length > 1 ? 's' : ''} sélectionné{selectedSectors.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between mt-8">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => navigate('/personal-info')}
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
        </motion.div>
      </div>
    </div>
  );
};

export default ProfileAndSectors;
