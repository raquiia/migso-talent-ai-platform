import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Brain } from "lucide-react";

export interface DataSource {
  value: any;
  source: 'cv_analysis' | 'manual' | 'default';
  isProcessed?: boolean;
}

interface SmartDataDisplayProps {
  label: string;
  data: DataSource;
  displayType?: 'text' | 'badge' | 'array' | 'number';
  emptyText?: string;
  className?: string;
}

export const SmartDataDisplay = ({ 
  label, 
  data, 
  displayType = 'text', 
  emptyText = "Non renseigné",
  className = ""
}: SmartDataDisplayProps) => {
  const getSourceIcon = () => {
    switch (data.source) {
      case 'cv_analysis':
        return <Brain className="h-3.5 w-3.5 text-blue-600" />;
      case 'manual':
        return <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />;
      default:
        return <AlertCircle className="h-3.5 w-3.5 text-amber-500" />;
    }
  };

  const getSourceBadge = () => {
    switch (data.source) {
      case 'cv_analysis':
        return (
          <Badge variant="outline" className="text-xs bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border-blue-200 shadow-sm">
            IA
          </Badge>
        );
      case 'manual':
        return (
          <Badge variant="outline" className="text-xs bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-200 shadow-sm">
            Manuel
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 border-amber-200 shadow-sm">
            Défaut
          </Badge>
        );
    }
  };

  const renderValue = () => {
    if (!data.value || (Array.isArray(data.value) && data.value.length === 0)) {
      return (
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          <span className="italic text-sm">{emptyText}</span>
        </div>
      );
    }

    switch (displayType) {
      case 'array':
        if (Array.isArray(data.value)) {
          return (
            <div className="flex flex-wrap gap-1.5">
              {data.value.map((item: string, index: number) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="text-xs px-2.5 py-1 bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  {item}
                </Badge>
              ))}
            </div>
          );
        }
        return (
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            <span className="italic text-sm">{emptyText}</span>
          </div>
        );
      
      case 'badge':
        return (
          <Badge 
            variant="outline" 
            className="px-3 py-1 bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/20 shadow-sm"
          >
            {data.value}
          </Badge>
        );
      
      case 'number':
        return (
          <span className="font-semibold text-foreground bg-gradient-to-r from-primary/10 to-transparent px-2 py-1 rounded-md">
            {data.value}
          </span>
        );
      
      default:
        return (
          <span className="text-foreground font-medium">{data.value}</span>
        );
    }
  };

  return (
    <div className={`group p-4 rounded-lg border border-border/50 bg-gradient-to-br from-card to-card/50 shadow-sm hover:shadow-md transition-all duration-200 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {getSourceIcon()}
          {label}
        </label>
        {getSourceBadge()}
      </div>
      <div className="text-sm">
        {renderValue()}
      </div>
    </div>
  );
};

// Helper function to create DataSource objects
export const createDataSource = (
  cvValue: any, 
  manualValue: any, 
  defaultValue: any = null
): DataSource => {
  if (cvValue !== null && cvValue !== undefined && cvValue !== '') {
    return { value: cvValue, source: 'cv_analysis', isProcessed: true };
  }
  if (manualValue !== null && manualValue !== undefined && manualValue !== '') {
    return { value: manualValue, source: 'manual' };
  }
  return { value: defaultValue, source: 'default' };
};