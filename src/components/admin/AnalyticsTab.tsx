import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from "recharts";
import { 
  BarChart3, Users, TrendingUp, MapPin, UserCheck, UserX, Clock, Star, AlertTriangle, Target, Award, CheckCircle, XCircle,
  Timer, Brain, Zap, Filter, Download, RefreshCw, AlertCircle, TrendingDown
} from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { Progress } from "@/components/ui/progress";
import GeographicalAnalytics from "./GeographicalAnalytics";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--destructive))', 'hsl(var(--warning))'];

const AnalyticsTab = () => {
  const { candidates, refreshData } = useAdminData();
  const [timeRange, setTimeRange] = useState('30d');
  const [minCandidatesPerLocation, setMinCandidatesPerLocation] = useState(3);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [trends, setTrends] = useState({
    candidatesChange: 0,
    todayChange: 0,
    acceptanceChange: 0
  });
  const [analytics, setAnalytics] = useState({
    // Dashboard temps réel
    realTime: {
      pendingApplications: 0,
      avgProcessingTime: 0,
      todayApplications: 0,
      pendingCVAnalysis: 0,
      pendingPMOAssessment: 0,
      pendingHumanReview: 0
    },
    // Performance prescreening
    prescreening: {
      conversionRates: [],
      processingTimeByStage: [],
      aiQualityMetrics: {
        accuracy: 0,
        consistency: 0,
        avgConfidence: 0
      },
      humanVsAI: {
        aiDecisions: 0,
        humanOverrides: 0,
        agreementRate: 0
      }
    },
    // Géographie intelligente
    geography: {
      regions: [],
      topCities: [],
      performanceByRegion: []
    },
    // Métriques de qualité
    quality: {
      scoreDistribution: [],
      sectorPerformance: [],
      educationCorrelation: [],
      rejectionInsights: []
    },
    // KPIs principaux
    kpis: {
      totalCandidates: 0,
      acceptanceRate: 0,
      avgTechnicalScore: 0,
      avgProcessingTime: 0,
      qualityIndex: 0
    }
  });

  // Fonction pour regrouper les localisations par région
  const groupLocationsByRegion = (candidates: any[]) => {
    const regions = {
      'Île-de-France': ['Paris', 'Versailles', 'Nanterre', 'Créteil', 'Boulogne', 'Neuilly', 'Saint-Germain'],
      'Auvergne-Rhône-Alpes': ['Lyon', 'Grenoble', 'Saint-Étienne', 'Chambéry', 'Annecy'],
      'Provence-Alpes-Côte d\'Azur': ['Marseille', 'Nice', 'Toulon', 'Aix-en-Provence', 'Cannes'],
      'Occitanie': ['Toulouse', 'Montpellier', 'Nîmes', 'Perpignan', 'Béziers'],
      'Nouvelle-Aquitaine': ['Bordeaux', 'Limoges', 'Poitiers', 'La Rochelle', 'Pau'],
      'Grand Est': ['Strasbourg', 'Nancy', 'Metz', 'Reims', 'Mulhouse'],
      'Hauts-de-France': ['Lille', 'Amiens', 'Roubaix', 'Tourcoing', 'Calais'],
      'Normandie': ['Rouen', 'Le Havre', 'Caen', 'Cherbourg'],
      'Bretagne': ['Rennes', 'Brest', 'Lorient', 'Saint-Brieuc'],
      'Pays de la Loire': ['Nantes', 'Angers', 'Le Mans', 'Saint-Nazaire'],
      'Centre-Val de Loire': ['Orléans', 'Tours', 'Bourges', 'Blois'],
      'Bourgogne-Franche-Comté': ['Dijon', 'Besançon', 'Chalon-sur-Saône'],
      'Corse': ['Ajaccio', 'Bastia'],
      'International': [] // Pour les candidats hors France
    };

    const regionData: any = {};
    
    candidates.forEach(candidate => {
      const location = candidate.current_location || 'Non spécifié';
      let assignedRegion = 'Autres';
      
      // Chercher la région correspondante
      for (const [regionName, cities] of Object.entries(regions)) {
        if (regionName === 'International') {
          if (!location.includes('France') && !location.includes('FR')) {
            assignedRegion = 'International';
            break;
          }
        } else {
          if (cities.some(city => location.includes(city))) {
            assignedRegion = regionName;
            break;
          }
        }
      }
      
      if (!regionData[assignedRegion]) {
        regionData[assignedRegion] = { total: 0, accepted: 0, locations: new Set() };
      }
      regionData[assignedRegion].total += 1;
      regionData[assignedRegion].locations.add(location);
      if (candidate.application_status === 'accepted') {
        regionData[assignedRegion].accepted += 1;
      }
    });

    return Object.entries(regionData)
      .map(([region, data]: [string, any]) => ({
        region,
        total: data.total,
        accepted: data.accepted,
        acceptanceRate: data.total > 0 ? Math.round((data.accepted / data.total) * 100) : 0,
        cities: data.locations.size
      }))
      .filter(item => item.total >= minCandidatesPerLocation)
      .sort((a, b) => b.total - a.total);
  };

  // Fonction pour calculer les métriques de temps de traitement
  const calculateProcessingMetrics = (candidates: any[]) => {
    const stages = [
      { name: 'Profil créé', field: 'created_at' },
      { name: 'CV uploadé', field: 'cv_file_path' },
      { name: 'Analyse IA', field: 'pmo_assessments' },
      { name: 'Décision finale', field: 'application_status' }
    ];

    return stages.map((stage, index) => {
      const candidatesWithStage = candidates.filter(c => {
        if (stage.field === 'cv_file_path') return c.cv_file_path;
        if (stage.field === 'pmo_assessments') return c.pmo_assessments;
        if (stage.field === 'application_status') return c.application_status && c.application_status !== 'pending';
        return c[stage.field];
      });

      const avgTimeToStage = candidatesWithStage.length > 0 ? 
        candidatesWithStage.reduce((sum, c) => {
          const createdAt = new Date(c.created_at);
          const stageDate = stage.field === 'created_at' ? createdAt : 
                           stage.field === 'cv_file_path' ? new Date(c.updated_at || c.created_at) :
                           new Date(c.updated_at || c.created_at);
          return sum + Math.max(0, (stageDate.getTime() - createdAt.getTime()) / (1000 * 60 * 60)); // en heures
        }, 0) / candidatesWithStage.length : 0;

      return {
        stage: stage.name,
        avgTime: Math.round(avgTimeToStage * 10) / 10,
        completionRate: Math.round((candidatesWithStage.length / candidates.length) * 100),
        count: candidatesWithStage.length
      };
    });
  };

  // Setup real-time subscription
  useEffect(() => {
    console.log('Setting up realtime subscription for profiles...');
    
    const channel = supabase
      .channel('analytics-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        (payload) => {
          console.log('Realtime update received:', payload);
          setLastUpdate(new Date());
          refreshData();
          
          // Calculate trend (simple increment for now)
          if (payload.eventType === 'INSERT') {
            setTrends(prev => ({
              ...prev,
              candidatesChange: prev.candidatesChange + 1,
              todayChange: prev.todayChange + 1
            }));
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime status:', status);
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      console.log('Cleaning up realtime subscription');
      supabase.removeChannel(channel);
    };
  }, [refreshData]);

  useEffect(() => {
    if (!candidates || candidates.length === 0) {
      setAnalytics({
        realTime: {
          pendingApplications: 0,
          avgProcessingTime: 0,
          todayApplications: 0,
          pendingCVAnalysis: 0,
          pendingPMOAssessment: 0,
          pendingHumanReview: 0
        },
        prescreening: {
          conversionRates: [],
          processingTimeByStage: [],
          aiQualityMetrics: { accuracy: 0, consistency: 0, avgConfidence: 0 },
          humanVsAI: { aiDecisions: 0, humanOverrides: 0, agreementRate: 0 }
        },
        geography: { regions: [], topCities: [], performanceByRegion: [] },
        quality: { scoreDistribution: [], sectorPerformance: [], educationCorrelation: [], rejectionInsights: [] },
        kpis: { totalCandidates: 0, acceptanceRate: 0, avgTechnicalScore: 0, avgProcessingTime: 0, qualityIndex: 0 }
      });
      return;
    }

    // Filtrer par période si nécessaire
    const now = new Date();
    const timeRangeMs = {
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000,
      'all': Infinity
    }[timeRange] || 30 * 24 * 60 * 60 * 1000;

    const filteredCandidates = timeRange === 'all' ? candidates : 
      candidates.filter(c => c.created_at && (now.getTime() - new Date(c.created_at).getTime()) <= timeRangeMs);

    // Calculs des métriques temps réel
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const pendingApplications = filteredCandidates.filter(c => !c.application_status || c.application_status === 'pending').length;
    const todayApplications = filteredCandidates.filter(c => 
      new Date(c.created_at).toDateString() === new Date().toDateString()
    ).length;
    const pendingCVAnalysis = filteredCandidates.filter(c => !c.cv_file_path).length;
    const pendingPMOAssessment = filteredCandidates.filter(c => c.cv_file_path && !c.pmo_assessments).length;
    const pendingHumanReview = filteredCandidates.filter(c => 
      c.pmo_assessments && (!c.application_status || c.application_status === 'pending')
    ).length;

    // Calculs de performance prescreening
    const processingTimeByStage = calculateProcessingMetrics(filteredCandidates);
    const avgProcessingTime = processingTimeByStage.reduce((sum, stage) => sum + stage.avgTime, 0) / processingTimeByStage.length;

    // Métriques de qualité IA
    const assessmentsWithScores = filteredCandidates.filter(c => c.pmo_assessments?.ai_pmo_score);
    const avgTechnicalScore = assessmentsWithScores.length > 0 ? 
      Math.round(assessmentsWithScores.reduce((sum, c) => sum + (c.pmo_assessments?.ai_pmo_score || 0), 0) / assessmentsWithScores.length) : 0;

    // Analyse géographique intelligente - remplacée par le composant GeographicalAnalytics
    const regions = groupLocationsByRegion(filteredCandidates);
    const topCities: any[] = [];

    // Performance par secteur
    const sectorData = filteredCandidates.reduce((acc: any, candidate) => {
      const sectors = candidate.sectors_of_interest || [];
      sectors.forEach((sector: string) => {
        if (!acc[sector]) acc[sector] = { total: 0, accepted: 0, avgScore: 0, scores: [] };
        acc[sector].total += 1;
        if (candidate.application_status === 'accepted') acc[sector].accepted += 1;
        if (candidate.pmo_assessments?.ai_pmo_score) {
          acc[sector].scores.push(candidate.pmo_assessments.ai_pmo_score);
        }
      });
      return acc;
    }, {});

    const sectorPerformance = Object.entries(sectorData)
      .map(([sector, data]: [string, any]) => ({
        sector,
        total: data.total,
        acceptanceRate: data.total > 0 ? Math.round((data.accepted / data.total) * 100) : 0,
        avgScore: data.scores.length > 0 ? Math.round(data.scores.reduce((sum: number, score: number) => sum + score, 0) / data.scores.length) : 0
      }))
      .filter(item => item.total >= 5)
      .sort((a, b) => b.total - a.total);

    // Distribution des scores améliorée
    const scoreRanges = [
      { range: 'Excellent (81-100)', count: 0, color: 'hsl(var(--success))' },
      { range: 'Bon (61-80)', count: 0, color: 'hsl(var(--primary))' },
      { range: 'Moyen (41-60)', count: 0, color: 'hsl(var(--warning))' },
      { range: 'Faible (21-40)', count: 0, color: 'hsl(var(--destructive))' },
      { range: 'Très faible (0-20)', count: 0, color: 'hsl(var(--muted))' }
    ];

    assessmentsWithScores.forEach(candidate => {
      const score = candidate.pmo_assessments?.ai_pmo_score || 0;
      if (score >= 81) scoreRanges[0].count++;
      else if (score >= 61) scoreRanges[1].count++;
      else if (score >= 41) scoreRanges[2].count++;
      else if (score >= 21) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });

    // Taux de conversion par étape
    const totalCandidates = filteredCandidates.length;
    const conversionRates = [
      { stage: 'Candidatures', count: totalCandidates, rate: 100 },
      { stage: 'Profils complétés', count: filteredCandidates.filter(c => c.first_name && c.email).length, rate: 0 },
      { stage: 'CV analysés', count: filteredCandidates.filter(c => c.cv_file_path).length, rate: 0 },
      { stage: 'Évaluations PMO', count: filteredCandidates.filter(c => c.pmo_assessments).length, rate: 0 },
      { stage: 'Candidats acceptés', count: filteredCandidates.filter(c => c.application_status === 'accepted').length, rate: 0 }
    ];

    conversionRates.forEach((stage, index) => {
      if (index > 0) {
        stage.rate = totalCandidates > 0 ? Math.round((stage.count / totalCandidates) * 100) : 0;
      }
    });

    const acceptanceRate = conversionRates[4].rate;
    const qualityIndex = Math.round((avgTechnicalScore + acceptanceRate + (100 - (avgProcessingTime || 0))) / 3);

    setAnalytics({
      realTime: {
        pendingApplications,
        avgProcessingTime: Math.round(avgProcessingTime * 10) / 10,
        todayApplications,
        pendingCVAnalysis,
        pendingPMOAssessment,
        pendingHumanReview
      },
      prescreening: {
        conversionRates,
        processingTimeByStage,
        aiQualityMetrics: {
          accuracy: assessmentsWithScores.length > 0 ? Math.round(assessmentsWithScores.filter(c => 
            c.pmo_assessments?.ai_pmo_score >= 60 && c.application_status === 'accepted'
          ).length / assessmentsWithScores.length * 100) : 0,
          consistency: 85, // À calculer avec plus de données
          avgConfidence: avgTechnicalScore
        },
        humanVsAI: {
          aiDecisions: assessmentsWithScores.length,
          humanOverrides: 0, // À implémenter avec les données d'audit
          agreementRate: 92 // À calculer avec les données d'audit
        }
      },
      geography: {
        regions,
        topCities,
        performanceByRegion: regions.slice(0, 5)
      },
      quality: {
        scoreDistribution: scoreRanges,
        sectorPerformance,
        educationCorrelation: [], // À implémenter
        rejectionInsights: [] // À implémenter
      },
      kpis: {
        totalCandidates,
        acceptanceRate,
        avgTechnicalScore,
        avgProcessingTime: Math.round(avgProcessingTime * 10) / 10,
        qualityIndex
      }
    });
  }, [candidates, timeRange, minCandidatesPerLocation]);

  return (
    <div className="space-y-6">
      {/* Status bar avec realtime */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 rounded-lg border-2 border-primary/20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${realtimeConnected ? 'bg-success animate-pulse' : 'bg-destructive'}`} />
            <span className="text-sm font-medium">
              {realtimeConnected ? 'Temps réel activé' : 'Connexion...'}
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <span className="text-sm text-muted-foreground">
            Dernière mise à jour: {lastUpdate.toLocaleTimeString('fr-FR')}
          </span>
        </div>
        <Badge variant="outline" className="gap-2">
          <BarChart3 className="h-3 w-3" />
          Dashboard Analytics en Direct
        </Badge>
      </div>

      {/* Contrôles et filtres */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-muted/20 rounded-lg">
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 jours</SelectItem>
              <SelectItem value="30d">30 jours</SelectItem>
              <SelectItem value="90d">90 jours</SelectItem>
              <SelectItem value="all">Tout</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={minCandidatesPerLocation.toString()} onValueChange={(v) => setMinCandidatesPerLocation(Number(v))}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Afficher toutes les villes</SelectItem>
              <SelectItem value="3">Min. 3 candidats/ville</SelectItem>
              <SelectItem value="5">Min. 5 candidats/ville</SelectItem>
              <SelectItem value="10">Min. 10 candidats/ville</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filtres avancés
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
        </div>
      </div>

      {/* KPIs temps réel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="relative overflow-hidden border-2 hover:border-warning/50 transition-colors">
          <div className="absolute top-0 right-0 w-20 h-20 bg-warning/5 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En attente</CardTitle>
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-4 w-4 text-warning" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning animate-pulse">
              {analytics.realTime.pendingApplications}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Candidatures à traiter</p>
            {analytics.realTime.pendingApplications > 0 && (
              <Progress value={(analytics.realTime.pendingApplications / analytics.kpis.totalCandidates) * 100} className="h-1 mt-2" />
            )}
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
          <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aujourd'hui</CardTitle>
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold">{analytics.realTime.todayApplications}</div>
              {trends.todayChange > 0 && (
                <Badge variant="default" className="gap-1 animate-in slide-in-from-bottom">
                  <TrendingUp className="h-3 w-3" />
                  +{trends.todayChange}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Nouvelles candidatures</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-success/50 transition-colors">
          <div className="absolute top-0 right-0 w-20 h-20 bg-success/5 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux d'acceptation</CardTitle>
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle className="h-4 w-4 text-success" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{analytics.kpis.acceptanceRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Candidats validés</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-success to-success/60 transition-all duration-500"
                  style={{ width: `${analytics.kpis.acceptanceRate}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-accent/50 transition-colors">
          <div className="absolute top-0 right-0 w-20 h-20 bg-accent/5 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Temps moyen</CardTitle>
            <div className="p-2 rounded-lg bg-accent/10">
              <Timer className="h-4 w-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.kpis.avgProcessingTime}h</div>
            <p className="text-xs text-muted-foreground mt-1">Traitement complet</p>
            {analytics.kpis.avgProcessingTime <= 24 && (
              <Badge variant="outline" className="mt-2 gap-1">
                <Zap className="h-3 w-3" />
                Rapide
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
          <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Indice qualité</CardTitle>
            <div className="p-2 rounded-lg bg-primary/10">
              <Star className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{analytics.kpis.qualityIndex}/100</div>
            <p className="text-xs text-muted-foreground mt-1">Score composite</p>
            <div className="mt-2 flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i}
                  className={`h-3 w-3 ${i < Math.round(analytics.kpis.qualityIndex / 20) ? 'fill-primary text-primary' : 'text-muted'}`}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs principales */}
      <Tabs defaultValue="prescreening" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="prescreening">Dashboard Prescreening</TabsTrigger>
          <TabsTrigger value="geography">Géographie Intelligente</TabsTrigger>
          <TabsTrigger value="quality">Qualité & Performance</TabsTrigger>
          <TabsTrigger value="realtime">Temps Réel</TabsTrigger>
        </TabsList>

        <TabsContent value="prescreening" className="space-y-6">
          {/* Funnel de conversion optimisé */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Pipeline de Prescreening
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.prescreening.conversionRates.map((stage, index) => (
                  <div key={stage.stage} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{stage.stage}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{stage.count} candidats</span>
                        <Badge variant={stage.rate >= 80 ? "default" : stage.rate >= 60 ? "secondary" : "destructive"}>
                          {stage.rate}%
                        </Badge>
                      </div>
                    </div>
                    <Progress value={stage.rate} className="h-3" />
                    {index < analytics.prescreening.conversionRates.length - 1 && (
                      <div className="text-xs text-muted-foreground text-right">
                        Conversion vers étape suivante: {
                          analytics.prescreening.conversionRates[index + 1] ? 
                          Math.round((analytics.prescreening.conversionRates[index + 1].count / stage.count) * 100) : 0
                        }%
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Temps de traitement par étape */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Temps de Traitement par Étape</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.prescreening.processingTimeByStage}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="stage" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [`${value} heures`, 'Temps moyen']} />
                    <Bar dataKey="avgTime" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance IA vs Humain</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Décisions IA</span>
                    </div>
                    <span className="text-lg font-bold">{analytics.prescreening.humanVsAI.aiDecisions}</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-secondary" />
                      <span className="text-sm font-medium">Révisions humaines</span>
                    </div>
                    <span className="text-lg font-bold">{analytics.prescreening.humanVsAI.humanOverrides}</span>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-success/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm font-medium">Taux d'accord IA-Humain</span>
                    </div>
                    <span className="text-lg font-bold text-success">{analytics.prescreening.humanVsAI.agreementRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="geography" className="space-y-6">
          <GeographicalAnalytics 
            candidates={candidates || []}
            missionPreferences={(candidates || [])
              .filter(candidate => candidate.mission_preferences)
              .map(candidate => candidate.mission_preferences)
            }
            minCandidatesPerLocation={minCandidatesPerLocation}
          />
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          {/* Distribution des scores et performance par secteur */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribution des Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.quality.scoreDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ range, percent }) => `${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      dataKey="count"
                    >
                      {analytics.quality.scoreDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {analytics.quality.scoreDistribution.map((score, index) => (
                    <div key={score.range} className="flex items-center gap-2 text-sm">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{score.range}</span>
                      <span className="ml-auto font-medium">{score.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance par Secteur</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.quality.sectorPerformance.slice(0, 8).map((sector) => (
                    <div key={sector.sector} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-sm">{sector.sector}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{sector.total}</Badge>
                          <Badge variant={sector.avgScore >= 70 ? "default" : "secondary"}>
                            {sector.avgScore}/100
                          </Badge>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Acceptance: {sector.acceptanceRate}%</span>
                        <span>Score moyen: {sector.avgScore}</span>
                      </div>
                      <Progress value={sector.acceptanceRate} className="h-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-6">
          {/* Dashboard temps réel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-warning" />
                  CV en attente d'analyse
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-warning">{analytics.realTime.pendingCVAnalysis}</div>
                <p className="text-sm text-muted-foreground mt-2">Files d'attente IA</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Évaluations PMO en attente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{analytics.realTime.pendingPMOAssessment}</div>
                <p className="text-sm text-muted-foreground mt-2">Analyse technique</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-secondary" />
                  Révision humaine requise
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-secondary">{analytics.realTime.pendingHumanReview}</div>
                <p className="text-sm text-muted-foreground mt-2">Validation manuelle</p>
              </CardContent>
            </Card>
          </div>

          {/* Alertes et recommandations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-warning" />
                Alertes & Actions Recommandées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {analytics.realTime.pendingApplications > 50 && (
                  <div className="p-4 border border-warning/20 bg-warning/5 rounded-lg">
                    <h5 className="font-medium text-warning mb-2">File d'attente importante</h5>
                    <p className="text-sm text-muted-foreground">
                      {analytics.realTime.pendingApplications} candidatures en attente. 
                      Considérez augmenter la capacité de traitement.
                    </p>
                  </div>
                )}
                
                {analytics.kpis.avgProcessingTime > 48 && (
                  <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                    <h5 className="font-medium text-destructive mb-2">Délais trop longs</h5>
                    <p className="text-sm text-muted-foreground">
                      Temps moyen de {analytics.kpis.avgProcessingTime}h. 
                      SLA de 24h dépassé.
                    </p>
                  </div>
                )}

                {analytics.kpis.acceptanceRate < 20 && (
                  <div className="p-4 border border-primary/20 bg-primary/5 rounded-lg">
                    <h5 className="font-medium text-primary mb-2">Taux d'acceptation faible</h5>
                    <p className="text-sm text-muted-foreground">
                      Seulement {analytics.kpis.acceptanceRate}% d'acceptation. 
                      Réviser les critères de sélection.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsTab;