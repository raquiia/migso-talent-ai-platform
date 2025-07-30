import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  Clock,
  Target,
  Users,
  Brain,
  Upload,
  Calendar,
  Database,
  UserCheck,
  ArrowRight
} from "lucide-react";

const BusinessPresentation = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Solution de Screening Intelligent PMO
          </h1>
          <p className="text-lg text-muted-foreground">
            De la candidature à l'ATS en mode industrialisé par l'IA
          </p>
        </div>

        {/* KPIs Essentiels */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="text-center p-4">
            <CardContent className="p-0">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-primary">85%</div>
              <div className="text-sm text-muted-foreground">ROI T1</div>
            </CardContent>
          </Card>
          
          <Card className="text-center p-4">
            <CardContent className="p-0">
              <Clock className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">15 min</div>
              <div className="text-sm text-muted-foreground">Time-to-Screen</div>
            </CardContent>
          </Card>
          
          <Card className="text-center p-4">
            <CardContent className="p-0">
              <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">92%</div>
              <div className="text-sm text-muted-foreground">Précision IA</div>
            </CardContent>
          </Card>
          
          <Card className="text-center p-4">
            <CardContent className="p-0">
              <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600">+40%</div>
              <div className="text-sm text-muted-foreground">Conversion</div>
            </CardContent>
          </Card>
        </div>

        {/* Workflow Central */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-center text-xl">
              Workflow Automatisé Complet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              
              <div className="flex flex-col items-center p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold mb-2">1</div>
                <Upload className="h-6 w-6 text-primary mb-2" />
                <h4 className="font-semibold text-sm text-center">Candidature</h4>
                <p className="text-xs text-muted-foreground text-center">CV + Questionnaire</p>
              </div>

              <div className="flex flex-col items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold mb-2">2</div>
                <Brain className="h-6 w-6 text-blue-600 mb-2" />
                <h4 className="font-semibold text-sm text-center">Analyse IA</h4>
                <p className="text-xs text-muted-foreground text-center">GPT-4 Scoring</p>
              </div>

              <div className="flex flex-col items-center p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mb-2">3</div>
                <Target className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm text-center">Matching</h4>
                <p className="text-xs text-muted-foreground text-center">Éval 360°</p>
              </div>

              <div className="flex flex-col items-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold mb-2">4</div>
                <UserCheck className="h-6 w-6 text-purple-600 mb-2" />
                <h4 className="font-semibold text-sm text-center">Qualification</h4>
                <p className="text-xs text-muted-foreground text-center">Feedback Auto</p>
              </div>

              <div className="flex flex-col items-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold mb-2">5</div>
                <Calendar className="h-6 w-6 text-orange-600 mb-2" />
                <h4 className="font-semibold text-sm text-center">RDV BM</h4>
                <p className="text-xs text-muted-foreground text-center">Teams Booking</p>
              </div>

              <div className="flex flex-col items-center p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white font-bold mb-2">6</div>
                <Database className="h-6 w-6 text-red-600 mb-2" />
                <h4 className="font-semibold text-sm text-center">Transfer ATS</h4>
                <p className="text-xs text-muted-foreground text-center">Données Complètes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Valeur Ajoutée Business */}
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-center">Valeur Ajoutée Business</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="text-center space-y-3">
                <Users className="h-8 w-8 text-primary mx-auto" />
                <h4 className="font-semibold">Expérience Candidat Optimisée</h4>
                <p className="text-sm text-muted-foreground">Process fluide et intuitif avec feedback automatique personnalisé</p>
              </div>

              <div className="text-center space-y-3">
                <Target className="h-8 w-8 text-green-600 mx-auto" />
                <h4 className="font-semibold">Qualité Screening Cohérente</h4>
                <p className="text-sm text-muted-foreground">Évaluation standardisée et objective pour tous les candidats PMO</p>
              </div>

              <div className="text-center space-y-3">
                <TrendingUp className="h-8 w-8 text-blue-600 mx-auto" />
                <h4 className="font-semibold">Process Scalable</h4>
                <p className="text-sm text-muted-foreground">Montée en charge automatique sans dégradation de qualité</p>
              </div>

              <div className="text-center space-y-3">
                <Database className="h-8 w-8 text-purple-600 mx-auto" />
                <h4 className="font-semibold">Intégration Native ATS</h4>
                <p className="text-sm text-muted-foreground">Données structurées prêtes pour système de recrutement existant</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Phase 2 */}
        <Card className="shadow-xl border-primary/30 bg-primary/5">
          <CardContent className="p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-primary">
              🚀 Transformation Digitale Recrutement
            </h2>
            <p className="text-muted-foreground">
              Premier screening IA PMO industrialisé • Microsoft Integration native • Prêt pour Phase 2 ATS
            </p>
            <div className="flex items-center justify-center gap-2 text-sm">
              <span className="text-green-600 font-semibold">Phase 1 Opérationnelle</span>
              <ArrowRight className="h-4 w-4" />
              <span className="text-primary font-semibold">Phase 2 ATS Ready</span>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default BusinessPresentation;