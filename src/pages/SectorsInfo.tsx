import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, Building2, Factory, Zap, Heart, Briefcase, GraduationCap, Home, Plane, ShoppingCart } from 'lucide-react';

const sectors = [
  { id: 'banking', name: 'Banque & Finance', icon: Building2, color: 'bg-blue-500' },
  { id: 'insurance', name: 'Assurance', icon: Heart, color: 'bg-green-500' },
  { id: 'energy', name: 'Énergie', icon: Zap, color: 'bg-yellow-500' },
  { id: 'telecom', name: 'Télécoms', icon: Plane, color: 'bg-purple-500' },
  { id: 'industry', name: 'Industrie', icon: Factory, color: 'bg-gray-500' },
  { id: 'retail', name: 'Distribution', icon: ShoppingCart, color: 'bg-pink-500' },
  { id: 'public', name: 'Secteur Public', icon: GraduationCap, color: 'bg-indigo-500' },
  { id: 'real-estate', name: 'Immobilier', icon: Home, color: 'bg-orange-500' },
  { id: 'consulting', name: 'Conseil', icon: Briefcase, color: 'bg-teal-500' }
];

const SectorsInfo = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

  useEffect(() => {
    if (sessionData.sectors) {
      setSelectedSectors(sessionData.sectors);
    } else if (sessionData.cvAnalysis?.sectors) {
      // Pre-select sectors based on CV analysis
      const cvSectors = sessionData.cvAnalysis.sectors;
      const mappedSectors = cvSectors.map(sector => {
        const sectorLower = sector.toLowerCase();
        // Map CV sectors to our sector IDs
        if (sectorLower.includes('banque') || sectorLower.includes('finance')) return 'banking';
        if (sectorLower.includes('assurance')) return 'insurance';
        if (sectorLower.includes('énergie') || sectorLower.includes('energie')) return 'energy';
        if (sectorLower.includes('telecom') || sectorLower.includes('télécoms')) return 'telecom';
        if (sectorLower.includes('industrie') || sectorLower.includes('manufacturing')) return 'industry';
        if (sectorLower.includes('retail') || sectorLower.includes('distribution')) return 'retail';
        if (sectorLower.includes('public') || sectorLower.includes('gouvernement')) return 'public';
        if (sectorLower.includes('immobilier')) return 'real-estate';
        if (sectorLower.includes('conseil') || sectorLower.includes('consulting')) return 'consulting';
        return null;
      }).filter(Boolean) as string[];
      
      if (mappedSectors.length > 0) {
        setSelectedSectors(mappedSectors);
        toast({
          title: "Secteurs pré-sélectionnés",
          description: `${mappedSectors.length} secteur(s) détecté(s) dans votre CV et pré-sélectionné(s).`
        });
      }
    }
  }, [sessionData.sectors, sessionData.cvAnalysis, toast]);

  const handleSectorToggle = (sectorId: string) => {
    setSelectedSectors(prev => {
      if (prev.includes(sectorId)) {
        return prev.filter(id => id !== sectorId);
      } else if (prev.length < 5) {
        return [...prev, sectorId];
      } else {
        toast({
          title: "Limite atteinte",
          description: "Vous pouvez sélectionner maximum 5 secteurs d'intérêt.",
          variant: "destructive"
        });
        return prev;
      }
    });
  };

  const handleContinue = () => {
    if (selectedSectors.length === 0) {
      toast({
        title: "Sélection requise",
        description: "Veuillez sélectionner au moins un secteur d'intérêt.",
        variant: "destructive"
      });
      return;
    }

    updateSessionData('sectors', selectedSectors);
    navigate('/pmo-skills');
  };

  const handleBack = () => {
    updateSessionData('sectors', selectedSectors);
    navigate('/qualifications-info');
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
              <span className="text-white text-sm">Étape 3 sur 6</span>
              <span className="text-white text-sm">50%</span>
            </div>
            <Progress value={50} className="h-2" />
          </div>

          {/* Main Card */}
          <Card className="card-elevated">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-gradient-primary">
                Secteurs d'intérêt
              </CardTitle>
              <CardDescription>
                Sélectionnez les secteurs qui vous intéressent le plus (maximum 5)
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sectors.map((sector) => {
                  const Icon = sector.icon;
                  const isSelected = selectedSectors.includes(sector.id);
                  
                  return (
                    <motion.div
                      key={sector.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card 
                        className={`cursor-pointer transition-all duration-200 ${
                          isSelected 
                            ? 'ring-2 ring-primary bg-primary/5' 
                            : 'hover:shadow-md'
                        }`}
                        onClick={() => handleSectorToggle(sector.id)}
                      >
                        <CardContent className="p-4 text-center">
                          <div className={`w-12 h-12 rounded-full ${sector.color} flex items-center justify-center mx-auto mb-3`}>
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <h3 className="font-medium text-sm">{sector.name}</h3>
                          {isSelected && (
                            <Badge variant="secondary" className="mt-2">
                              Sélectionné
                            </Badge>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              {selectedSectors.length > 0 && (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    {selectedSectors.length} secteur{selectedSectors.length > 1 ? 's' : ''} sélectionné{selectedSectors.length > 1 ? 's' : ''}
                  </p>
                </div>
              )}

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
                  disabled={selectedSectors.length === 0}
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