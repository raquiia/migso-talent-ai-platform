import { Badge } from "@/components/ui/badge";
import { Building2, Cpu, ShoppingCart, Factory, Globe, Heart, Car, Home, Briefcase, Zap } from "lucide-react";
import { SmartDataDisplay, createDataSource } from "./SmartDataDisplay";

interface SectorRankingDisplayProps {
  sectors: string[];
  cvSectors?: string[];
  showRanking?: boolean;
  className?: string;
}

const SectorRankingDisplay = ({ 
  sectors, 
  cvSectors, 
  showRanking = true, 
  className = "" 
}: SectorRankingDisplayProps) => {
  
  // Map sectors to icons
  const getSectorIcon = (sector: string) => {
    const sectorLower = sector.toLowerCase();
    if (sectorLower.includes('it') || sectorLower.includes('digital') || sectorLower.includes('tech')) return Cpu;
    if (sectorLower.includes('retail') || sectorLower.includes('commerce')) return ShoppingCart;
    if (sectorLower.includes('industrie') || sectorLower.includes('manufacturing')) return Factory;
    if (sectorLower.includes('finance') || sectorLower.includes('banque')) return Briefcase;
    if (sectorLower.includes('santé') || sectorLower.includes('health')) return Heart;
    if (sectorLower.includes('transport') || sectorLower.includes('automobile')) return Car;
    if (sectorLower.includes('immobilier') || sectorLower.includes('construction')) return Home;
    if (sectorLower.includes('énergie') || sectorLower.includes('energy')) return Zap;
    return Building2;
  };

  // Get priority colors
  const getPriorityColor = (index: number) => {
    const colors = [
      'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white',
      'bg-gradient-to-r from-blue-500 to-blue-600 text-white',
      'bg-gradient-to-r from-purple-500 to-purple-600 text-white',
      'bg-gradient-to-r from-orange-500 to-orange-600 text-white',
      'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
    ];
    return colors[index] || 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
  };

  const getPriorityLabel = (index: number) => {
    const labels = ['Secteur favori', '2ème choix', '3ème choix', '4ème choix', '5ème choix'];
    return labels[index] || `${index + 1}ème choix`;
  };

  // Get card size based on priority
  const getCardSize = (index: number) => {
    if (index === 0) return 'col-span-2'; // First choice takes more space
    return 'col-span-1';
  };

  // If no sectors or only one sector, use simple display
  if (!sectors || sectors.length <= 1) {
    return (
      <SmartDataDisplay
        label="Secteurs d'activité"
        data={createDataSource(cvSectors, sectors, [])}
        displayType="array"
        emptyText="Aucun secteur renseigné"
        className={className}
      />
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Secteurs d'intérêt par priorité</h3>
        {cvSectors && cvSectors.length > 0 && (
          <Badge variant="outline" className="text-xs">
            <Cpu className="w-3 h-3 mr-1" />
            IA détectée
          </Badge>
        )}
      </div>

      {showRanking ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {sectors.slice(0, 6).map((sector, index) => {
            const Icon = getSectorIcon(sector);
            const isFirstChoice = index === 0;
            
            return (
              <div
                key={index}
                className={`
                  ${getCardSize(index)} 
                  ${isFirstChoice ? 'md:row-span-1' : ''} 
                  relative overflow-hidden rounded-lg border-2 
                  ${isFirstChoice ? 'border-emerald-200 bg-emerald-50/50' : 'border-border bg-card'}
                  hover:shadow-lg transition-all duration-200 group
                `}
              >
                {/* Priority badge */}
                <div className={`
                  absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium
                  ${getPriorityColor(index)}
                `}>
                  #{index + 1}
                </div>

                <div className={`p-4 ${isFirstChoice ? 'pt-8' : 'pt-8'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`
                      p-2 rounded-lg 
                      ${isFirstChoice ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}
                      group-hover:scale-110 transition-transform duration-200
                    `}>
                      <Icon className={`h-${isFirstChoice ? '6' : '5'} w-${isFirstChoice ? '6' : '5'}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className={`
                        font-medium leading-tight line-clamp-2
                        ${isFirstChoice ? 'text-base text-emerald-900' : 'text-sm'}
                      `}>
                        {sector}
                      </h4>
                      
                      <p className={`
                        text-xs mt-1 font-medium
                        ${isFirstChoice ? 'text-emerald-600' : 'text-muted-foreground'}
                      `}>
                        {getPriorityLabel(index)}
                      </p>

                      {/* Progress indicator */}
                      <div className="mt-3">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`
                              h-1.5 rounded-full transition-all duration-500
                              ${isFirstChoice ? 'bg-emerald-500' : 'bg-blue-400'}
                            `}
                            style={{ width: `${100 - (index * 15)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {sectors.map((sector, index) => {
            const Icon = getSectorIcon(sector);
            return (
              <Badge
                key={index}
                variant="outline"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm hover:bg-muted/50 transition-colors"
              >
                <Icon className="h-3 w-3" />
                {sector}
              </Badge>
            );
          })}
        </div>
      )}

      {sectors.length > 6 && (
        <div className="text-center">
          <Badge variant="secondary" className="text-xs">
            +{sectors.length - 6} autres secteurs
          </Badge>
        </div>
      )}
    </div>
  );
};

export default SectorRankingDisplay;