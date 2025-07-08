import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, MapPin, Calendar, Users, Briefcase } from 'lucide-react';

const workModes = [
  { id: 'remote', label: 'Télétravail complet' },
  { id: 'hybrid', label: 'Hybride (2-3 jours sur site)' },
  { id: 'onsite', label: 'Présentiel uniquement' },
  { id: 'flexible', label: 'Flexible selon mission' }
];

const missionTypes = [
  { id: 'transformation', label: 'Transformation digitale' },
  { id: 'implementation', label: 'Mise en œuvre système' },
  { id: 'optimization', label: 'Optimisation processus' },
  { id: 'strategy', label: 'Conseil stratégique' },
  { id: 'pmo-setup', label: 'Mise en place PMO' }
];

const teamSizes = [
  { id: 'small', label: '2-5 personnes' },
  { id: 'medium', label: '6-15 personnes' },
  { id: 'large', label: '16-50 personnes' },
  { id: 'enterprise', label: '50+ personnes' }
];

const MissionProjection = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    availability: '',
    workMode: '',
    locations: [] as string[],
    mobilityRadius: 0,
    missionType: '',
    missionDuration: '',
    preferredTeamSize: '',
    salary: 0,
    teamPreference: '',
    careerEvolution: [] as string[],
    additionalInfo: ''
  });
  
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    if (sessionData.missionProjection) {
      setFormData(sessionData.missionProjection);
    }
  }, [sessionData.missionProjection]);

  const handleAddLocation = () => {
    if (newLocation.trim() && !formData.locations.includes(newLocation.trim())) {
      setFormData(prev => ({
        ...prev,
        locations: [...prev.locations, newLocation.trim()]
      }));
      setNewLocation('');
    }
  };

  const handleRemoveLocation = (location: string) => {
    setFormData(prev => ({
      ...prev,
      locations: prev.locations.filter(loc => loc !== location)
    }));
  };

  const handleCareerEvolutionChange = (option: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      careerEvolution: checked
        ? [...prev.careerEvolution, option]
        : prev.careerEvolution.filter(item => item !== option)
    }));
  };

  const handleContinue = () => {
    if (!formData.availability || !formData.workMode || formData.locations.length === 0 || !formData.salary) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    updateSessionData('missionProjection', formData);
    navigate('/positive-conclusion'); // Will be determined by AI scoring later
  };

  const handleBack = () => {
    updateSessionData('missionProjection', formData);
    navigate('/pmo-skills');
  };

  return (
    <div className="min-h-screen bg-gradient-hero p-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Progress Bar */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white text-sm">Étape 5 sur 6</span>
              <span className="text-white text-sm">83%</span>
            </div>
            <Progress value={83} className="h-2" />
          </div>

          {/* Main Card */}
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-gradient-primary">
                Projection de mission
              </CardTitle>
              <CardDescription>
                Définissez vos préférences et objectifs professionnels
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Availability */}
                <div className="space-y-2">
                  <Label htmlFor="availability" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Date de disponibilité *
                  </Label>
                  <Input
                    id="availability"
                    type="date"
                    value={formData.availability}
                    onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                    required
                  />
                </div>

                {/* Work Mode */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Mode de travail préféré *
                  </Label>
                  <Select value={formData.workMode} onValueChange={(value) => setFormData(prev => ({ ...prev, workMode: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un mode" />
                    </SelectTrigger>
                    <SelectContent>
                      {workModes.map((mode) => (
                        <SelectItem key={mode.id} value={mode.id}>
                          {mode.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Locations */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Zones géographiques d'intérêt *
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Ajouter une ville/région"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddLocation()}
                  />
                  <Button type="button" onClick={handleAddLocation} variant="outline">
                    Ajouter
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.locations.map((location) => (
                    <div key={location} className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-2">
                      {location}
                      <button onClick={() => handleRemoveLocation(location)} className="hover:text-red-500">×</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobility Radius */}
              <div className="space-y-2">
                <Label htmlFor="mobilityRadius">Rayon de mobilité (km)</Label>
                <Input
                  id="mobilityRadius"
                  type="number"
                  min="0"
                  max="1000"
                  value={formData.mobilityRadius}
                  onChange={(e) => setFormData(prev => ({ ...prev, mobilityRadius: parseInt(e.target.value) || 0 }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mission Type */}
                <div className="space-y-2">
                  <Label>Type de mission préféré</Label>
                  <Select value={formData.missionType} onValueChange={(value) => setFormData(prev => ({ ...prev, missionType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {missionTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Team Size */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Taille d'équipe préférée
                  </Label>
                  <Select value={formData.preferredTeamSize} onValueChange={(value) => setFormData(prev => ({ ...prev, preferredTeamSize: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une taille" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamSizes.map((size) => (
                        <SelectItem key={size.id} value={size.id}>
                          {size.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Salary */}
              <div className="space-y-2">
                <Label htmlFor="salary">Prétentions salariales (€/jour) *</Label>
                <Input
                  id="salary"
                  type="number"
                  min="0"
                  max="2000"
                  value={formData.salary}
                  onChange={(e) => setFormData(prev => ({ ...prev, salary: parseInt(e.target.value) || 0 }))}
                  required
                />
              </div>

              {/* Career Evolution */}
              <div className="space-y-3">
                <Label>Évolution de carrière souhaitée</Label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    'Management d\'équipe',
                    'Expertise technique',
                    'Direction de programme',
                    'Conseil stratégique',
                    'Entrepreneuriat',
                    'Formation/Coaching'
                  ].map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={option}
                        checked={formData.careerEvolution.includes(option)}
                        onCheckedChange={(checked) => handleCareerEvolutionChange(option, !!checked)}
                      />
                      <Label htmlFor={option} className="text-sm">{option}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-2">
                <Label htmlFor="additionalInfo">Informations complémentaires</Label>
                <Textarea
                  id="additionalInfo"
                  value={formData.additionalInfo}
                  onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                  placeholder="Spécificités, contraintes particulières, ou tout autre élément important..."
                  rows={4}
                />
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
                  Finaliser l'évaluation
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

export default MissionProjection;