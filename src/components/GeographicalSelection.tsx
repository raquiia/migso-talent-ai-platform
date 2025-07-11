import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin } from 'lucide-react';

const countries = [
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    cities: [
      'Aix-en-Provence',
      'Vitrolles', 
      'Bordeaux',
      'Mérignac',
      'Brest',
      'Cherbourg-en-Cotentin',
      'La Rochelle',
      'Villeneuve d\'Ascq',
      'Lyon',
      'Marseille',
      'Saint-Herblain',
      'Valbonne',
      'Boulogne-Billancourt',
      'Rennes',
      'Saint-Nazaire',
      'La Seyne-sur-Mer',
      'Toulon',
      'Saint-Avertin',
      'Tours'
    ]
  },
  {
    code: 'CH',
    name: 'Suisse',
    flag: '🇨🇭',
    cities: [
      'Lausanne',
      'Fribourg',
      'Bâle',
      'Genève'
    ]
  },
  {
    code: 'ES',
    name: 'Espagne',
    flag: '🇪🇸',
    cities: [
      'Madrid',
      'Barcelone',
      'Séville'
    ]
  }
];

interface GeographicalSelectionProps {
  primaryCountry: string;
  primaryCity: string;
  secondaryCountry: string;
  secondaryCity: string;
  onPrimaryChange: (country: string, city: string) => void;
  onSecondaryChange: (country: string, city: string) => void;
}

const GeographicalSelection = ({
  primaryCountry,
  primaryCity,
  secondaryCountry,
  secondaryCity,
  onPrimaryChange,
  onSecondaryChange
}: GeographicalSelectionProps) => {
  const [availablePrimaryCities, setAvailablePrimaryCities] = useState<string[]>([]);
  const [availableSecondaryCities, setAvailableSecondaryCities] = useState<string[]>([]);

  // Update available cities when primary country changes
  useEffect(() => {
    const country = countries.find(c => c.code === primaryCountry);
    setAvailablePrimaryCities(country ? country.cities : []);
    if (primaryCountry && !country?.cities.includes(primaryCity)) {
      onPrimaryChange(primaryCountry, '');
    }
  }, [primaryCountry]);

  // Update available cities when secondary country changes
  useEffect(() => {
    const country = countries.find(c => c.code === secondaryCountry);
    setAvailableSecondaryCities(country ? country.cities : []);
    if (secondaryCountry && !country?.cities.includes(secondaryCity) && secondaryCity !== 'none-secondary-city') {
      onSecondaryChange(secondaryCountry, 'none-secondary-city');
    }
  }, [secondaryCountry]);

  return (
    <div className="space-y-4">
      <Label className="text-base font-semibold flex items-center gap-2">
        <MapPin className="w-4 h-4" />
        Zones géographiques d'intérêt *
      </Label>
      
      {/* Primary Location */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Ville principale *</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="primaryCountry" className="text-xs text-muted-foreground">Pays</Label>
            <Select value={primaryCountry} onValueChange={(country) => onPrimaryChange(country, '')}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un pays" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="primaryCity" className="text-xs text-muted-foreground">Ville</Label>
            <Select 
              value={primaryCity} 
              onValueChange={(city) => onPrimaryChange(primaryCountry, city)}
              disabled={!primaryCountry}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une ville" />
              </SelectTrigger>
              <SelectContent>
                {availablePrimaryCities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
                <SelectItem value="none" className="text-muted-foreground italic">
                  Aucune de ces villes
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Secondary Location */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Ville secondaire (optionnelle)</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="secondaryCountry" className="text-xs text-muted-foreground">Pays</Label>
            <Select value={secondaryCountry} onValueChange={(country) => onSecondaryChange(country, '')}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un pays" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none-secondary" className="text-muted-foreground italic">
                  Aucun
                </SelectItem>
                {countries.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="secondaryCity" className="text-xs text-muted-foreground">Ville</Label>
            <Select 
              value={secondaryCity} 
              onValueChange={(city) => onSecondaryChange(secondaryCountry, city)}
              disabled={!secondaryCountry}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une ville" />
              </SelectTrigger>
              <SelectContent>
                {secondaryCountry && (
                  <>
                    <SelectItem value="none-secondary-city" className="text-muted-foreground italic">
                      Aucune
                    </SelectItem>
                    {availableSecondaryCities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                    <SelectItem value="none" className="text-muted-foreground italic">
                      Aucune de ces villes
                    </SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {primaryCity === 'none' && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            ⚠️ Si aucune de nos villes ne vous convient, nous ne pourrons malheureusement pas vous proposer de missions.
          </p>
        </div>
      )}
    </div>
  );
};

export default GeographicalSelection;