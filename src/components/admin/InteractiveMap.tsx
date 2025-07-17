import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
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
}

const getCountryCenter = (code: string): [number, number] => {
  const centers: Record<string, [number, number]> = {
    'FR': [46.603354, 1.888334],
    'CH': [46.818188, 8.227512],
    'BE': [50.503887, 4.469936],
    'DE': [51.165691, 10.451526],
    'IT': [41.87194, 12.56738],
    'ES': [40.463667, -3.74922],
    'GB': [55.378051, -3.435973],
    'NL': [52.132633, 5.291266],
  };
  return centers[code] || [46.603354, 1.888334];
};

const getPointRadius = (count: number, maxCount: number): number => {
  const minRadius = 8;
  const maxRadius = 30;
  if (maxCount <= 1) return minRadius;
  
  const ratio = count / maxCount;
  return minRadius + (maxRadius - minRadius) * ratio;
};

const getPointColor = (type: 'current' | 'mobility'): string => {
  return type === 'current' ? '#3b82f6' : '#10b981';
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ points, country, type }) => {
  const center = getCountryCenter(country);
  const maxCount = Math.max(...points.map(p => p.count), 1);

  if (points.length === 0) {
    return (
      <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground">Aucune donnée à afficher pour ce pays</p>
      </div>
    );
  }

  return (
    <div className="h-64 rounded-lg overflow-hidden border">
      {/* @ts-ignore */}
      <MapContainer
        // @ts-ignore
        center={center}
        zoom={country === 'CH' ? 8 : 6}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        
        {points.map((point, index) => {
          const radius = getPointRadius(point.count, maxCount);
          const color = getPointColor(type);
          const acceptanceRate = point.count > 0 ? (point.acceptedCount / point.count * 100).toFixed(1) : '0';
          
          return (
            // @ts-ignore
            <CircleMarker
              key={`${point.city}-${index}`}
              // @ts-ignore
              center={point.coordinates}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.6,
                weight: 2,
              }}
              // @ts-ignore
              radius={radius}
            >
              <Tooltip>
                <div className="text-sm">
                  <div className="font-semibold">{point.city}</div>
                  <div>{point.count} candidat{point.count > 1 ? 's' : ''}</div>
                  <div>{point.acceptedCount} accepté{point.acceptedCount > 1 ? 's' : ''}</div>
                  <div>{acceptanceRate}% de taux d'acceptation</div>
                </div>
              </Tooltip>
              
              <Popup>
                <div className="text-sm">
                  <h3 className="font-semibold text-lg mb-2">{point.city}</h3>
                  <div className="space-y-1">
                    <div>
                      <span className="font-medium">
                        {type === 'current' ? 'Candidats localisés' : 'Candidats intéressés'}: 
                      </span> {point.count}
                    </div>
                    <div>
                      <span className="font-medium">Acceptés:</span> {point.acceptedCount}
                    </div>
                    <div>
                      <span className="font-medium">Taux d'acceptation:</span> {acceptanceRate}%
                    </div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
};