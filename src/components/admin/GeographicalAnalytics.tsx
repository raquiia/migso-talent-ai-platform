import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Users, Download, Target } from 'lucide-react';
import { InteractiveMap } from './InteractiveMap';
import { CityDetailsModal } from './CityDetailsModal';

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
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);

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
        // Normaliser la location pour gérer les formats variés
        const normalizedLocation = location.trim();
        const country = detectCountryFromLocation(normalizedLocation);
        if (country !== selectedCountry) return; // Filtrer par pays sélectionné
        
        const cityName = extractCityFromLocation(normalizedLocation);
        const coordinates = getCityCoordinates(cityName, selectedCountry);
        
        if (!acc[cityName]) {
          acc[cityName] = {
            city: cityName,
            coordinates,
            total: 0,
            candidateIds: new Set(),
            candidates: []
          };
        }
        
        acc[cityName].total += 1;
        acc[cityName].candidateIds.add(pref.user_id);
        
        // Ajouter le candidat à la liste pour cette ville
        const candidate = candidates.find(c => c.id === pref.user_id);
        if (candidate && !acc[cityName].candidates.find((c: any) => c.id === candidate.id)) {
          acc[cityName].candidates.push(candidate);
        }
      });
      
      return acc;
    }, {});

    return Object.values(prefsByLocation);
  }, [missionPreferences, selectedCountry, candidates]);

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

  const handleCityClick = (cityName: string) => {
    setSelectedCity(cityName);
    setIsModalOpen(true);
  };

  const getSelectedCityCandidates = () => {
    if (activeTab === 'current-location') {
      const cityData = currentLocationData[selectedCity] as any;
      return cityData?.candidates || [];
    } else {
      const cityData = mobilityPreferencesData.find((item: any) => item.city === selectedCity) as any;
      return cityData?.candidates || [];
    }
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
                     <InteractiveMap 
                       points={Object.values(currentLocationData).map((item: any) => ({
                         city: item.city,
                         coordinates: getCityCoordinates(item.city, selectedCountry) || [0, 0],
                         count: item.total,
                         acceptedCount: item.accepted
                       }))}
                       country={selectedCountry}
                       type="current"
                       onCityClick={handleCityClick}
                     />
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
                           <Button
                             key={index}
                             variant="ghost"
                             className="flex justify-between items-center p-3 bg-muted/50 rounded-lg h-auto hover:bg-muted/70 cursor-pointer w-full"
                             onClick={() => handleCityClick(item.city)}
                           >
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
                           </Button>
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
                     <InteractiveMap 
                       points={mobilityPreferencesData.map((item: any) => ({
                         city: item.city,
                         coordinates: getCityCoordinates(item.city, selectedCountry) || [0, 0],
                         count: item.total,
                         acceptedCount: 0
                       }))}
                       country={selectedCountry}
                       type="mobility"
                       onCityClick={handleCityClick}
                     />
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
                           <Button
                             key={index}
                             variant="ghost"
                             className="flex justify-between items-center p-3 bg-muted/50 rounded-lg h-auto hover:bg-muted/70 cursor-pointer w-full"
                             onClick={() => handleCityClick(item.city)}
                           >
                             <span className="font-medium">{item.city}</span>
                             <Badge variant="outline">
                               {item.total} candidat{item.total > 1 ? 's' : ''} intéressé{item.total > 1 ? 's' : ''}
                             </Badge>
                           </Button>
                         ))}
                     </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <CityDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        cityName={selectedCity}
        candidates={getSelectedCityCandidates()}
        type={activeTab as 'current' | 'mobility'}
      />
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

// Détecter le pays à partir de la localisation avec logique améliorée
function detectCountryFromLocation(location: string): string {
  if (!location) return 'FR';
  
  const locationLower = location.toLowerCase().trim();
  
  // 1. Détection directe du code pays entre parenthèses (ex: "Genève (CH)")
  const countryCodeMatch = location.match(/\(([A-Z]{2})\)/);
  if (countryCodeMatch) {
    return countryCodeMatch[1];
  }
  
  // 2. Patterns explicites par pays
  if (locationLower.includes('(ch)') || 
      locationLower.includes('switzerland') || 
      locationLower.includes('suisse') ||
      locationLower.includes('schweiz') ||
      locationLower.includes(', ch') ||
      locationLower.endsWith(' ch')) {
    return 'CH';
  }
  
  if (locationLower.includes('(be)') || 
      locationLower.includes('belgium') || 
      locationLower.includes('belgique') ||
      locationLower.includes('brussels') ||
      locationLower.includes('bruxelles') ||
      locationLower.includes(', be') ||
      locationLower.endsWith(' be')) {
    return 'BE';
  }
  
  if (locationLower.includes('(lu)') || 
      locationLower.includes('luxembourg') ||
      locationLower.includes(', lu') ||
      locationLower.endsWith(' lu')) {
    return 'LU';
  }
  
  if (locationLower.includes('(ca)') || 
      locationLower.includes('canada') ||
      locationLower.includes(', ca') ||
      locationLower.endsWith(' ca')) {
    return 'CA';
  }
  
  if (locationLower.includes('(us)') || 
      locationLower.includes('united states') ||
      locationLower.includes('usa') ||
      locationLower.includes(', us') ||
      locationLower.endsWith(' us')) {
    return 'US';
  }
  
  // 3. Mapping par ville connue avec base de données étendue
  const cityName = extractCityFromLocation(location).toLowerCase();
  const cityToCountryMap = getCityToCountryMapping();
  
  if (cityToCountryMap[cityName]) {
    return cityToCountryMap[cityName];
  }
  
  // 4. Par défaut, France
  return 'FR';
}

// Base de données des villes vers pays
function getCityToCountryMapping(): { [key: string]: string } {
  return {
    // Suisse
    'geneva': 'CH', 'genève': 'CH', 'zurich': 'CH', 'zürich': 'CH',
    'lausanne': 'CH', 'basel': 'CH', 'bâle': 'CH', 'bern': 'CH', 'berne': 'CH',
    'winterthur': 'CH', 'lucerne': 'CH', 'st. gallen': 'CH', 'lugano': 'CH',
    'biel': 'CH', 'bienne': 'CH', 'thun': 'CH', 'köniz': 'CH',
    'la chaux-de-fonds': 'CH', 'schaffhausen': 'CH', 'fribourg': 'CH',
    'vernier': 'CH', 'chur': 'CH', 'neuchâtel': 'CH', 'uster': 'CH',
    'sion': 'CH', 'lancy': 'CH', 'yverdon-les-bains': 'CH', 'emmen': 'CH',
    'zug': 'CH', 'kriens': 'CH', 'dübendorf': 'CH', 'dietikon': 'CH',
    'montreux': 'CH', 'frauenfeld': 'CH', 'wetzikon': 'CH', 'baar': 'CH',
    'riehen': 'CH', 'allschwil': 'CH', 'renens': 'CH', 'bulle': 'CH',
    'horgen': 'CH', 'nyon': 'CH', 'meyrin': 'CH', 'wädenswil': 'CH',
    'carouge': 'CH', 'la tour-de-peilz': 'CH', 'auvernier': 'CH',
    
    // France (principales villes)
    'paris': 'FR', 'lyon': 'FR', 'marseille': 'FR', 'toulouse': 'FR',
    'nice': 'FR', 'nantes': 'FR', 'strasbourg': 'FR', 'montpellier': 'FR',
    'bordeaux': 'FR', 'lille': 'FR', 'rennes': 'FR', 'reims': 'FR',
    'le havre': 'FR', 'saint-étienne': 'FR', 'toulon': 'FR', 'grenoble': 'FR',
    'dijon': 'FR', 'angers': 'FR', 'nîmes': 'FR', 'villeurbanne': 'FR',
    'saint-denis': 'FR', 'le mans': 'FR', 'aix-en-provence': 'FR',
    'clermont-ferrand': 'FR', 'brest': 'FR', 'tours': 'FR', 'limoges': 'FR',
    'amiens': 'FR', 'annecy': 'FR', 'perpignan': 'FR', 'metz': 'FR',
    'besançon': 'FR', 'boulogne-billancourt': 'FR', 'orléans': 'FR',
    'mulhouse': 'FR', 'rouen': 'FR', 'saint-paul': 'FR', 'caen': 'FR',
    
    // Belgique
    'brussels': 'BE', 'bruxelles': 'BE', 'antwerp': 'BE', 'anvers': 'BE',
    'ghent': 'BE', 'gand': 'BE', 'charleroi': 'BE', 'liège': 'BE',
    'bruges': 'BE', 'brugge': 'BE', 'namur': 'BE', 'leuven': 'BE',
    'mons': 'BE', 'aalst': 'BE', 'la louvière': 'BE', 'kortrijk': 'BE',
    'hasselt': 'BE', 'sint-niklaas': 'BE', 'ostend': 'BE', 'tournai': 'BE',
    
    // Luxembourg
    'luxembourg': 'LU', 'luxembourg-ville': 'LU', 'esch-sur-alzette': 'LU',
    'differdange': 'LU', 'dudelange': 'LU', 'ettelbruck': 'LU',
    
    // Canada (principales villes)
    'toronto': 'CA', 'montreal': 'CA', 'montréal': 'CA', 'vancouver': 'CA',
    'calgary': 'CA', 'ottawa': 'CA', 'edmonton': 'CA', 'quebec': 'CA',
    'québec': 'CA', 'winnipeg': 'CA', 'hamilton': 'CA', 'kitchener': 'CA',
    'london': 'CA', 'victoria': 'CA', 'halifax': 'CA', 'oshawa': 'CA',
    'windsor': 'CA', 'saskatoon': 'CA', 'regina': 'CA', 'sherbrooke': 'CA',
    'st. johns': 'CA', 'barrie': 'CA', 'kelowna': 'CA', 'abbotsford': 'CA',
    'greater sudbury': 'CA', 'kingston': 'CA', 'saguenay': 'CA',
    'trois-rivières': 'CA', 'guelph': 'CA', 'cambridge': 'CA',
    'whitby': 'CA', 'brantford': 'CA', 'richmond hill': 'CA', 'nanaimo': 'CA',
    'peterborough': 'CA', 'chilliwack': 'CA', 'north bay': 'CA',
    'prince george': 'CA', 'lethbridge': 'CA', 'kamloops': 'CA',
    'red deer': 'CA', 'medicine hat': 'CA', 'brandon': 'CA',
    
    // États-Unis (villes principales)
    'new york': 'US', 'los angeles': 'US', 'chicago': 'US', 'houston': 'US',
    'phoenix': 'US', 'philadelphia': 'US', 'san antonio': 'US', 'san diego': 'US',
    'dallas': 'US', 'san jose': 'US', 'austin': 'US', 'jacksonville': 'US',
    'fort worth': 'US', 'columbus': 'US', 'charlotte': 'US', 'san francisco': 'US',
    'indianapolis': 'US', 'seattle': 'US', 'denver': 'US', 'washington': 'US',
    'boston': 'US', 'el paso': 'US', 'detroit': 'US', 'nashville': 'US',
    'memphis': 'US', 'portland': 'US', 'oklahoma city': 'US', 'las vegas': 'US',
    'louisville': 'US', 'baltimore': 'US', 'milwaukee': 'US', 'albuquerque': 'US',
    'tucson': 'US', 'fresno': 'US', 'mesa': 'US', 'sacramento': 'US',
    'atlanta': 'US', 'kansas city': 'US', 'colorado springs': 'US',
    'omaha': 'US', 'raleigh': 'US', 'miami': 'US', 'long beach': 'US',
    'virginia beach': 'US', 'oakland': 'US', 'minneapolis': 'US',
    'tulsa': 'US', 'arlington': 'US', 'new orleans': 'US', 'wichita': 'US',
  };
}

function extractCityFromLocation(location: string): string {
  if (!location) return 'Ville inconnue';
  
  let cityName = location.trim();
  
  // 1. Enlever le code pays entre parenthèses
  cityName = cityName.replace(/\s*\([A-Z]{2}\)\s*$/, '');
  
  // 2. Prendre la première partie avant toute virgule ou séparateur
  cityName = cityName.split(',')[0].trim();
  cityName = cityName.split('-')[0].trim();
  cityName = cityName.split('/')[0].trim();
  
  // 3. Normalisation des noms de villes
  const normalizations = getCityNormalizations();
  const normalizedKey = cityName.toLowerCase();
  
  if (normalizations[normalizedKey]) {
    return normalizations[normalizedKey];
  }
  
  return cityName || 'Ville inconnue';
}

function getCityNormalizations(): { [key: string]: string } {
  return {
    'geneve': 'Genève',
    'zurich': 'Zurich', 
    'bale': 'Bâle',
    'berne': 'Bern',
    'lausane': 'Lausanne',
    'st-gallen': 'St. Gallen',
    'neuchatel': 'Neuchâtel',
    'bruxelles': 'Brussels',
    'anvers': 'Antwerp',
    'gand': 'Ghent',
    'liege': 'Liège',
    'quebec': 'Québec',
    'montreal': 'Montréal',
  };
}

function getCityCoordinates(city: string, country: string): [number, number] | null {
  // Base de données simplifiée des coordonnées des principales villes
  const coordinates: { [key: string]: [number, number] } = {
    // France
    'Paris': [48.8566, 2.3522],
    'Lyon': [45.7640, 4.8357],
    'Marseille': [43.2965, 5.3698],
    'Toulouse': [43.6047, 1.4442],
    'Nice': [43.7102, 7.2620],
    'Nantes': [47.2184, -1.5536],
    'Strasbourg': [48.5734, 7.7521],
    'Montpellier': [43.6108, 3.8767],
    'Bordeaux': [44.8378, -0.5792],
    'Lille': [50.6292, 3.0573],
    
    // Suisse
    'Genève': [46.2044, 6.1432],
    'Zurich': [47.3769, 8.5417],
    'Bâle': [47.5596, 7.5886],
    'Bern': [46.9481, 7.4474],
    'Lausanne': [46.5197, 6.6323],
    'Winterthur': [47.4979, 8.7240],
    'Lucerne': [47.0502, 8.3093],
    'St. Gallen': [47.4245, 9.3767],
    'Lugano': [46.0101, 8.9601],
    'Neuchâtel': [47.0000, 6.9500],
    
    // Belgique
    'Brussels': [50.8503, 4.3517],
    'Antwerp': [51.2194, 4.4025],
    'Ghent': [51.0543, 3.7174],
    'Charleroi': [50.4108, 4.4446],
    'Liège': [50.6326, 5.5797],
    'Bruges': [51.2093, 3.2247],
    
    // Luxembourg
    'Luxembourg': [49.6116, 6.1319],
    
    // Canada
    'Toronto': [43.6532, -79.3832],
    'Montréal': [45.5017, -73.5673],
    'Vancouver': [49.2827, -123.1207],
    'Calgary': [51.0447, -114.0719],
    'Ottawa': [45.4215, -75.6972],
    'Edmonton': [53.5461, -113.4938],
    'Québec': [46.8139, -71.2080],
    
    // États-Unis
    'New York': [40.7128, -74.0060],
    'Los Angeles': [34.0522, -118.2437],
    'Chicago': [41.8781, -87.6298],
    'Houston': [29.7604, -95.3698],
    'Phoenix': [33.4484, -112.0740],
    'Philadelphia': [39.9526, -75.1652],
    'San Antonio': [29.4241, -98.4936],
    'San Diego': [32.7157, -117.1611],
    'Dallas': [32.7767, -96.7970],
    'San Jose': [37.3382, -121.8863],
    'Austin': [30.2672, -97.7431],
    'San Francisco': [37.7749, -122.4194],
    'Seattle': [47.6062, -122.3321],
    'Denver': [39.7392, -104.9903],
    'Washington': [38.9072, -77.0369],
    'Boston': [42.3601, -71.0589],
    'Las Vegas': [36.1699, -115.1398],
    'Portland': [45.5152, -122.6784],
    'Miami': [25.7617, -80.1918],
    'Atlanta': [33.7490, -84.3880],
  };
  
  return coordinates[city] || null;
}

export default GeographicalAnalytics;