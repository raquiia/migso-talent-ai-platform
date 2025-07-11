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
        return <Brain className="h-3 w-3 text-blue-600" />;
      case 'manual':
        return <CheckCircle className="h-3 w-3 text-green-600" />;
      default:
        return <AlertCircle className="h-3 w-3 text-gray-400" />;
    }
  };

  const getSourceBadge = () => {
    switch (data.source) {
      case 'cv_analysis':
        return <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">IA</Badge>;
      case 'manual':
        return <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">Manuel</Badge>;
      default:
        return null;
    }
  };

  const renderValue = () => {
    if (!data.value) {
      return <span className="text-muted-foreground italic">{emptyText}</span>;
    }

    switch (displayType) {
      case 'array':
        if (Array.isArray(data.value)) {
          return (
            <div className="flex flex-wrap gap-1">
              {data.value.map((item: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {item}
                </Badge>
              ))}
            </div>
          );
        }
        return <span className="text-muted-foreground italic">{emptyText}</span>;
      
      case 'badge':
        return <Badge variant="outline">{data.value}</Badge>;
      
      case 'number':
        return <span className="font-semibold">{data.value}</span>;
      
      default:
        return <span>{data.value}</span>;
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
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