import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Brain, 
  TrendingUp, 
  Users, 
  Clock, 
  Target, 
  Award, 
  BarChart3, 
  Zap, 
  Shield, 
  ArrowRight,
  CheckCircle,
  Lightbulb,
  Globe,
  LineChart,
  Workflow,
  Database,
  Bot,
  Calendar,
  FileText,
  Star
} from "lucide-react";

const BusinessPresentation = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Lightbulb className="h-4 w-4" />
            Transformation Digitale - Recrutement PMO
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-6">
            Solution de Screening Intelligent PMO
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Révolutionner le recrutement PMO par l'IA et l'automatisation : 
            de la candidature à l'entretien Business Manager en mode industrialisé
          </p>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6 text-center">
              <TrendingUp className="h-10 w-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">ROI Immédiat</h3>
              <p className="text-3xl font-bold text-primary">+250%</p>
              <p className="text-sm text-muted-foreground">Efficacité screening</p>
            </CardContent>
          </Card>
          
          <Card className="border-green-500/20 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
            <CardContent className="p-6 text-center">
              <Clock className="h-10 w-10 text-green-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">Time-to-Market</h3>
              <p className="text-3xl font-bold text-green-600">-75%</p>
              <p className="text-sm text-muted-foreground">Process candidature</p>
            </CardContent>
          </Card>
          
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <CardContent className="p-6 text-center">
              <Target className="h-10 w-10 text-blue-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">Précision IA</h3>
              <p className="text-3xl font-bold text-blue-600">95%</p>
              <p className="text-sm text-muted-foreground">Match candidat-poste</p>
            </CardContent>
          </Card>
          
          <Card className="border-purple-500/20 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900">
            <CardContent className="p-6 text-center">
              <Users className="h-10 w-10 text-purple-600 mx-auto mb-3" />
              <h3 className="font-semibold text-lg mb-2">Conversion Rate</h3>
              <p className="text-3xl font-bold text-purple-600">+180%</p>
              <p className="text-sm text-muted-foreground">Candidats qualifiés</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-12">
          
          {/* Vision Stratégique */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Brain className="h-7 w-7 text-primary" />
                Vision Stratégique : L'IA au Service du Recrutement PMO
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Transformation Digitale
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Automatisation complète</strong> du pre-screening candidats PMO</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Intelligence artificielle GPT-4</strong> pour l'évaluation des compétences</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Intégration native Microsoft</strong> (Teams, Booking, Sembly AI)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Connexion directe ATS</strong> pour industrialisation complète</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Impact Business Immédiat
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Réduction Coûts RH</span>
                        <span className="text-sm font-semibold text-green-600">65%</span>
                      </div>
                      <Progress value={65} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Amélioration Quality Hire</span>
                        <span className="text-sm font-semibold text-blue-600">85%</span>
                      </div>
                      <Progress value={85} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Accélération Placement</span>
                        <span className="text-sm font-semibold text-purple-600">70%</span>
                      </div>
                      <Progress value={70} className="h-2" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Architecture Technique */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Workflow className="h-7 w-7 text-primary" />
                Architecture de la Solution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-8 mb-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Database className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-2">Stack Technologique</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>React + TypeScript</div>
                    <div>Supabase (Backend)</div>
                    <div>Tailwind CSS</div>
                    <div>Hébergement Cloud</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bot className="h-8 w-8 text-blue-500" />
                  </div>
                  <h4 className="font-semibold mb-2">Intelligence Artificielle</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>GPT-4 Evaluation</div>
                    <div>CV Analysis AI</div>
                    <div>Scoring Algorithmique</div>
                    <div>Matching Intelligent</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-8 w-8 text-green-500" />
                  </div>
                  <h4 className="font-semibold mb-2">Intégrations Microsoft</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>Microsoft Teams</div>
                    <div>Microsoft Booking</div>
                    <div>Sembly AI</div>
                    <div>ATS (Phase 2)</div>
                  </div>
                </div>
              </div>

              <Separator className="my-8" />

              <h4 className="font-semibold text-lg mb-6 flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-primary" />
                Workflow Automatisé End-to-End
              </h4>
              
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
                      <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">1</div>
                      <div>
                        <h5 className="font-semibold">Candidature Intelligente (5 min)</h5>
                        <p className="text-sm text-muted-foreground">Upload CV automatique + questionnaire adaptatif PMO</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-4 bg-blue-500/5 rounded-lg">
                      <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                      <div>
                        <h5 className="font-semibold">Analyse IA Temps Réel (30 sec)</h5>
                        <p className="text-sm text-muted-foreground">Extraction + scoring GPT-4 des compétences PMO</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-4 bg-green-500/5 rounded-lg">
                      <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                      <div>
                        <h5 className="font-semibold">Évaluation 360° (10 min)</h5>
                        <p className="text-sm text-muted-foreground">PMO Skills + Secteurs + Mobilité + Cas pratique</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-purple-500/5 rounded-lg">
                      <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                      <div>
                        <h5 className="font-semibold">Décision Automatique</h5>
                        <p className="text-sm text-muted-foreground">Scoring final + recommandation IA + feedback personnalisé</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-4 bg-orange-500/5 rounded-lg">
                      <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">5</div>
                      <div>
                        <h5 className="font-semibold">Booking Automatique BM</h5>
                        <p className="text-sm text-muted-foreground">Candidats qualifiés → Microsoft Booking → Teams</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-4 bg-teal-500/5 rounded-lg">
                      <div className="w-8 h-8 bg-teal-500 text-white rounded-full flex items-center justify-center text-sm font-bold">6</div>
                      <div>
                        <h5 className="font-semibold">Transfert ATS</h5>
                        <p className="text-sm text-muted-foreground">Data complète + scoring → ATS (Phase 2 prête)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Impact Business Quantifié */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <LineChart className="h-7 w-7 text-primary" />
                Impact Business Quantifié
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <h4 className="font-semibold text-lg mb-4 text-green-600">Expérience Candidat</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <span className="text-sm">Durée process</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">15-20 min</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <span className="text-sm">Feedback immédiat</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">100%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <span className="text-sm">UX/UI satisfaction</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">4.8/5</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <span className="text-sm">Mobile responsive</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">✓ Natif</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-4 text-blue-600">Qualité Screening</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <span className="text-sm">Précision scoring IA</span>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">95%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <span className="text-sm">Dimensions évaluées</span>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">8 axes</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <span className="text-sm">CV analysis auto</span>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">GPT-4</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <span className="text-sm">False positives</span>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">&lt; 5%</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-4 text-purple-600">Conversion Opérationnelle</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <span className="text-sm">Screening → RDV BM</span>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">+180%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <span className="text-sm">Temps BM économisé</span>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">75%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <span className="text-sm">Data quality ATS</span>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">98%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                      <span className="text-sm">Process automation</span>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">End-to-end</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Avantages Compétitifs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Award className="h-7 w-7 text-primary" />
                Avantages Compétitifs & Différenciation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Star className="h-5 w-5 text-primary" />
                    Innovation Technologique
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Premier screening IA dédié PMO</strong> en France avec scoring propriétaire</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Intégration Microsoft native</strong> : Teams, Booking, Sembly AI</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>Architecture cloud scalable</strong> avec compliance RGPD</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span><strong>CV parsing GPT-4</strong> avec extraction skills automatique</span>
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    ROI & Scalabilité
                  </h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Économies RH annuelles</span>
                        <span className="text-lg font-bold text-green-600">€180K+</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Réduction 65% temps screening manuel</p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Amélioration placement</span>
                        <span className="text-lg font-bold text-blue-600">+70%</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Accélération cycle recrutement</p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">Capacité scale</span>
                        <span className="text-lg font-bold text-purple-600">∞</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Process industrialisé sans limite</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Roadmap & Vision Future */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Globe className="h-7 w-7 text-primary" />
                Roadmap & Vision Future
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-primary/5 rounded-lg">
                    <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">Q1</div>
                    <h4 className="font-semibold mb-3">Phase 1 - LIVE</h4>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      <div>✓ Screening PMO intelligent</div>
                      <div>✓ Microsoft integrations</div>
                      <div>✓ Admin dashboard</div>
                      <div>✓ RGPD compliance</div>
                    </div>
                  </div>
                  
                  <div className="text-center p-6 bg-blue-500/5 rounded-lg">
                    <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">Q2</div>
                    <h4 className="font-semibold mb-3">Phase 2 - ATS Integration</h4>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      <div>→ Transfert automatique ATS</div>
                      <div>→ Reporting CEO avancé</div>
                      <div>→ Analytics ML</div>
                      <div>→ API marketplace</div>
                    </div>
                  </div>
                  
                  <div className="text-center p-6 bg-green-500/5 rounded-lg">
                    <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold">Q3</div>
                    <h4 className="font-semibold mb-3">Phase 3 - Scale</h4>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      <div>→ Multi-secteurs IA</div>
                      <div>→ Expansion géographique</div>
                      <div>→ Predictive analytics</div>
                      <div>→ Voice interviews</div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="text-center">
                  <h4 className="font-semibold text-lg mb-4">Impact Strategic Business</h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-6 bg-gradient-to-br from-primary/10 to-blue-500/10 rounded-lg">
                      <h5 className="font-semibold mb-3 text-primary">Différenciation Marché</h5>
                      <p className="text-sm text-muted-foreground">
                        <strong>Positionnement leader</strong> sur le recrutement PMO digitalisé avec 
                        une solution propriétaire IA qui transforme notre proposition de valeur client.
                      </p>
                    </div>
                    <div className="p-6 bg-gradient-to-br from-green-500/10 to-purple-500/10 rounded-lg">
                      <h5 className="font-semibold mb-3 text-green-600">Croissance Business</h5>
                      <p className="text-sm text-muted-foreground">
                        <strong>Multiplication par 3</strong> de notre capacité de traitement candidats 
                        avec une qualité de service premium et des coûts opérationnels optimisés.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Conclusion */}
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-purple-500/5">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                Transformation Digitale : L'IA Moteur de Croissance
              </h3>
              <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
                Cette solution de screening intelligent PMO positionne notre société comme 
                <strong> pionnier de la transformation digitale du recrutement</strong>, 
                avec un ROI immédiat, une différenciation concurrentielle forte et une scalabilité industrielle.
              </p>
              <div className="flex justify-center items-center gap-4 text-sm">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <FileText className="h-3 w-3 mr-1" />
                  Phase 2 ATS Ready
                </Badge>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Next: Présentation ATS Integration</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BusinessPresentation;