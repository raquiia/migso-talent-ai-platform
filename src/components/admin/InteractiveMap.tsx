import React from 'react';

interface MapPoint {
  city: string;
  coordinates: [number, number];
  count: number;
  acceptedCount: number;
}

interface InteractiveMapProps {
  points: MapPoint[];
  country: string;
  type: 'current' | 'mobility';
}

const getCountryName = (code: string): string => {
  const names: Record<string, string> = {
    'FR': 'France',
    'CH': 'Suisse',
    'BE': 'Belgique',
    'DE': 'Allemagne',
    'IT': 'Italie',
    'ES': 'Espagne',
    'GB': 'Royaume-Uni',
    'NL': 'Pays-Bas',
  };
  return names[code] || code;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ points, country, type }) => {
  const maxCount = Math.max(...points.map(p => p.count), 1);

  if (points.length === 0) {
    return (
      <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground">Aucune donnée à afficher pour {getCountryName(country)}</p>
      </div>
    );
  }

  return (
    <div className="h-64 rounded-lg overflow-hidden border bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950">
      <div className="h-full w-full flex flex-col items-center justify-center p-4">
        <div className="text-center mb-4">
          <h4 className="font-semibold text-lg mb-2">
            {type === 'current' ? 'Localisation des candidats' : 'Préférences de mobilité'}
          </h4>
          <p className="text-sm text-muted-foreground mb-4">
            {getCountryName(country)} - {points.length} ville{points.length > 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-3 w-full max-w-md">
          {points.slice(0, 6).map((point, index) => {
            const size = Math.max(8, (point.count / maxCount) * 24);
            const acceptanceRate = point.count > 0 ? (point.acceptedCount / point.count * 100).toFixed(0) : '0';
            
            return (
              <div key={index} className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <div 
                  className={`rounded-full flex-shrink-0 ${type === 'current' ? 'bg-blue-500' : 'bg-green-500'}`}
                  style={{ 
                    width: `${size}px`, 
                    height: `${size}px`,
                    minWidth: '8px',
                    minHeight: '8px'
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{point.city}</div>
                  <div className="text-xs text-muted-foreground">
                    {point.count} candidat{point.count > 1 ? 's' : ''}
                    {type === 'current' && point.acceptedCount > 0 && (
                      <span> • {acceptanceRate}% acceptés</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {points.length > 6 && (
          <p className="text-xs text-muted-foreground mt-3">
            Et {points.length - 6} autre{points.length - 6 > 1 ? 's' : ''} ville{points.length - 6 > 1 ? 's' : ''}...
          </p>
        )}
        
        <div className="mt-4 text-xs text-center text-muted-foreground">
          🗺️ Carte interactive complète bientôt disponible
        </div>
      </div>
    </div>
  );
};