import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Users, Download, Target } from 'lucide-react';

interface GeographicalAnalyticsProps {
  candidates: any[];
  missionPreferences: any[];
  minCandidatesPerLocation: number;
}

const GeographicalAnalytics: React.FC<GeographicalAnalyticsProps> = ({ 
  candidates, 
  missionPreferences, 
  minCandidatesPerLocation 
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('FR');
  const [activeTab, setActiveTab] = useState<string>('current-location');

  // Grouper les candidats par pays
  const candidatesByCountry = useMemo(() => {
    return candidates.reduce((acc: any, candidate) => {
      const location = candidate.current_location || '';
      const country = candidate.country || 'FR';
      
      if (!acc[country]) {
        acc[country] = {
          name: getCountryName(country),
          candidates: [],
          totalCandidates: 0,
          acceptedCandidates: 0
        };
      }
      
      acc[country].candidates.push(candidate);
      acc[country].totalCandidates += 1;
      if (candidate.application_status === 'accepted') {
        acc[country].acceptedCandidates += 1;
      }
      
      return acc;
    }, {});
  }, [candidates]);

  // Analyse géographique par région pour le pays sélectionné
  const currentLocationData = useMemo(() => {
    const filteredCandidates = candidates.filter(c => (c.country || 'FR') === selectedCountry);
    
    return filteredCandidates.reduce((acc: any, candidate) => {
      const location = candidate.current_location?.split(',')[0]?.trim() || 'Non spécifié';
      const coordinates = getCityCoordinates(location, selectedCountry);
      
      if (!acc[location]) {
        acc[location] = {
          city: location,
          coordinates,
          total: 0,
          accepted: 0,
          candidates: []
        };
      }
      
      acc[location].total += 1;
      acc[location].candidates.push(candidate);
      if (candidate.application_status === 'accepted') {
        acc[location].accepted += 1;
      }
      
      return acc;
    }, {});
  }, [candidates, selectedCountry]);

  // Analyse des préférences de mobilité
  const mobilityPreferencesData = useMemo(() => {
    const prefsByLocation = missionPreferences.reduce((acc: any, pref) => {
      if (!pref.locations) return acc;
      
      pref.locations.forEach((location: string) => {
        const city = location.split(',')[0]?.trim() || location;
        const coordinates = getCityCoordinates(city, selectedCountry);
        
        if (!acc[city]) {
          acc[city] = {
            city,
            coordinates,
            total: 0,
            candidateIds: new Set()
          };
        }
        
        acc[city].total += 1;
        acc[city].candidateIds.add(pref.user_id);
      });
      
      return acc;
    }, {});

    return Object.values(prefsByLocation);
  }, [missionPreferences, selectedCountry]);

  const countries = Object.keys(candidatesByCountry).map(code => ({
    code,
    name: candidatesByCountry[code].name,
    count: candidatesByCountry[code].totalCandidates
  }));

  const exportLocationData = (data: any[], type: string) => {
    const csvData = data
      .filter(item => item.total >= minCandidatesPerLocation)
      .map(item => ({
        Ville: item.city,
        'Nombre de candidats': item.total,
        'Taux d\'acceptation': item.accepted ? Math.round((item.accepted / item.total) * 100) : 0,
        Type: type
      }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geographie-${type}-${selectedCountry}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Sélecteur de pays */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Analyse Géographique
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sélectionner un pays" />
              </SelectTrigger>
              <SelectContent>
                {countries.map(country => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.name} ({country.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="outline">
              {candidatesByCountry[selectedCountry]?.totalCandidates || 0} candidats
            </Badge>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="current-location">Localisation Actuelle</TabsTrigger>
              <TabsTrigger value="mobility-preferences">Préférences de Mobilité</TabsTrigger>
            </TabsList>

            <TabsContent value="current-location" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Répartition des candidats par ville</h3>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportLocationData(Object.values(currentLocationData), 'localisation-actuelle')}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Carte interactive */}
                <Card>
                  <CardHeader>
                    <CardTitle>Carte de concentration</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80 w-full rounded-lg bg-muted/20 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Carte interactive disponible bientôt</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          {Object.values(currentLocationData).length} villes détectées
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Top villes */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top villes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.values(currentLocationData)
                        .filter((item: any) => item.total >= minCandidatesPerLocation)
                        .sort((a: any, b: any) => b.total - a.total)
                        .slice(0, 10)
                        .map((item: any, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                            <div>
                              <span className="font-medium">{item.city}</span>
                              <Badge variant="secondary" className="ml-2">
                                {item.total} candidats
                              </Badge>
                            </div>
                            {item.accepted > 0 && (
                              <Badge variant="default">
                                {Math.round((item.accepted / item.total) * 100)}% acceptés
                              </Badge>
                            )}
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="mobility-preferences" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Préférences de mobilité des candidats</h3>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => exportLocationData(mobilityPreferencesData, 'preferences-mobilite')}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exporter
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Carte des préférences */}
                <Card>
                  <CardHeader>
                    <CardTitle>Zones préférées</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80 w-full rounded-lg bg-muted/20 flex items-center justify-center">
                      <div className="text-center">
                        <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Carte des préférences disponible bientôt</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          {mobilityPreferencesData.length} destinations identifiées
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Top destinations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Destinations les plus demandées
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {mobilityPreferencesData
                        .filter((item: any) => item.total >= minCandidatesPerLocation)
                        .sort((a: any, b: any) => b.total - a.total)
                        .slice(0, 10)
                        .map((item: any, index) => (
                          <div key={index} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                            <span className="font-medium">{item.city}</span>
                            <Badge variant="outline">
                              {item.total} candidats intéressés
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

// Fonctions utilitaires
function getCountryName(code: string): string {
  const countries: { [key: string]: string } = {
    'FR': 'France',
    'CH': 'Suisse',
    'BE': 'Belgique',
    'LU': 'Luxembourg',
    'MC': 'Monaco',
    'CA': 'Canada',
    'US': 'États-Unis',
  };
  return countries[code] || code;
}

function getCountryCenter(code: string): [number, number] {
  const centers: { [key: string]: [number, number] } = {
    'FR': [46.603354, 1.888334],
    'CH': [46.818188, 8.227512],
    'BE': [50.503887, 4.469936],
    'LU': [49.815273, 6.129583],
    'MC': [43.750298, 7.412841],
    'CA': [56.130366, -106.346771],
    'US': [37.09024, -95.712891],
  };
  return centers[code] || [46.603354, 1.888334];
}

function getCityCoordinates(city: string, country: string): [number, number] | null {
  // Base de données simplifiée des coordonnées des principales villes
  const coordinates: { [key: string]: { [key: string]: [number, number] } } = {
    'FR': {
      'Paris': [48.8566, 2.3522],
      'Lyon': [45.7640, 4.8357],
      'Marseille': [43.2965, 5.3698],
      'Toulouse': [43.6047, 1.4442],
      'Nice': [43.7102, 7.2620],
      'Nantes': [47.2184, -1.5536],
      'Strasbourg': [48.5734, 7.7521],
      'Montpellier': [43.6110, 3.8767],
      'Bordeaux': [44.8378, -0.5792],
      'Lille': [50.6292, 3.0573],
      'Rennes': [48.1173, -1.6778],
      'Reims': [49.2583, 4.0317],
      'Le Havre': [49.4944, 0.1079],
      'Saint-Étienne': [45.4397, 4.3872],
      'Toulon': [43.1242, 5.9280],
      'Angers': [47.4784, -0.5632],
      'Grenoble': [45.1885, 5.7245],
      'Dijon': [47.3220, 5.0415],
      'Brest': [48.3905, -4.4860],
      'Le Mans': [48.0061, 0.1996]
    },
    'CH': {
      'Zurich': [47.3769, 8.5417],
      'Geneva': [46.2044, 6.1432],
      'Basel': [47.5596, 7.5886],
      'Bern': [46.9481, 7.4474],
      'Lausanne': [46.5197, 6.6323]
    }
  };

  return coordinates[country]?.[city] || null;
}

export default GeographicalAnalytics;