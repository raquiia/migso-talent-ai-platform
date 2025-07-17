import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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
  onCityClick?: (cityName: string) => void;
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

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ points, country, type, onCityClick }) => {
  const maxCount = Math.max(...points.map(p => p.count), 1);

  if (points.length === 0) {
    return (
      <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground">Aucune donnée à afficher pour {getCountryName(country)}</p>
      </div>
    );
  }

  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  // Country center coordinates for map centering
  const countryCenter: Record<string, [number, number]> = {
    'FR': [46.603354, 1.888334],
    'CH': [46.818188, 8.227512],
    'BE': [50.503887, 4.469936],
    'DE': [51.165691, 10.451526],
    'IT': [41.87194, 12.56738],
    'ES': [40.463667, -3.74922],
    'GB': [55.378051, -3.435973],
    'NL': [52.132633, 5.291266],
  };

  useEffect(() => {
    if (!mapRef.current || points.length === 0) return;

    // Clean up existing map
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
    }

    // Initialize map
    const center = countryCenter[country] || [48.8566, 2.3522]; // Default to Paris
    const map = L.map(mapRef.current).setView(center, country === 'CH' ? 8 : 6);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add markers for each point
    points.forEach((point) => {
      if (point.coordinates) {
        const [lat, lng] = point.coordinates;
        const radius = Math.max(5, (point.count / maxCount) * 20);
        const color = type === 'current' ? '#3b82f6' : '#10b981';
        const acceptanceRate = point.count > 0 ? (point.acceptedCount / point.count * 100).toFixed(0) : '0';

        const circle = L.circleMarker([lat, lng], {
          radius: radius,
          fillColor: color,
          color: color,
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.6
        }).addTo(map);

        // Add click handler
        if (onCityClick) {
          circle.on('click', () => {
            onCityClick(point.city);
          });
          circle.getElement()!.style.cursor = 'pointer';
        }

        // Add popup with information
        const popupContent = `
          <div style="text-align: center; min-width: 120px;">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">${point.city}</h3>
            <p style="margin: 4px 0;">${point.count} candidat${point.count > 1 ? 's' : ''}</p>
            ${type === 'current' && point.acceptedCount > 0 
              ? `<p style="margin: 4px 0; color: #10b981;">${acceptanceRate}% acceptés</p>` 
              : ''
            }
          </div>
        `;
        
        circle.bindPopup(popupContent);
      }
    });

    // Fit map to show all markers
    if (points.length > 0) {
      const validPoints = points.filter(p => p.coordinates);
      if (validPoints.length > 0) {
        const group = new L.featureGroup(
          validPoints.map(p => L.marker(p.coordinates!))
        );
        map.fitBounds(group.getBounds().pad(0.1));
      }
    }

    leafletMapRef.current = map;

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [points, country, type, maxCount]);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h4 className="font-semibold text-lg mb-2">
          {type === 'current' ? 'Localisation des candidats' : 'Préférences de mobilité'}
        </h4>
        <p className="text-sm text-muted-foreground">
          {getCountryName(country)} - {points.length} ville{points.length > 1 ? 's' : ''}
        </p>
      </div>
      
      <div 
        ref={mapRef} 
        className="h-64 rounded-lg overflow-hidden border shadow-sm"
        style={{ minHeight: '256px' }}
      />
      
      {/* Legend and city list */}
      <div className="grid grid-cols-2 gap-3">
        {points.slice(0, 6).map((point, index) => {
          const size = Math.max(8, (point.count / maxCount) * 24);
          const acceptanceRate = point.count > 0 ? (point.acceptedCount / point.count * 100).toFixed(0) : '0';
          
          return (
            <div key={index} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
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
        <p className="text-xs text-muted-foreground text-center">
          Et {points.length - 6} autre{points.length - 6 > 1 ? 's' : ''} ville{points.length - 6 > 1 ? 's' : ''}...
        </p>
      )}
    </div>
  );
};