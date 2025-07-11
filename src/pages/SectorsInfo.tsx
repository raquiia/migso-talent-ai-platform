import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  ArrowRight, 
  Building2, 
  Factory, 
  Zap, 
  Heart, 
  Briefcase, 
  GraduationCap, 
  Home, 
  Truck,
  Phone,
  Store,
  Stethoscope,
  Plus,
  Minus,
  X,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Plane,
  Monitor,
  Cpu,
  Wheat
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import {
  CSS,
} from '@dnd-kit/utilities';

const baseSectors = [
  { id: 'finance', name: 'Finance', description: 'Banque, assurance, services financiers', icon: Building2, color: 'bg-blue-500' },
  { id: 'telecom', name: 'Télécommunications', description: 'Opérateurs, équipementiers, infrastructures', icon: Phone, color: 'bg-purple-500' },
  { id: 'energy', name: 'Énergie', description: 'Production, distribution, énergies renouvelables', icon: Zap, color: 'bg-yellow-500' },
  { id: 'health', name: 'Santé', description: 'Pharmaceutique, biotechnologie, santé publique', icon: Stethoscope, color: 'bg-green-500' },
  { id: 'industry', name: 'Industrie', description: 'Automobile, aéronautique, énergie', icon: Factory, color: 'bg-gray-500' },
  { id: 'aerospace', name: 'Aéronautique & Défense', description: 'Aéronautique civile et militaire', icon: Plane, color: 'bg-slate-600' },
  { id: 'luxury', name: 'Luxe & Retail', description: 'Mode, cosmétiques, grande distribution', icon: Store, color: 'bg-pink-500' },
  { id: 'media', name: 'Médias & Entertainment', description: 'Médias, jeux vidéo, streaming', icon: Monitor, color: 'bg-red-500' },
  { id: 'public', name: 'Secteur Public', description: 'Administration, collectivités, services publics', icon: GraduationCap, color: 'bg-indigo-500' },
  { id: 'transport', name: 'Transport & Logistique', description: 'Transport, logistique, mobilité', icon: Truck, color: 'bg-orange-500' },
  { id: 'technology', name: 'Technologie', description: 'High-tech, logiciels, IA', icon: Cpu, color: 'bg-violet-500' },
  { id: 'agri', name: 'Agroalimentaire', description: 'Production, transformation, distribution', icon: Wheat, color: 'bg-amber-600' },
];

interface SectorPreference {
  id: string;
  order: number;
}

interface SortablePreferenceItemProps {
  sector: any;
  order: number;
  onRemove: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  isFirst: boolean;
  isLast: boolean;
}

const SortablePreferenceItem = ({ 
  sector, 
  order, 
  onRemove, 
  onMoveUp, 
  onMoveDown, 
  isFirst, 
  isLast 
}: SortablePreferenceItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sector.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = sector.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border rounded-lg p-4 shadow-sm ${isDragging ? 'shadow-lg' : ''}`}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
            {order}
          </Badge>
          <div className={`w-10 h-10 rounded-full ${sector.color} flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
        
        <div className="flex-1">
          <h4 className="font-medium">{sector.name}</h4>
          <p className="text-xs text-muted-foreground mb-1">{sector.description}</p>
          <p className="text-sm text-muted-foreground">
            {order === 1 ? 'Premier choix' : 
             order === 2 ? 'Deuxième choix' : 
             order === 3 ? 'Troisième choix' : 
             `${order}ème choix`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onMoveUp(sector.id)}
              disabled={isFirst}
            >
              <ChevronUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onMoveDown(sector.id)}
              disabled={isLast}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-grab active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => onRemove(sector.id)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const SectorsInfo = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  
  const [preferences, setPreferences] = useState<SectorPreference[]>([]);
  const [excludedSectors, setExcludedSectors] = useState<string[]>([]);
  const [customSectors, setCustomSectors] = useState<string[]>([]);
  const [newCustomSector, setNewCustomSector] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (sessionData.sectors) {
      // Load existing preferences
      const existingPrefs = sessionData.sectors.preferences || [];
      const existingExcluded = sessionData.sectors.excluded || [];
      const existingCustom = sessionData.sectors.custom || [];
      
      setPreferences(existingPrefs);
      setExcludedSectors(existingExcluded);
      setCustomSectors(existingCustom);
    } else if (sessionData.cvAnalysis?.sectors) {
      // Pre-select sectors based on CV analysis
      const cvSectors = sessionData.cvAnalysis.sectors;
      const mappedPreferences: SectorPreference[] = [];
      
      cvSectors.forEach((sector: string, index: number) => {
        const sectorLower = sector.toLowerCase();
        let mappedId = null;
        
        if (sectorLower.includes('banque') || sectorLower.includes('finance') || sectorLower.includes('assurance')) mappedId = 'finance';
        else if (sectorLower.includes('industrie') || sectorLower.includes('manufacturing') || sectorLower.includes('automobile')) mappedId = 'industry';
        else if (sectorLower.includes('énergie') || sectorLower.includes('energie')) mappedId = 'energy';
        else if (sectorLower.includes('transport') || sectorLower.includes('logistique')) mappedId = 'transport';
        else if (sectorLower.includes('telecom') || sectorLower.includes('télécoms')) mappedId = 'telecom';
        else if (sectorLower.includes('public') || sectorLower.includes('gouvernement')) mappedId = 'public';
        else if (sectorLower.includes('luxe') || sectorLower.includes('retail')) mappedId = 'luxury';
        else if (sectorLower.includes('santé') || sectorLower.includes('pharmaceutique')) mappedId = 'health';
        else if (sectorLower.includes('aéronautique') || sectorLower.includes('défense')) mappedId = 'aerospace';
        else if (sectorLower.includes('média') || sectorLower.includes('entertainment')) mappedId = 'media';
        else if (sectorLower.includes('technologie') || sectorLower.includes('tech')) mappedId = 'technology';
        else if (sectorLower.includes('agroalimentaire') || sectorLower.includes('agri')) mappedId = 'agri';
        
        if (mappedId && !mappedPreferences.find(p => p.id === mappedId)) {
          mappedPreferences.push({ id: mappedId, order: index + 1 });
        }
      });
      
      if (mappedPreferences.length > 0) {
        setPreferences(mappedPreferences);
        toast({
          title: "Secteurs pré-sélectionnés",
          description: `${mappedPreferences.length} secteur(s) détecté(s) dans votre CV et ajouté(s) à vos préférences.`
        });
      }
    }
  }, [sessionData.sectors, sessionData.cvAnalysis, toast]);

  const getAllSectors = () => [...baseSectors, ...customSectors.map(name => ({
    id: `custom_${name}`,
    name,
    description: 'Secteur personnalisé',
    icon: Briefcase,
    color: 'bg-slate-500'
  }))];

  const getAvailableSectors = () => {
    const allSectors = getAllSectors();
    const preferenceIds = preferences.map(p => p.id);
    return allSectors.filter(sector => 
      !preferenceIds.includes(sector.id) && 
      !excludedSectors.includes(sector.id)
    );
  };

  const getSectorById = (id: string) => {
    return getAllSectors().find(sector => sector.id === id);
  };

  const addToPreferences = (sectorId: string) => {
    const newOrder = preferences.length + 1;
    setPreferences(prev => [...prev, { id: sectorId, order: newOrder }]);
  };

  const excludeSector = (sectorId: string) => {
    setExcludedSectors(prev => [...prev, sectorId]);
  };

  const removeFromPreferences = (sectorId: string) => {
    setPreferences(prev => {
      const filtered = prev.filter(p => p.id !== sectorId);
      // Reorder after removal
      return filtered.map((pref, index) => ({ ...pref, order: index + 1 }));
    });
  };

  const removeFromExcluded = (sectorId: string) => {
    setExcludedSectors(prev => prev.filter(id => id !== sectorId));
  };

  const movePreferenceUp = (sectorId: string) => {
    setPreferences(prev => {
      const index = prev.findIndex(p => p.id === sectorId);
      if (index > 0) {
        const newPrefs = [...prev];
        [newPrefs[index - 1], newPrefs[index]] = [newPrefs[index], newPrefs[index - 1]];
        return newPrefs.map((pref, idx) => ({ ...pref, order: idx + 1 }));
      }
      return prev;
    });
  };

  const movePreferenceDown = (sectorId: string) => {
    setPreferences(prev => {
      const index = prev.findIndex(p => p.id === sectorId);
      if (index < prev.length - 1) {
        const newPrefs = [...prev];
        [newPrefs[index], newPrefs[index + 1]] = [newPrefs[index + 1], newPrefs[index]];
        return newPrefs.map((pref, idx) => ({ ...pref, order: idx + 1 }));
      }
      return prev;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPreferences(prev => {
        const oldIndex = prev.findIndex(p => p.id === active.id);
        const newIndex = prev.findIndex(p => p.id === over.id);
        
        const reordered = arrayMove(prev, oldIndex, newIndex);
        return reordered.map((pref, index) => ({ ...pref, order: index + 1 }));
      });
    }
  };

  const addCustomSector = () => {
    if (newCustomSector.trim() && !customSectors.includes(newCustomSector.trim())) {
      setCustomSectors(prev => [...prev, newCustomSector.trim()]);
      setNewCustomSector('');
      toast({
        title: "Secteur ajouté",
        description: `"${newCustomSector.trim()}" a été ajouté à la liste des secteurs.`
      });
    }
  };

  const handleContinue = () => {
    if (preferences.length === 0) {
      toast({
        title: "Sélection requise",
        description: "Veuillez sélectionner au moins un secteur dans vos préférences.",
        variant: "destructive"
      });
      return;
    }

    const sectorsData = {
      preferences,
      excluded: excludedSectors,
      custom: customSectors
    };

    updateSessionData('sectors', sectorsData);
    navigate('/pmo-skills');
  };

  const handleBack = () => {
    const sectorsData = {
      preferences,
      excluded: excludedSectors,
      custom: customSectors
    };
    updateSessionData('sectors', sectorsData);
    navigate('/qualifications-info');
  };

  const availableSectors = getAvailableSectors();
  const excludedSectorObjects = excludedSectors.map(id => getSectorById(id)).filter(Boolean);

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
                  Secteurs d'activité
                </h1>
                <p className="text-muted-foreground">
                  Étape 3/6 - Sélectionnez vos secteurs de prédilection
                </p>
              </div>
            </div>
            <Progress value={50} className="h-2 mb-4" />
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Preferred Sectors */}
            <Card className="card-elevated lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl text-gradient-primary">
                  🎯 Secteurs préférés
                </CardTitle>
                <CardDescription>
                  Organisez vos secteurs par ordre de préférence (glisser-déposer)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {preferences.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Aucun secteur sélectionné</p>
                    <p className="text-sm">Ajoutez des secteurs depuis la liste disponible</p>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext 
                      items={preferences.map(p => p.id)} 
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {preferences.map((pref, index) => {
                          const sector = getSectorById(pref.id);
                          if (!sector) return null;
                          
                          return (
                            <SortablePreferenceItem
                              key={pref.id}
                              sector={sector}
                              order={pref.order}
                              onRemove={removeFromPreferences}
                              onMoveUp={movePreferenceUp}
                              onMoveDown={movePreferenceDown}
                              isFirst={index === 0}
                              isLast={index === preferences.length - 1}
                            />
                          );
                        })}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </CardContent>
            </Card>

            {/* Available Sectors */}
            <div className="space-y-6">
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-lg">📋 Secteurs disponibles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {availableSectors.map((sector) => {
                    const Icon = sector.icon;
                    return (
                      <div key={sector.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className={`w-8 h-8 rounded-full ${sector.color} flex items-center justify-center`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{sector.name}</p>
                          <p className="text-xs text-muted-foreground">{sector.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 text-green-600 hover:text-green-600 hover:bg-green-50"
                            onClick={() => addToPreferences(sector.id)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 text-orange-600 hover:text-orange-600 hover:bg-orange-50"
                            onClick={() => excludeSector(sector.id)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Add Custom Sector */}
              <Card className="card-elevated">
                <CardHeader>
                  <CardTitle className="text-lg">➕ Autre secteur</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Nom du secteur..."
                      value={newCustomSector}
                      onChange={(e) => setNewCustomSector(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addCustomSector()}
                    />
                    <Button
                      size="sm"
                      onClick={addCustomSector}
                      disabled={!newCustomSector.trim()}
                    >
                      Ajouter
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Excluded Sectors */}
              {excludedSectorObjects.length > 0 && (
                <Card className="card-elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">🚫 Secteurs exclus</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {excludedSectorObjects.map((sector) => {
                      if (!sector) return null;
                      const Icon = sector.icon;
                      return (
                        <div key={sector.id} className="flex items-center gap-3 p-2 bg-muted rounded">
                          <div className={`w-6 h-6 rounded-full ${sector.color} flex items-center justify-center`}>
                            <Icon className="w-3 h-3 text-white" />
                          </div>
                          <span className="flex-1 text-sm">{sector.name}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => removeFromExcluded(sector.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Navigation */}
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Précédent
                </Button>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    {preferences.length} secteur{preferences.length > 1 ? 's' : ''} dans vos préférences
                  </p>
                </div>

                <Button
                  onClick={handleContinue}
                  disabled={preferences.length === 0}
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

export default SectorsInfo;