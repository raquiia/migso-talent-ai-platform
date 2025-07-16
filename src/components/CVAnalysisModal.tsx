import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Upload, 
  FileText, 
  Brain, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  User,
  Building,
  Phone,
  Mail,
  MapPin,
  Calendar,
  X
} from 'lucide-react';

interface CVAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  onComplete: (data: any) => void;
  onError: (error: string) => void;
}

const analysisSteps = [
  { 
    id: 'upload', 
    label: 'Téléchargement', 
    icon: Upload, 
    description: 'Sécurisation du fichier...',
    estimatedTime: 5 
  },
  { 
    id: 'extract', 
    label: 'Extraction du texte', 
    icon: FileText, 
    description: 'Lecture du contenu...',
    estimatedTime: 15 
  },
  { 
    id: 'analyze', 
    label: 'Analyse IA', 
    icon: Brain, 
    description: 'Intelligence artificielle en action...',
    estimatedTime: 25 
  },
  { 
    id: 'complete', 
    label: 'Pré-remplissage', 
    icon: Sparkles, 
    description: 'Application des données...',
    estimatedTime: 10 
  }
];

const fieldLabels = {
  firstName: { label: 'Prénom', icon: User },
  lastName: { label: 'Nom', icon: User },
  email: { label: 'Email', icon: Mail },
  phone: { label: 'Téléphone', icon: Phone },
  currentCompany: { label: 'Entreprise actuelle', icon: Building },
  lastPosition: { label: 'Dernier poste', icon: Building },
  yearsOfExperience: { label: 'Années d\'expérience', icon: Calendar },
  currentLocation: { label: 'Localisation', icon: MapPin }
};

export const CVAnalysisModal = ({ 
  isOpen, 
  onClose, 
  fileName, 
  onComplete, 
  onError 
}: CVAnalysisModalProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [extractedFields, setExtractedFields] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Timer effect
  useEffect(() => {
    if (!isOpen || isCompleted || hasError) return;

    const interval = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isCompleted, hasError]);

  // Progress simulation
  useEffect(() => {
    if (!isOpen || isCompleted || hasError) return;

    const totalSteps = analysisSteps.length;
    const stepProgress = (currentStep / totalSteps) * 100;
    const innerStepProgress = (timeElapsed % 10) * 2; // Simulated progress within step
    const totalProgress = Math.min(stepProgress + (innerStepProgress / totalSteps), 95);
    
    setProgress(totalProgress);

    // Auto-advance steps
    if (timeElapsed > 0 && timeElapsed % 8 === 0 && currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    }
  }, [timeElapsed, currentStep, isOpen, isCompleted, hasError]);

  const handleComplete = (data: any) => {
    setProgress(100);
    setIsCompleted(true);
    
    // Simulate field extraction animation
    const fields = Object.keys(data).filter(key => 
      data[key] && data[key] !== '' && fieldLabels[key as keyof typeof fieldLabels]
    );
    
    fields.forEach((field, index) => {
      setTimeout(() => {
        setExtractedFields(prev => [...prev, field]);
      }, index * 200);
    });

    setTimeout(() => {
      onComplete(data);
    }, fields.length * 200 + 1000);
  };

  const handleError = (error: string) => {
    setHasError(true);
    setErrorMessage(error);
    onError(error);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-2xl max-h-[90vh] overflow-y-auto" 
        data-cv-analysis-modal
        ref={(el) => {
          if (el) {
            (el as any).handleComplete = handleComplete;
            (el as any).handleError = handleError;
          }
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <motion.div
              animate={{ rotate: isCompleted ? 0 : 360 }}
              transition={{ duration: 2, repeat: isCompleted ? 0 : Infinity, ease: "linear" }}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              ) : hasError ? (
                <AlertTriangle className="h-6 w-6 text-destructive" />
              ) : (
                <Brain className="h-6 w-6 text-primary" />
              )}
            </motion.div>
            {isCompleted ? 'CV analysé avec succès' : hasError ? 'Erreur d\'analyse' : 'Analyse de votre CV en cours'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* File info */}
          <Card className="p-4 bg-muted/50">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium text-sm">{fileName}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTime(timeElapsed)}
                  </span>
                  {!isCompleted && !hasError && (
                    <span>Temps estimé restant: ~{Math.max(0, 60 - timeElapsed)}s</span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {!hasError && (
            <>
              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progression</span>
                  <span className="font-medium">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Steps */}
              <div className="space-y-3">
                {analysisSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index === currentStep;
                  const isStepCompleted = index < currentStep || (isCompleted && index <= currentStep);
                  
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                        isActive ? 'bg-primary/10 border border-primary/20' : 
                        isStepCompleted ? 'bg-green-50 border border-green-200' : 
                        'bg-muted/30'
                      }`}
                    >
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        isStepCompleted ? 'bg-green-500' : 
                        isActive ? 'bg-primary' : 
                        'bg-muted'
                      }`}>
                        {isStepCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-white" />
                        ) : (
                          <Icon className={`h-4 w-4 ${
                            isActive ? 'text-white animate-pulse' : 'text-muted-foreground'
                          }`} />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${
                          isActive ? 'text-primary' : 
                          isStepCompleted ? 'text-green-700' : 
                          'text-muted-foreground'
                        }`}>
                          {step.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {isActive ? step.description : 
                           isStepCompleted ? 'Terminé' : 
                           'En attente...'}
                        </p>
                      </div>
                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="w-2 h-2 bg-primary rounded-full"
                        />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </>
          )}

          {/* Error state */}
          {hasError && (
            <Card className="p-4 border-destructive bg-destructive/5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="font-medium text-destructive">Erreur lors de l'analyse</p>
                  <p className="text-sm text-muted-foreground">{errorMessage}</p>
                  <p className="text-sm text-muted-foreground">
                    Vous pouvez continuer en remplissant manuellement les informations.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Extracted fields preview */}
          {isCompleted && extractedFields.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-medium">Informations extraites</h3>
                <Badge variant="secondary">{extractedFields.length} champs</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <AnimatePresence>
                  {extractedFields.map((field, index) => {
                    const fieldInfo = fieldLabels[field as keyof typeof fieldLabels];
                    if (!fieldInfo) return null;
                    
                    const Icon = fieldInfo.icon;
                    
                    return (
                      <motion.div
                        key={field}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-2 p-2 bg-green-50 rounded-lg border border-green-200"
                      >
                        <Icon className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-700">
                          {fieldInfo.label}
                        </span>
                        <CheckCircle2 className="h-3 w-3 text-green-500 ml-auto" />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* Tips while waiting */}
          {!isCompleted && !hasError && (
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="space-y-2">
                <h3 className="font-medium text-primary flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Le saviez-vous ?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Notre IA analyse votre CV pour identifier automatiquement vos compétences PMO, 
                  vos certifications, et votre expérience dans la gestion de projet. 
                  Cela nous permet de vous proposer les missions les plus adaptées à votre profil.
                </p>
              </div>
            </Card>
          )}

          {/* Success message */}
          {isCompleted && (
            <Card className="p-4 bg-green-50 border-green-200">
              <div className="space-y-2">
                <h3 className="font-medium text-green-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Analyse terminée avec succès !
                </h3>
                <p className="text-sm text-green-600">
                  Vos informations ont été pré-remplies automatiquement. 
                  Vous pourrez les modifier si nécessaire dans les étapes suivantes.
                </p>
              </div>
            </Card>
          )}

          {/* Actions */}
          {(hasError || isCompleted) && (
            <div className="flex justify-end">
              <Button onClick={onClose} className="min-w-24">
                {isCompleted ? 'Continuer' : 'Fermer'}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};