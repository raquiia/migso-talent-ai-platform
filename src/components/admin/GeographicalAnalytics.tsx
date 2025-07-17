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

  // Grouper les candidats par pays avec détection automatique
  const candidatesByCountry = useMemo(() => {
    return candidates.reduce((acc: any, candidate) => {
      const location = candidate.current_location || '';
      const detectedCountry = detectCountryFromLocation(location);
      
      if (!acc[detectedCountry]) {
        acc[detectedCountry] = {
          name: getCountryName(detectedCountry),
          candidates: [],
          totalCandidates: 0,
          acceptedCandidates: 0
        };
      }
      
      acc[detectedCountry].candidates.push(candidate);
      acc[detectedCountry].totalCandidates += 1;
      if (candidate.application_status === 'accepted') {
        acc[detectedCountry].acceptedCandidates += 1;
      }
      
      return acc;
    }, {});
  }, [candidates]);

  // Analyse géographique par région pour le pays sélectionné
  const currentLocationData = useMemo(() => {
    const filteredCandidates = candidates.filter(c => 
      detectCountryFromLocation(c.current_location || '') === selectedCountry
    );
    
    return filteredCandidates.reduce((acc: any, candidate) => {
      const cityName = extractCityFromLocation(candidate.current_location || '');
      const coordinates = getCityCoordinates(cityName, selectedCountry);
      
      if (!acc[cityName]) {
        acc[cityName] = {
          city: cityName,
          coordinates,
          total: 0,
          accepted: 0,
          candidates: []
        };
      }
      
      acc[cityName].total += 1;
      acc[cityName].candidates.push(candidate);
      if (candidate.application_status === 'accepted') {
        acc[cityName].accepted += 1;
      }
      
      return acc;
    }, {});
  }, [candidates, selectedCountry]);

  // Analyse des préférences de mobilité
  const mobilityPreferencesData = useMemo(() => {
    const prefsByLocation = missionPreferences.reduce((acc: any, pref) => {
      if (!pref.locations) return acc;
      
      pref.locations.forEach((location: string) => {
        const country = detectCountryFromLocation(location);
        if (country !== selectedCountry) return; // Filtrer par pays sélectionné
        
        const cityName = extractCityFromLocation(location);
        const coordinates = getCityCoordinates(cityName, selectedCountry);
        
        if (!acc[cityName]) {
          acc[cityName] = {
            city: cityName,
            coordinates,
            total: 0,
            candidateIds: new Set()
          };
        }
        
        acc[cityName].total += 1;
        acc[cityName].candidateIds.add(pref.user_id);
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
                     <div className="h-80 w-full rounded-lg bg-muted/20 flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                       <div className="text-center">
                         <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                         <h4 className="font-medium text-foreground mb-2">Visualisation géographique</h4>
                         <p className="text-sm text-muted-foreground">
                           {Object.values(currentLocationData).length} ville{Object.values(currentLocationData).length > 1 ? 's' : ''} avec des candidats
                         </p>
                         <p className="text-xs text-muted-foreground mt-2">
                           Carte interactive en développement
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
                       {Object.values(currentLocationData).length === 0 ? (
                         <div className="text-center py-6 text-muted-foreground">
                           <Users className="h-8 w-8 mx-auto mb-2" />
                           <p>Aucun candidat trouvé pour {getCountryName(selectedCountry)}</p>
                         </div>
                       ) : Object.values(currentLocationData)
                         .filter((item: any) => item.total >= minCandidatesPerLocation)
                         .sort((a: any, b: any) => b.total - a.total)
                         .slice(0, 10)
                         .map((item: any, index) => (
                           <div key={index} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                             <div>
                               <span className="font-medium">{item.city}</span>
                               <Badge variant="secondary" className="ml-2">
                                 {item.total} candidat{item.total > 1 ? 's' : ''}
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
                       {mobilityPreferencesData.length === 0 ? (
                         <div className="text-center py-6 text-muted-foreground">
                           <Target className="h-8 w-8 mx-auto mb-2" />
                           <p>Aucune préférence de mobilité pour {getCountryName(selectedCountry)}</p>
                         </div>
                       ) : mobilityPreferencesData
                         .filter((item: any) => item.total >= minCandidatesPerLocation)
                         .sort((a: any, b: any) => b.total - a.total)
                         .slice(0, 10)
                         .map((item: any, index) => (
                           <div key={index} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                             <span className="font-medium">{item.city}</span>
                             <Badge variant="outline">
                               {item.total} candidat{item.total > 1 ? 's' : ''} intéressé{item.total > 1 ? 's' : ''}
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

// Détecter le pays à partir de la localisation
function detectCountryFromLocation(location: string): string {
  if (!location) return 'FR';
  
  const locationLower = location.toLowerCase();
  
  // Détection par patterns spécifiques
  if (locationLower.includes('(ch)') || 
      locationLower.includes('switzerland') || 
      locationLower.includes('suisse') ||
      locationLower.includes('schweiz') ||
      locationLower.includes('geneva') ||
      locationLower.includes('genève') ||
      locationLower.includes('zurich') ||
      locationLower.includes('lausanne') ||
      locationLower.includes('basel') ||
      locationLower.includes('bern')) {
    return 'CH';
  }
  
  if (locationLower.includes('(be)') || 
      locationLower.includes('belgium') || 
      locationLower.includes('belgique') ||
      locationLower.includes('brussels') ||
      locationLower.includes('bruxelles')) {
    return 'BE';
  }
  
  if (locationLower.includes('(lu)') || 
      locationLower.includes('luxembourg')) {
    return 'LU';
  }
  
  if (locationLower.includes('(ca)') || 
      locationLower.includes('canada')) {
    return 'CA';
  }
  
  // Par défaut, France
  return 'FR';
}

// Extraire le nom de la ville à partir de la localisation
function extractCityFromLocation(location: string): string {
  if (!location) return 'Non spécifié';
  
  // Nettoyer et extraire la ville
  let city = location.split(',')[0]?.trim() || location;
  
  // Supprimer les codes pays entre parenthèses
  city = city.replace(/\s*\([A-Z]{2}\)\s*$/, '');
  
  // Cas spéciaux pour normaliser les noms
  const cityMappings: { [key: string]: string } = {
    'genève': 'Genève',
    'geneva': 'Genève',
    'zurich': 'Zurich',
    'zürich': 'Zurich',
    'lausanne': 'Lausanne',
    'basel': 'Bâle',
    'bern': 'Berne',
    'paris': 'Paris',
    'lyon': 'Lyon',
    'marseille': 'Marseille'
  };
  
  const normalizedCity = cityMappings[city.toLowerCase()] || city;
  return normalizedCity || 'Non spécifié';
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
      'Genève': [46.2044, 6.1432],
      'Geneva': [46.2044, 6.1432],
      'Bâle': [47.5596, 7.5886],
      'Basel': [47.5596, 7.5886],
      'Berne': [46.9481, 7.4474],
      'Bern': [46.9481, 7.4474],
      'Lausanne': [46.5197, 6.6323]
    },
    'BE': {
      'Brussels': [50.8503, 4.3517],
      'Bruxelles': [50.8503, 4.3517],
      'Antwerp': [51.2194, 4.4025],
      'Anvers': [51.2194, 4.4025],
      'Ghent': [51.0543, 3.7174],
      'Gand': [51.0543, 3.7174]
    }
  };

  return coordinates[country]?.[city] || null;
}

export default GeographicalAnalytics;