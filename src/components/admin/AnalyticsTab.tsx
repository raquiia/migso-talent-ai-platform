import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, FunnelChart, Funnel, LabelList } from "recharts";
import { BarChart3, Users, TrendingUp, MapPin, UserCheck, UserX, Clock, Star, AlertTriangle, Target, Award, CheckCircle, XCircle } from "lucide-react";
import { useAdminData } from "@/hooks/useAdminData";
import { Progress } from "@/components/ui/progress";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--destructive))', 'hsl(var(--warning))'];

const AnalyticsTab = () => {
  const { candidates } = useAdminData();
  const [analytics, setAnalytics] = useState({
    totalCandidates: 0,
    monthlySignups: [],
    statusDistribution: [],
    locationDistribution: [],
    gdprAcceptanceRate: 0,
    rejectionReasons: [],
    acceptanceRate: 0,
    qualityMetrics: {
      avgTechnicalScore: 0,
      avgPmoScore: 0,
      scoreDistribution: [],
      educationPerformance: []
    },
    candidateFunnel: [],
    avgCompletionTime: 0,
    dropoffPoints: [],
    geographicalInsights: {
      acceptanceByLocation: [],
      salaryGaps: []
    }
  });

  useEffect(() => {
    if (!candidates || candidates.length === 0) {
      setAnalytics({
        totalCandidates: 0,
        monthlySignups: [],
        statusDistribution: [],
        locationDistribution: [],
        gdprAcceptanceRate: 0,
        rejectionReasons: [],
        acceptanceRate: 0,
        qualityMetrics: {
          avgTechnicalScore: 0,
          avgPmoScore: 0,
          scoreDistribution: [],
          educationPerformance: []
        },
        candidateFunnel: [],
        avgCompletionTime: 0,
        dropoffPoints: [],
        geographicalInsights: {
          acceptanceByLocation: [],
          salaryGaps: []
        }
      });
      return;
    }

    // Calcul des statistiques de base
    const totalCandidates = candidates.length;
    
    // Distribution par mois avec taux d'acceptation
    const monthlyData = candidates.reduce((acc: any, candidate) => {
      if (!candidate.created_at) return acc;
      const month = new Date(candidate.created_at).toLocaleDateString('fr-FR', { 
        month: 'short', 
        year: 'numeric' 
      });
      if (!acc[month]) {
        acc[month] = { total: 0, accepted: 0 };
      }
      acc[month].total += 1;
      if (candidate.application_status === 'Accepté' || candidate.application_status === 'Validé') {
        acc[month].accepted += 1;
      }
      return acc;
    }, {});

    const monthlySignups = Object.entries(monthlyData).map(([month, data]: [string, any]) => ({
      month,
      candidats: data.total,
      acceptanceRate: data.total > 0 ? Math.round((data.accepted / data.total) * 100) : 0
    }));

    // Distribution par statut
    const statusData = candidates.reduce((acc: any, candidate) => {
      const status = candidate.application_status || 'Non défini';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const statusDistribution = Object.entries(statusData).map(([name, value]) => ({
      name,
      value
    }));

    // Analyse des raisons de rejet
    const rejectedCandidates = candidates.filter(c => 
      c.application_status === 'Rejeté' || c.application_status === 'Non retenu'
    );
    
    const rejectionReasons = [
      { 
        name: 'Score technique insuffisant', 
        value: rejectedCandidates.filter(c => {
            return c.pmo_assessments && (c.pmo_assessments.ai_pmo_score || 0) < 60;
        }).length 
      },
      { 
        name: 'Éducation inadéquate', 
        value: rejectedCandidates.filter(c => 
          !c.education_level || c.education_level.includes('Bac+3') || c.education_level.includes('Bac+2')
        ).length 
      },
      { 
        name: 'Incompatibilité géographique', 
        value: rejectedCandidates.filter(c => 
          c.current_location && !c.current_location.includes('Paris') && !c.current_location.includes('France')
        ).length 
      },
      { 
        name: 'Expérience insuffisante', 
        value: rejectedCandidates.filter(c => (c.years_of_experience || 0) < 3).length 
      }
    ].filter(reason => reason.value > 0);

    // Taux d'acceptation global
    const acceptedCandidates = candidates.filter(c => 
      c.application_status === 'Accepté' || c.application_status === 'Validé'
    ).length;
    const acceptanceRate = Math.round((acceptedCandidates / totalCandidates) * 100);

    // Métriques de qualité technique
    const assessmentsWithScores = candidates.filter(c => c.pmo_assessments?.ai_pmo_score);
    const avgTechnicalScore = assessmentsWithScores.length > 0 
      ? Math.round(assessmentsWithScores.reduce((sum, c) => sum + (c.pmo_assessments?.ai_pmo_score || 0), 0) / assessmentsWithScores.length)
      : 0;

    const avgPmoScore = assessmentsWithScores.length > 0
      ? Math.round(assessmentsWithScores.reduce((sum, c) => sum + (c.pmo_assessments?.cv_pmo_score || 0), 0) / assessmentsWithScores.length)
      : 0;

    // Distribution des scores
    const scoreRanges = [
      { range: '0-20', count: 0 },
      { range: '21-40', count: 0 },
      { range: '41-60', count: 0 },
      { range: '61-80', count: 0 },
      { range: '81-100', count: 0 }
    ];

    assessmentsWithScores.forEach(candidate => {
      const score = candidate.pmo_assessments?.ai_pmo_score || 0;
      if (score <= 20) scoreRanges[0].count++;
      else if (score <= 40) scoreRanges[1].count++;
      else if (score <= 60) scoreRanges[2].count++;
      else if (score <= 80) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });

    // Performance par niveau d'éducation
    const educationLevels = ['Bac+2', 'Bac+3', 'Bac+4', 'Bac+5 - Master 2/Ingénieur', 'Doctorat'];
    const educationPerformance = educationLevels.map(level => {
      const candidatesWithLevel = candidates.filter(c => c.education_level?.includes(level));
      const avgScore = candidatesWithLevel.length > 0 
        ? candidatesWithLevel.reduce((sum, c) => {
            return sum + (c.pmo_assessments?.ai_pmo_score || 0);
          }, 0) / candidatesWithLevel.length
        : 0;
      
      return {
        level: level.replace('Bac+5 - Master 2/Ingénieur', 'Master'),
        avgScore: Math.round(avgScore),
        count: candidatesWithLevel.length
      };
    }).filter(item => item.count > 0);

    // Funnel de candidature
    const funnelSteps = [
      { 
        name: 'Candidatures reçues', 
        value: totalCandidates,
        percentage: 100
      },
      { 
        name: 'Profils complétés', 
        value: candidates.filter(c => c.first_name && c.last_name && c.email).length,
        percentage: 0
      },
      { 
        name: 'CV analysés', 
        value: candidates.filter(c => c.cv_file_path).length,
        percentage: 0
      },
      { 
        name: 'Évaluations PMO', 
        value: candidates.filter(c => c.pmo_assessments).length,
        percentage: 0
      },
      { 
        name: 'Candidats acceptés', 
        value: acceptedCandidates,
        percentage: 0
      }
    ];

    // Calculer les pourcentages du funnel
    funnelSteps.forEach((step, index) => {
      if (index > 0) {
        step.percentage = totalCandidates > 0 ? Math.round((step.value / totalCandidates) * 100) : 0;
      }
    });

    // Distribution par localisation avec insights
    const locationData = candidates.reduce((acc: any, candidate) => {
      const location = candidate.current_location || 'Non spécifié';
      if (!acc[location]) {
        acc[location] = { total: 0, accepted: 0 };
      }
      acc[location].total += 1;
      if (candidate.application_status === 'Accepté' || candidate.application_status === 'Validé') {
        acc[location].accepted += 1;
      }
      return acc;
    }, {});

    const locationDistribution = Object.entries(locationData)
      .map(([name, data]: [string, any]) => ({ 
        name, 
        value: data.total,
        acceptanceRate: data.total > 0 ? Math.round((data.accepted / data.total) * 100) : 0
      }))
      .sort((a: any, b: any) => b.value - a.value)
      .slice(0, 8);

    // Taux d'acceptation RGPD
    const gdprAccepted = candidates.filter(c => c.gdpr_accepted).length;
    const gdprAcceptanceRate = Math.round((gdprAccepted / totalCandidates) * 100);

    setAnalytics({
      totalCandidates,
      monthlySignups,
      statusDistribution,
      locationDistribution,
      gdprAcceptanceRate,
      rejectionReasons,
      acceptanceRate,
      qualityMetrics: {
        avgTechnicalScore,
        avgPmoScore,
        scoreDistribution: scoreRanges,
        educationPerformance
      },
      candidateFunnel: funnelSteps,
      avgCompletionTime: 0, // À implémenter avec les timestamps
      dropoffPoints: [],    // À implémenter avec l'analyse des abandons
      geographicalInsights: {
        acceptanceByLocation: locationDistribution.slice(0, 5),
        salaryGaps: [] // À implémenter avec les données salariales
      }
    });
  }, [candidates]);

  return (
    <div className="space-y-6">
      {/* KPIs principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidats</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalCandidates}</div>
            <p className="text-xs text-muted-foreground">Candidatures reçues</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taux d'Acceptation</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{analytics.acceptanceRate}%</div>
            <p className="text-xs text-muted-foreground">Candidats validés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score Technique Moyen</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.qualityMetrics.avgTechnicalScore}/100</div>
            <p className="text-xs text-muted-foreground">Évaluations IA</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score PMO Moyen</CardTitle>
            <Award className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.qualityMetrics.avgPmoScore}/100</div>
            <p className="text-xs text-muted-foreground">Analyse CV</p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel de conversion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Funnel de Conversion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.candidateFunnel.map((step, index) => (
              <div key={step.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{step.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{step.value}</span>
                    <span className="text-xs text-muted-foreground">({step.percentage}%)</span>
                  </div>
                </div>
                <Progress value={step.percentage} className="h-2" />
                {index < analytics.candidateFunnel.length - 1 && (
                  <div className="text-xs text-muted-foreground text-right">
                    Taux de conversion: {
                      analytics.candidateFunnel[index + 1] ? 
                      Math.round((analytics.candidateFunnel[index + 1].value / step.value) * 100) : 0
                    }%
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Analyses détaillées */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Raisons de rejet */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              Analyse des Rejets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.rejectionReasons}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  dataKey="value"
                >
                  {analytics.rejectionReasons.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} candidats`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {analytics.rejectionReasons.map((reason, index) => (
                <div key={reason.name} className="flex items-center gap-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-muted-foreground">{reason.name}</span>
                  <span className="ml-auto font-medium">{reason.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Évolution avec taux d'acceptation */}
        <Card>
          <CardHeader>
            <CardTitle>Évolution et Taux d'Acceptation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.monthlySignups}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Area 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="candidats" 
                  stackId="1"
                  stroke="hsl(var(--primary))" 
                  fill="hsl(var(--primary))"
                  fillOpacity={0.3}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="acceptanceRate" 
                  stroke="hsl(var(--destructive))" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution des scores */}
        <Card>
          <CardHeader>
            <CardTitle>Distribution des Scores Techniques</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.qualityMetrics.scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--secondary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance par éducation */}
        <Card>
          <CardHeader>
            <CardTitle>Performance par Niveau d'Éducation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.qualityMetrics.educationPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip formatter={(value, name, props) => [
                  name === 'avgScore' ? `${value}/100` : value,
                  name === 'avgScore' ? 'Score moyen' : 'Nombre de candidats'
                ]} />
                <Bar dataKey="avgScore" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {analytics.qualityMetrics.educationPerformance.map((item) => (
                <div key={item.level} className="flex justify-between text-sm">
                  <span>{item.level}</span>
                  <div className="flex gap-4">
                    <span className="text-muted-foreground">{item.count} candidats</span>
                    <span className="font-medium">{item.avgScore}/100</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights géographiques */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Analyse Géographique
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Candidatures par Localisation</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={analytics.locationDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h4 className="font-medium mb-3">Taux d'Acceptation par Zone</h4>
              <div className="space-y-3">
                {analytics.geographicalInsights.acceptanceByLocation.map((location) => (
                  <div key={location.name} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{location.name}</span>
                      <span className="font-medium">{location.acceptanceRate}%</span>
                    </div>
                    <Progress value={location.acceptanceRate} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommandations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            Recommandations d'Optimisation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.acceptanceRate < 30 && (
              <div className="p-4 border border-warning/20 bg-warning/5 rounded-lg">
                <h5 className="font-medium text-warning mb-2">Taux d'acceptation faible</h5>
                <p className="text-sm text-muted-foreground">
                  Le taux d'acceptation de {analytics.acceptanceRate}% est en dessous de la moyenne. 
                  Considérez réviser les critères de sélection.
                </p>
              </div>
            )}
            
            {analytics.qualityMetrics.avgTechnicalScore < 50 && (
              <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                <h5 className="font-medium text-destructive mb-2">Scores techniques bas</h5>
                <p className="text-sm text-muted-foreground">
                  Score moyen de {analytics.qualityMetrics.avgTechnicalScore}/100. 
                  Améliorez les ressources de préparation pour les candidats.
                </p>
              </div>
            )}

            {analytics.candidateFunnel[2]?.percentage < 50 && (
              <div className="p-4 border border-primary/20 bg-primary/5 rounded-lg">
                <h5 className="font-medium text-primary mb-2">Abandon élevé</h5>
                <p className="text-sm text-muted-foreground">
                  {analytics.candidateFunnel[2]?.percentage}% des candidats complètent leur CV. 
                  Simplifiez le processus d'upload.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsTab;