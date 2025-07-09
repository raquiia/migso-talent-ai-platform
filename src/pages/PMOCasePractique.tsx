import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useSession } from '@/hooks/useSession';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowRight, 
  CheckCircle, 
  XCircle, 
  Target,
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  Timer
} from 'lucide-react';

interface QuestionOption {
  label: string;
  points: number;
  explanation: string;
}

interface CaseStudyQuestion {
  id: string;
  scenario: string;
  question: string;
  options: QuestionOption[];
  category: string;
  icon: any;
}

const caseStudyQuestions: CaseStudyQuestion[] = [
  {
    id: 'risk_management',
    category: 'Gestion des risques',
    icon: AlertTriangle,
    scenario: "Vous gérez un projet de transformation digitale critique pour votre entreprise. À mi-parcours, vous découvrez que la technologie principale sur laquelle repose le projet ne sera plus supportée par le fournisseur dans 6 mois, soit avant la fin prévue du projet.",
    question: "Quelle est votre première action en tant que PMO ?",
    options: [
      {
        label: "Continuer le projet tel que prévu et gérer le problème plus tard",
        points: 1,
        explanation: "Approche risquée qui ignore un risque critique identifié"
      },
      {
        label: "Arrêter immédiatement le projet pour éviter les pertes",
        points: 2,
        explanation: "Réaction excessive qui ne considère pas les alternatives"
      },
      {
        label: "Organiser une analyse d'impact et identifier des alternatives technologiques",
        points: 5,
        explanation: "Excellente approche : analyse des risques et recherche proactive de solutions"
      },
      {
        label: "Informer le sponsor et attendre ses instructions",
        points: 3,
        explanation: "Communication importante mais manque de leadership PMO"
      }
    ]
  },
  {
    id: 'stakeholder_conflict',
    category: 'Gestion des parties prenantes',
    icon: Users,
    scenario: "Un conflit majeur oppose le sponsor du projet et l'équipe de développement. Le sponsor souhaite ajouter de nouvelles fonctionnalités critiques, tandis que l'équipe technique estime que cela compromettrait la qualité et les délais. Les tensions montent et impactent la motivation de l'équipe.",
    question: "Comment gérez-vous ce conflit en tant que PMO ?",
    options: [
      {
        label: "Soutenir automatiquement la position du sponsor car c'est lui qui finance",
        points: 2,
        explanation: "Approche biaisée qui ignore les contraintes techniques légitimes"
      },
      {
        label: "Organiser une médiation avec analyse coûts/bénéfices des nouvelles demandes",
        points: 5,
        explanation: "Excellente approche : médiation objective basée sur des données factuelles"
      },
      {
        label: "Demander à l'équipe technique de faire des compromis",
        points: 3,
        explanation: "Solution partielle qui ne traite pas le fond du problème"
      },
      {
        label: "Reporter la décision à la prochaine réunion de comité",
        points: 1,
        explanation: "Évitement du problème qui risque d'aggraver les tensions"
      }
    ]
  },
  {
    id: 'budget_overrun',
    category: 'Gestion budgétaire',
    icon: TrendingUp,
    scenario: "Votre projet accuse un dépassement budgétaire de 30% à 70% d'avancement. Les causes sont multiples : sous-estimation initiale, changements de périmètre, et complexité technique sous-évaluée. Le sponsor commence à questionner la viabilité du projet.",
    question: "Quelle stratégie adoptez-vous pour traiter ce dépassement ?",
    options: [
      {
        label: "Demander un budget supplémentaire sans justification détaillée",
        points: 1,
        explanation: "Approche peu crédible qui risque de compromettre la confiance"
      },
      {
        label: "Réduire le périmètre pour respecter le budget initial",
        points: 3,
        explanation: "Solution pragmatique mais qui peut affecter la valeur métier"
      },
      {
        label: "Réévaluer le business case complet avec analyse ROI actualisée",
        points: 5,
        explanation: "Excellente approche : réévaluation objective de la rentabilité du projet"
      },
      {
        label: "Continuer en espérant rattraper les coûts sur la fin",
        points: 1,
        explanation: "Approche dangereuse basée sur l'espoir plutôt que sur l'analyse"
      }
    ]
  },
  {
    id: 'methodology_choice',
    category: 'Choix méthodologique',
    icon: Target,
    scenario: "Vous lancez un projet d'innovation produit dans un domaine totalement nouveau pour l'entreprise. Les exigences sont floues, les technologies émergentes, et le marché évolue rapidement. L'équipe est expérimentée mais pas habituée à ce type d'incertitude.",
    question: "Quelle approche méthodologique recommandez-vous ?",
    options: [
      {
        label: "Méthodologie waterfall classique avec planning détaillé",
        points: 2,
        explanation: "Approche rigide inadaptée à un contexte d'innovation incertain"
      },
      {
        label: "Agile pur avec sprints courts et livraisons fréquentes",
        points: 4,
        explanation: "Bonne approche mais peut manquer de structure pour l'innovation"
      },
      {
        label: "Approche hybride avec phases exploratoires agiles et jalons waterfall",
        points: 5,
        explanation: "Excellente approche : combine flexibilité agile et structure nécessaire"
      },
      {
        label: "Laisser l'équipe s'organiser sans méthodologie formelle",
        points: 1,
        explanation: "Manque de cadre risquant de créer confusion et inefficacité"
      }
    ]
  },
  {
    id: 'quality_deadline',
    category: 'Arbitrage qualité/délais',
    icon: Clock,
    scenario: "À deux semaines de la livraison finale, votre équipe QA découvre des défauts importants qui nécessiteraient 3 semaines supplémentaires pour être corrigés. Le client attend impatiemment la livraison et a déjà communiqué la date à ses utilisateurs finaux.",
    question: "Comment gérez-vous cet arbitrage critique ?",
    options: [
      {
        label: "Livrer comme prévu en masquant les défauts détectés",
        points: 1,
        explanation: "Approche dangereuse qui compromet la réputation et la relation client"
      },
      {
        label: "Reporter la livraison de 3 semaines sans alternative",
        points: 2,
        explanation: "Solution simple mais qui ne cherche pas d'optimisation"
      },
      {
        label: "Proposer une livraison phasée avec correctifs prioritaires immédiats",
        points: 5,
        explanation: "Excellente approche : compromis intelligent préservant valeur et qualité"
      },
      {
        label: "Laisser le client décider entre qualité et délais",
        points: 3,
        explanation: "Transfert de responsabilité valide mais manque de recommandation PMO"
      }
    ]
  }
];

const PMOCasePractique = () => {
  const navigate = useNavigate();
  const { sessionData, updateSessionData } = useSession();
  const { toast } = useToast();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: QuestionOption }>({});
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(50);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [timeExpired, setTimeExpired] = useState(false);

  // Timer effect
  useEffect(() => {
    if (showResults || timeExpired) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Auto-select first option when time runs out
          const currentQ = caseStudyQuestions[currentQuestion];
          if (!answers[currentQ.id]) {
            handleAnswerSelect(currentQ.options[0]);
          }
          setTimeExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, showResults, timeExpired, answers]);

  // Reset timer and expired state when question changes
  useEffect(() => {
    setTimeLeft(50);
    setQuestionStartTime(Date.now());
    setTimeExpired(false);
  }, [currentQuestion]);

  // Disable navigation back
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      window.history.pushState(null, '', window.location.pathname);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);
    window.history.pushState(null, '', window.location.pathname);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const progress = ((currentQuestion + 1) / caseStudyQuestions.length) * 100;
  const totalScore = Object.values(answers).reduce((sum, answer) => sum + answer.points, 0);
  const maxScore = caseStudyQuestions.length * 5;
  const scorePercentage = Math.round((totalScore / maxScore) * 100);

  const getScoreInterpretation = (percentage: number) => {
    if (percentage >= 80) return {
      level: "Excellente maîtrise PMO",
      color: "text-green-600",
      bgColor: "bg-green-50",
      description: "Vous démontrez une excellente compréhension des enjeux PMO et une capacité à prendre des décisions éclairées dans des situations complexes."
    };
    if (percentage >= 60) return {
      level: "Bonne compréhension",
      color: "text-blue-600", 
      bgColor: "bg-blue-50",
      description: "Vous avez une bonne base PMO avec quelques axes d'amélioration sur la gestion des situations critiques."
    };
    return {
      level: "Renforcement nécessaire",
      color: "text-orange-600",
      bgColor: "bg-orange-50", 
      description: "Il serait bénéfique de renforcer vos compétences PMO, particulièrement sur la gestion des risques et l'arbitrage des conflits."
    };
  };

  const handleAnswerSelect = (option: QuestionOption) => {
    const question = caseStudyQuestions[currentQuestion];
    setAnswers(prev => ({
      ...prev,
      [question.id]: option
    }));
  };

  const handleNext = () => {
    if (currentQuestion < caseStudyQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleFinish = () => {
    const caseStudyData = {
      answers,
      totalScore,
      maxScore,
      scorePercentage,
      interpretation: getScoreInterpretation(scorePercentage),
      completedAt: new Date().toISOString()
    };

    updateSessionData('caseStudyResults', caseStudyData);
    
    toast({
      title: "Étude de cas complétée",
      description: `Score obtenu: ${scorePercentage}% - ${getScoreInterpretation(scorePercentage).level}`
    });
    
    navigate('/mission-projection');
  };

  const currentQ = caseStudyQuestions[currentQuestion];
  const currentAnswer = answers[currentQ?.id];
  const interpretation = getScoreInterpretation(scorePercentage);

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-hero p-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Results Header */}
            <Card className="card-elevated">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gradient-primary">
                  🎯 Résultats de l'étude de cas PMO
                </CardTitle>
                <CardDescription>
                  Analyse de vos compétences en gestion de projet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Score Summary */}
                <div className={`p-6 rounded-lg ${interpretation.bgColor} text-center`}>
                  <div className="text-4xl font-bold mb-2 text-primary">
                    {scorePercentage}%
                  </div>
                  <div className={`text-xl font-semibold mb-2 ${interpretation.color}`}>
                    {interpretation.level}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {totalScore}/{maxScore} points
                  </p>
                  <p className="mt-4 text-sm">
                    {interpretation.description}
                  </p>
                </div>

                {/* Detailed Results */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Détail par question</h3>
                  {caseStudyQuestions.map((question, index) => {
                    const answer = answers[question.id];
                    const Icon = question.icon;
                    const isCorrect = answer?.points >= 4;
                    
                    return (
                      <Card key={question.id} className="p-4">
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isCorrect ? 'bg-green-100' : 'bg-orange-100'
                          }`}>
                            <Icon className={`w-5 h-5 ${
                              isCorrect ? 'text-green-600' : 'text-orange-600'
                            }`} />
                          </div>
                          
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">
                                Question {index + 1}: {question.category}
                              </h4>
                              <Badge variant={isCorrect ? "default" : "secondary"}>
                                {answer?.points || 0}/5 points
                              </Badge>
                              {isCorrect ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-orange-600" />
                              )}
                            </div>
                            
                            <p className="text-sm text-muted-foreground">
                              <strong>Votre réponse:</strong> {answer?.label}
                            </p>
                            
                            <p className="text-sm">
                              <strong>Justification:</strong> {answer?.explanation}
                            </p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* Recommendations */}
                <Card className="p-4 bg-blue-50">
                  <h3 className="font-semibold mb-2">Recommandations personnalisées</h3>
                  <div className="space-y-2 text-sm">
                    {scorePercentage >= 80 ? (
                      <div>
                        <p>✅ Excellent profil PMO avec une vision stratégique développée</p>
                        <p>✅ Capacité démontrée à gérer des situations complexes</p>
                        <p>💡 Poursuivez le développement de vos soft skills en leadership</p>
                      </div>
                    ) : scorePercentage >= 60 ? (
                      <div>
                        <p>✅ Bonnes bases méthodologiques</p>
                        <p>🔶 Développez votre approche de la gestion des risques</p>
                        <p>💡 Renforcez vos compétences en médiation et négociation</p>
                      </div>
                    ) : (
                      <div>
                        <p>🔶 Approfondissez les fondamentaux du PMO</p>
                        <p>🔶 Focalisez-vous sur la gestion proactive des risques</p>
                        <p>💡 Développez votre capacité d'analyse et de prise de décision</p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Navigation */}
                <div className="flex justify-center pt-6">
                  <Button
                    onClick={handleFinish}
                    className="btn-hero flex items-center gap-2"
                  >
                    Continuer
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero p-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Progress Header */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-white text-sm">
                Question {currentQuestion + 1} sur {caseStudyQuestions.length}
              </span>
              <span className="text-white text-sm">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            
            {/* Timer prominently displayed */}
            <div className="flex items-center justify-center">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg border-2 transition-all duration-200 ${
                timeLeft <= 10 
                  ? 'bg-red-500/20 text-red-300 border-red-400 animate-pulse' 
                  : timeLeft <= 20
                  ? 'bg-orange-500/20 text-orange-300 border-orange-400'
                  : 'bg-white/10 text-white border-white/30'
              }`}>
                <Timer className={`w-5 h-5 ${timeLeft <= 10 ? 'animate-pulse' : ''}`} />
                <span className="min-w-[3ch] text-center">{timeLeft}</span>
                <span>secondes</span>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <Card className="card-elevated">
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <currentQ.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gradient-primary">
                    {currentQ.category}
                  </CardTitle>
                  <CardDescription>
                    Cas pratique PMO - Question {currentQuestion + 1}/{caseStudyQuestions.length}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Scenario */}
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">📋 Contexte</h3>
                <p className="text-sm leading-relaxed">{currentQ.scenario}</p>
              </div>

              {/* Question */}
              <div>
                <h3 className="font-semibold mb-4">❓ {currentQ.question}</h3>
                
                {timeExpired ? (
                  // Show correct answer when time expired
                  <div className="space-y-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <h4 className="font-semibold text-red-800 mb-2">⏰ Temps écoulé!</h4>
                      <p className="text-sm text-red-700">
                        Votre réponse a été automatiquement sélectionnée. Voici la meilleure réponse :
                      </p>
                    </div>
                    
                    <div className="space-y-3">
                      {currentQ.options.map((option, index) => {
                        const isSelected = currentAnswer === option;
                        const isCorrect = option.points === 5;
                        
                        return (
                          <Card 
                            key={index}
                            className={`${
                              isCorrect 
                                ? 'ring-2 ring-green-500 bg-green-50' 
                                : isSelected 
                                ? 'ring-2 ring-red-500 bg-red-50'
                                : 'bg-gray-50'
                            }`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                                  isCorrect
                                    ? 'border-green-500 bg-green-500 text-white'
                                    : isSelected
                                    ? 'border-red-500 bg-red-500 text-white'
                                    : 'border-gray-400 bg-gray-200'
                                }`}>
                                  {isCorrect ? '✓' : isSelected ? '✗' : String.fromCharCode(65 + index)}
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm leading-relaxed mb-2">{option.label}</p>
                                  {(isCorrect || isSelected) && (
                                    <p className="text-xs italic text-muted-foreground">
                                      <strong>{isCorrect ? 'Meilleure réponse' : 'Votre réponse'} :</strong> {option.explanation}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  // Normal question display
                  <div className="space-y-3">
                    {currentQ.options.map((option, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <Card 
                          className={`cursor-pointer transition-all duration-200 ${
                            currentAnswer === option
                              ? 'ring-2 ring-primary bg-primary/5'
                              : 'hover:shadow-md hover:bg-muted/50'
                          }`}
                          onClick={() => !timeExpired && handleAnswerSelect(option)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                                currentAnswer === option
                                  ? 'border-primary bg-primary text-white'
                                  : 'border-muted-foreground'
                              }`}>
                                {String.fromCharCode(65 + index)}
                              </div>
                              <p className="text-sm leading-relaxed">{option.label}</p>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex justify-end pt-6">
                <Button
                  onClick={handleNext}
                  disabled={!currentAnswer && !timeExpired}
                  className="btn-hero flex items-center gap-2"
                >
                  {timeExpired 
                    ? 'Continuer' 
                    : currentQuestion === caseStudyQuestions.length - 1 
                    ? 'Terminer le test' 
                    : 'Suivant'
                  }
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default PMOCasePractique;