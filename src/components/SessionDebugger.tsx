import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshCw, AlertTriangle, Info } from "lucide-react";
import { useSession } from "@/hooks/useSession";

export const SessionDebugger = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { sessionId, sessionData, startNewEvaluation, isSessionExpired } = useSession();

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsVisible(true)}
          className="bg-white/90 backdrop-blur-sm border-primary/20"
        >
          <Info className="w-4 h-4 mr-2" />
          Debug Session
        </Button>
      </div>
    );
  }

  const formatSessionAge = () => {
    if (!sessionData.createdAt) return "Inconnue";
    const age = Date.now() - sessionData.createdAt;
    const hours = Math.floor(age / (1000 * 60 * 60));
    const minutes = Math.floor((age % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const hasData = Object.keys(sessionData).some(key => 
    key !== 'createdAt' && sessionData[key as keyof typeof sessionData]
  );

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80">
      <Card className="card-elevated bg-white/95 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Session Debug</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(false)}
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Session Status */}
          <div className="flex items-center gap-2">
            {isSessionExpired() ? (
              <AlertTriangle className="w-4 h-4 text-destructive" />
            ) : (
              <div className="w-2 h-2 bg-success rounded-full" />
            )}
            <span className="text-xs">
              {isSessionExpired() ? "Session expirée" : "Session active"}
            </span>
          </div>

          {/* Session Info */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID:</span>
              <span className="font-mono text-[10px] max-w-[120px] truncate">
                {sessionId.split('-')[0]}...
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Âge:</span>
              <span>{formatSessionAge()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Données:</span>
              <span className={hasData ? "text-orange-600" : "text-green-600"}>
                {hasData ? "Présentes" : "Vierge"}
              </span>
            </div>
          </div>

          {/* Data Summary */}
          {hasData && (
            <div className="p-2 bg-orange-50 rounded text-xs">
              <div className="font-medium text-orange-800 mb-1">Données présentes:</div>
              <div className="space-y-1">
                {Object.entries(sessionData).map(([key, value]) => {
                  if (key === 'createdAt' || !value) return null;
                  return (
                    <div key={key} className="text-orange-700">
                      • {key}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2">
            <Button
              onClick={startNewEvaluation}
              size="sm"
              className="w-full h-8 text-xs"
              variant={hasData ? "default" : "outline"}
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Nouvelle évaluation
            </Button>
            
            {hasData && (
              <div className="text-[10px] text-orange-600 text-center">
                ⚠️ Des données d'une session précédente sont présentes
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};