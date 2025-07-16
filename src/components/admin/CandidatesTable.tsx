import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Eye,
  Trash2,
  Download,
  Mail,
  Phone,
  Calendar,
  Euro,
  MapPin,
  Brain,
  FileText,
  ThumbsUp,
  ThumbsDown,
  Shield,
  ExternalLink,
  HelpCircle
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CandidateData } from "@/hooks/useAdminData";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { auditActions } from "@/lib/audit";

interface CandidatesTableProps {
  candidates: CandidateData[];
  onDataChange: () => void;
}

const CandidatesTable = ({ candidates, onDataChange }: CandidatesTableProps) => {
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const { toast } = useToast();

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCandidates(candidates.map(c => c.id));
    } else {
      setSelectedCandidates([]);
    }
  };

  const handleSelectCandidate = (candidateId: string, checked: boolean) => {
    if (checked) {
      setSelectedCandidates(prev => [...prev, candidateId]);
    } else {
      setSelectedCandidates(prev => prev.filter(id => id !== candidateId));
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatSalary = (salary: number | undefined) => {
    if (!salary) return "N/A";
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(salary);
  };

  const getDisplayName = (candidate: CandidateData) => {
    if (candidate.full_name) return candidate.full_name;
    if (candidate.first_name && candidate.last_name) {
      return `${candidate.first_name} ${candidate.last_name}`;
    }
    if (candidate.first_name) return candidate.first_name;
    if (candidate.last_name) return candidate.last_name;
    return "N/A";
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-500">Accepté</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Refusé</Badge>;
      default:
        return <Badge variant="secondary">En attente</Badge>;
    }
  };

  const getRecommendationBadge = (recommendation: string | null, score: number | null) => {
    if (!recommendation && !score) {
      return <Badge variant="outline">Non évalué</Badge>;
    }
    
    if (score && score >= 70) {
      return <Badge className="bg-green-500">Recommandé</Badge>;
    } else if (score && score >= 50) {
      return <Badge className="bg-yellow-500">À considérer</Badge>;
    } else if (score && score < 50) {
      return <Badge variant="destructive">Non recommandé</Badge>;
    }
    
    if (recommendation) {
      if (recommendation.toLowerCase().includes('recommandé') || recommendation.toLowerCase().includes('excellent')) {
        return <Badge className="bg-green-500">Recommandé</Badge>;
      }
      if (recommendation.toLowerCase().includes('considérer') || recommendation.toLowerCase().includes('moyen')) {
        return <Badge className="bg-yellow-500">À considérer</Badge>;
      }
      return <Badge variant="destructive">Non recommandé</Badge>;
    }
    
    return <Badge variant="outline">En cours</Badge>;
  };

  const getWorkModeBadge = (workMode: string | undefined) => {
    if (!workMode) return <Badge variant="outline">N/A</Badge>;
    
    const modeLabels = {
      remote: 'Remote',
      hybrid: 'Hybride',
      onsite: 'Sur site'
    };
    
    return <Badge variant="outline">{modeLabels[workMode as keyof typeof modeLabels] || workMode}</Badge>;
  };

  const calculateAutoEvalScore = (assessments: any) => {
    if (!assessments) return null;
    
    const cvAnalysis = assessments.cv_analysis as any;
    
    // Prioritize CV analysis skills over manual assessment (same logic as PMOSkillsSection)
    const getCombinedSkillValue = (manualValue: number | null, cvValue: number | null) => {
      if (cvValue !== null && cvValue !== undefined) return cvValue;
      return manualValue || 0;
    };

    const skills = [
      getCombinedSkillValue(assessments.skills_planning, cvAnalysis?.pmoSkills?.skillsAssessment?.planning),
      getCombinedSkillValue(assessments.skills_risk_management, cvAnalysis?.pmoSkills?.skillsAssessment?.risk),
      getCombinedSkillValue(assessments.skills_stakeholder_management, cvAnalysis?.pmoSkills?.skillsAssessment?.stakeholders),
      getCombinedSkillValue(assessments.skills_budget_management, cvAnalysis?.pmoSkills?.skillsAssessment?.budget),
      getCombinedSkillValue(assessments.skills_governance, cvAnalysis?.pmoSkills?.skillsAssessment?.governance)
    ];
    
    // Filtrer les compétences qui ont été notées (> 0)
    const validSkills = skills.filter(skill => skill && skill > 0);
    
    if (validSkills.length === 0) return null;
    
    // Calculer la moyenne et convertir sur 100 (les compétences sont notées sur 10)
    const average = validSkills.reduce((sum, skill) => sum + skill, 0) / validSkills.length;
    return Math.round(average * 10); // Convertir de /10 à /100
  };

  // Fonction pour calculer les vraies années d'expérience
  const calculateRealExperience = (experiences: any[]): number => {
    if (!Array.isArray(experiences) || experiences.length === 0) return 0;
    
    let totalMonths = 0;
    const currentDate = new Date('2025-07-16'); // Date actuelle
    
    const parseDate = (dateStr: string): Date | null => {
      if (!dateStr) return null;
      
      // Nettoyage de la chaîne
      const cleaned = dateStr.trim().toLowerCase();
      
      // Gestion des formats courants
      const formats = [
        /^(\d{4})$/, // 2020
        /^(\w+)\.?\s+(\d{4})$/, // Jun. 2024, Jun 2024
        /^(\d{1,2})\/(\d{4})$/, // 06/2024
        /^(\d{1,2})-(\d{4})$/, // 06-2024
      ];
      
      // Format année seule
      if (/^\d{4}$/.test(cleaned)) {
        return new Date(parseInt(cleaned), 0, 1);
      }
      
      // Format mois année
      const monthYear = cleaned.match(/^(\w+)\.?\s+(\d{4})$/);
      if (monthYear) {
        const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun',
                           'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        const monthIndex = monthNames.findIndex(m => 
          monthYear[1].startsWith(m) || m.startsWith(monthYear[1].substring(0, 3))
        );
        if (monthIndex !== -1) {
          return new Date(parseInt(monthYear[2]), monthIndex, 1);
        }
      }
      
      // Format MM/YYYY ou MM-YYYY
      const numericMonth = cleaned.match(/^(\d{1,2})[-\/](\d{4})$/);
      if (numericMonth) {
        return new Date(parseInt(numericMonth[2]), parseInt(numericMonth[1]) - 1, 1);
      }
      
      return null;
    };
    
    const isCurrentPosition = (endStr: string): boolean => {
      const lower = endStr.toLowerCase().trim();
      return lower.includes('present') || 
             lower.includes('current') || 
             lower.includes('now') || 
             lower.includes('actuel') ||
             lower.includes('aujourd') ||
             lower === '';
    };
    
    const calculateMonthsDifference = (start: Date, end: Date): number => {
      return (end.getFullYear() - start.getFullYear()) * 12 + 
             (end.getMonth() - start.getMonth());
    };
    
    experiences.forEach(exp => {
      const period = exp.period || '';
      if (!period) return;
      
      // Séparation des dates de début et fin
      const separators = ['–', '-', 'to', 'à', 'au'];
      let startStr = '';
      let endStr = '';
      
      for (const sep of separators) {
        if (period.includes(sep)) {
          const parts = period.split(sep).map(s => s.trim());
          if (parts.length >= 2) {
            startStr = parts[0];
            endStr = parts[1];
            break;
          }
        }
      }
      
      // Si pas de séparateur trouvé, on considère que c'est une période en cours
      if (!startStr && !endStr) {
        startStr = period;
        endStr = 'present';
      }
      
      const startDate = parseDate(startStr);
      let endDate: Date;
      
      // Si pas de date de fin ou mots-clés "present"
      if (!endStr || isCurrentPosition(endStr)) {
        endDate = currentDate;
      } else {
        const parsedEndDate = parseDate(endStr);
        endDate = parsedEndDate || currentDate;
      }
      
      if (startDate && endDate) {
        const months = calculateMonthsDifference(startDate, endDate);
        totalMonths += Math.max(months, 0); // Éviter les valeurs négatives
      }
    });
    
    console.log('calculateRealExperience result:', Math.max(Math.round(totalMonths / 12), 0), 'totalMonths:', totalMonths);
    return Math.max(Math.round(totalMonths / 12), 0);
  };

  const calculateAutomaticPMOScore = (assessments: any) => {
    if (!assessments?.cv_analysis) return null;
    
    const cvAnalysis = assessments.cv_analysis as any;
    
    // Score de base selon les années d'expérience
    const yearsExp = cvAnalysis.yearsOfExperience || 0;
    let baseScore = 0;
    
    if (yearsExp >= 15) baseScore = 75;      // Expert senior
    else if (yearsExp >= 10) baseScore = 65; // Senior confirmé
    else if (yearsExp >= 6) baseScore = 50;  // Senior
    else if (yearsExp >= 3) baseScore = 35;  // Intermédiaire
    else if (yearsExp >= 1) baseScore = 20;  // Junior confirmé
    else baseScore = 10;                     // Débutant
    
    let bonusScore = 0;
    
    // Bonus certifications PMO
    const qualifications = cvAnalysis.qualifications || {};
    const certifications = qualifications.certifications || [];
    const pmoCertifs = certifications.filter((cert: string) => 
      cert.toLowerCase().includes('pmp') || 
      cert.toLowerCase().includes('prince2') || 
      cert.toLowerCase().includes('project management')
    );
    bonusScore += pmoCertifs.length * 8; // Max 24 points pour 3 certifications majeures
    
    // Bonus méthodologies avancées
    const methodologies = Array.isArray(cvAnalysis.methodologies) ? cvAnalysis.methodologies : [];
    const advancedMethods = methodologies.filter((method: string) =>
      method.toLowerCase().includes('agile') ||
      method.toLowerCase().includes('scrum') ||
      method.toLowerCase().includes('waterfall')
    );
    bonusScore += Math.min(advancedMethods.length * 3, 9); // Max 9 points
    
    // Analyse des expériences pour taille d'équipe et responsabilités
    const experiences = Array.isArray(cvAnalysis.professionalExperience?.companies) 
      ? cvAnalysis.professionalExperience.companies 
      : Array.isArray(cvAnalysis.experiences) ? cvAnalysis.experiences : [];
    
    let leadershipBonus = 0;
    let complexityBonus = 0;
    
    experiences.forEach((exp: any) => {
      const description = (exp.description || '').toLowerCase();
      const position = (exp.position || '').toLowerCase();
      
      // Bonus leadership (taille d'équipe)
      if (description.includes('équipe') || description.includes('team') || 
          position.includes('manager') || position.includes('lead')) {
        const numbers = description.match(/\d+/g);
        if (numbers) {
          const maxNum = Math.max(...numbers.map(n => parseInt(n)).filter(n => n > 0 && n < 100));
          if (maxNum >= 20) leadershipBonus = Math.max(leadershipBonus, 8);
          else if (maxNum >= 10) leadershipBonus = Math.max(leadershipBonus, 5);
          else if (maxNum >= 5) leadershipBonus = Math.max(leadershipBonus, 3);
        } else if (position.includes('manager')) {
          leadershipBonus = Math.max(leadershipBonus, 3);
        }
      }
      
      // Bonus complexité des projets
      const complexKeywords = ['budget', 'million', 'international', 'transformation', 'stratégique'];
      const foundKeywords = complexKeywords.filter(keyword => description.includes(keyword));
      complexityBonus += Math.min(foundKeywords.length, 3); // Max 3 points par expérience
    });
    
    bonusScore += Math.min(leadershipBonus, 8); // Max 8 points leadership
    bonusScore += Math.min(complexityBonus, 7); // Max 7 points complexité
    
    // Bonus éducation
    const education = Array.isArray(cvAnalysis.education) ? cvAnalysis.education : [];
    const hasAdvancedDegree = education.some((edu: any) => {
      const degree = (edu.degree || '').toLowerCase();
      return degree.includes('master') || degree.includes('ingénieur') || degree.includes('engineer');
    });
    if (hasAdvancedDegree) bonusScore += 5;
    
    const finalScore = Math.min(baseScore + bonusScore, 100);
    return finalScore;
  };

  const getFinalScore = (assessments: any) => {
    if (!assessments) return null;
    
    // 1. Score IA PMO (priorité la plus haute - score de qualité)
    if (assessments.ai_pmo_score != null) return assessments.ai_pmo_score;
    
    // 2. Score PMO du CV (score basé sur l'analyse IA du CV)
    if (assessments.cv_pmo_score != null) return assessments.cv_pmo_score;
    
    // 3. Score basé sur l'analyse CV détaillée
    const cvAnalysis = assessments.cv_analysis as any;
    if (cvAnalysis?.pmoCompatibilityScore?.overallScore != null) return cvAnalysis.pmoCompatibilityScore.overallScore;
    if (cvAnalysis?.overallPMOScore != null) return cvAnalysis.overallPMOScore;
    if (cvAnalysis?.pmoSkills?.overallScore != null) return cvAnalysis.pmoSkills.overallScore;
    
    // 4. Score automatique manuel (plus bas en priorité car moins précis)
    if (assessments.automated_score != null) return assessments.automated_score;
    
    // 5. Score automatique calculé depuis l'analyse CV (fallback)
    const automaticScore = calculateAutomaticPMOScore(assessments);
    if (automaticScore != null) return automaticScore;
    
    // 6. Fallback final: score auto-évaluation
    return calculateAutoEvalScore(assessments);
  };

  const getScoreSource = (assessments: any): { source: string, badge: string, description: string } => {
    if (!assessments) return { source: "N/A", badge: "outline", description: "Aucune donnée" };
    
    // 1. Score IA PMO (priorité la plus haute)
    if (assessments.ai_pmo_score != null) 
      return { source: "IA PMO", badge: "default", description: "Score généré par l'IA après évaluation complète" };
    
    // 2. Score PMO du CV
    if (assessments.cv_pmo_score != null) 
      return { source: "CV IA", badge: "secondary", description: "Score basé sur l'analyse IA du CV" };
    
    // 3. Score basé sur l'analyse CV détaillée
    const cvAnalysis = assessments.cv_analysis as any;
    if (cvAnalysis?.pmoCompatibilityScore?.overallScore != null || 
        cvAnalysis?.overallPMOScore != null || 
        cvAnalysis?.pmoSkills?.overallScore != null) 
      return { source: "Analyse CV", badge: "secondary", description: "Score extrait de l'analyse détaillée du CV" };
    
    // 4. Score automatique manuel
    if (assessments.automated_score != null) 
      return { source: "Auto Manuel", badge: "outline", description: "Score saisi manuellement" };
    
    // 5. Score automatique calculé
    const automaticScore = calculateAutomaticPMOScore(assessments);
    if (automaticScore != null) 
      return { source: "Auto Calc", badge: "outline", description: "Score calculé automatiquement selon les critères" };
    
    // 6. Score auto-évaluation
    const autoEval = calculateAutoEvalScore(assessments);
    if (autoEval != null) 
      return { source: "Auto-éval", badge: "destructive", description: "Score basé sur l'auto-évaluation des compétences" };
    
    return { source: "N/A", badge: "outline", description: "Aucun score disponible" };
  };

  // Get CV score from cv_analysis when cv_pmo_score is not available
  const getCVScore = (pmoAssessments: any): number | null => {
    if (pmoAssessments?.cv_pmo_score) {
      return pmoAssessments.cv_pmo_score;
    }
    
    // Fallback to cv_analysis score
    try {
      const cvAnalysis = pmoAssessments?.cv_analysis;
      if (cvAnalysis && typeof cvAnalysis === 'object') {
        return cvAnalysis.pmoCompatibilityScore?.overallScore || null;
      }
    } catch (error) {
      console.error('Error parsing CV analysis:', error);
    }
    
    return null;
  };

  const getEducationInfo = (candidate: CandidateData) => {
    const cvAnalysis = candidate.pmo_assessments?.cv_analysis as any;
    
    // Données de base du profil - privilégier diploma_title si education_level est vide
    const educationLevel = candidate.education_level || cvAnalysis?.education_level;
    const diplomaTitle = candidate.diploma_title;
    const diplomaYear = candidate.diploma_year;
    
    // Utiliser diploma_title comme niveau d'éducation principal si education_level est vide
    const displayLevel = educationLevel || diplomaTitle || "N/A";
    
    // Détection ingénieur depuis CV analysis ou titre de diplôme
    let hasEngineerBonus = cvAnalysis?.hasEngineerDegree || false;
    if (!hasEngineerBonus && diplomaTitle) {
      hasEngineerBonus = diplomaTitle.toLowerCase().includes('ingénieur') || 
                        diplomaTitle.toLowerCase().includes('engineer') ||
                        diplomaTitle.toLowerCase().includes('engineering') ||
                        diplomaTitle.toLowerCase().includes('ing.') ||
                        diplomaTitle.toLowerCase().includes('master') ||
                        diplomaTitle.toLowerCase().includes('msc');
    }
    
    // Éligibilité Bac+5 - vérifier dans les titres de diplôme aussi
    const isEligible = cvAnalysis?.isEducationEligible || 
                      (displayLevel && (
                        displayLevel.includes('Bac+5') || 
                        displayLevel.includes('Master') || 
                        displayLevel.includes('Ingénieur')
                      )) ||
                      (diplomaTitle && (
                        diplomaTitle.toLowerCase().includes('master') ||
                        diplomaTitle.toLowerCase().includes('msc') ||
                        diplomaTitle.toLowerCase().includes('engineer')
                      ));
    
    return { 
      educationLevel: displayLevel, 
      isEligible, 
      hasEngineerBonus, 
      diplomaTitle, 
      diplomaYear 
    };
  };

  const handleExportCSV = () => {
    toast({
      title: "Export en cours",
      description: "L'export CSV est en cours de développement"
    });
  };

  const handleDeleteSelected = () => {
    toast({
      title: "Suppression en cours",
      description: `${selectedCandidates.length} candidat(s) sélectionné(s) pour suppression`
    });
  };

  const handleDeleteCandidate = async (candidateId: string, candidateName: string) => {
    try {
      console.log('Deleting candidate:', candidateId, candidateName);
      
      const { error } = await supabase
        .from('profiles')
        .update({ 
          deleted: true, 
          deleted_at: new Date().toISOString() 
        })
        .eq('id', candidateId);

      if (error) {
        console.error('Supabase error during deletion:', error);
        throw error;
      }

      console.log('Candidate successfully marked as deleted in database');

      // Log audit
      auditActions.candidateDeleted(candidateId, candidateName);

      toast({
        title: "Candidat supprimé",
        description: `${candidateName} a été supprimé avec succès`,
      });
      
      // Forcer le rafraîchissement des données
      console.log('Calling onDataChange to refresh the list');
      onDataChange();
      
    } catch (err) {
      console.error('Error deleting candidate:', err);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le candidat",
        variant: "destructive"
      });
    }
  };

  const CandidateDetailsDialog = ({ candidate }: { candidate: CandidateData }) => (
    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Détails du candidat - {getDisplayName(candidate)}</DialogTitle>
        <DialogDescription>
          Informations complètes du candidat
        </DialogDescription>
      </DialogHeader>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-blue-50/50 dark:bg-blue-950/30 p-4 rounded-lg">
            <h3 className="font-semibold mb-3 text-blue-800 dark:text-blue-200">🎯 Expérience Professionnelle</h3>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <p><strong>Expérience:</strong> {candidate.years_of_experience ? `${candidate.years_of_experience} ans` : "N/A"}</p>
                <p><strong>Niveau:</strong> {candidate.pmo_assessments?.seniority_level || "N/A"}</p>
              </div>
              <p><strong>Entreprise actuelle:</strong> {candidate.current_company || "N/A"}</p>
              <p><strong>Dernier poste:</strong> {candidate.last_position || "N/A"}</p>
              
              {candidate.methodologies && candidate.methodologies.length > 0 && (
                <div>
                  <p><strong>Méthodologies:</strong></p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {candidate.methodologies.map((method, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {method}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {candidate.tools && candidate.tools.length > 0 && (
                <div>
                  <p><strong>Outils maîtrisés:</strong></p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {candidate.tools.map((tool, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {candidate.sectors_of_interest && candidate.sectors_of_interest.length > 0 && (
                <div>
                  <p><strong>Secteurs d'intérêt:</strong></p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {candidate.sectors_of_interest.map((sector, index) => (
                      <Badge key={index} variant="outline" className="text-xs bg-green-50 dark:bg-green-950">
                        {sector}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Informations personnelles</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Email:</strong> {candidate.email || "N/A"}</p>
              <p><strong>Téléphone:</strong> {candidate.phone || "N/A"}</p>
              <p><strong>Localisation:</strong> {candidate.current_location || "N/A"}</p>
              <p><strong>Date d'inscription:</strong> {formatDate(candidate.created_at)}</p>
            </div>
          </div>

            <div>
              <h3 className="font-semibold mb-2">Évaluations PMO</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Score Final:</strong> {(() => {
                  const finalScore = getFinalScore(candidate.pmo_assessments);
                  return finalScore ? `${finalScore}/100` : "N/A";
                })()}</p>
                <p><strong>Score auto-éval PMO:</strong> {(() => {
                  const autoEvalScore = calculateAutoEvalScore(candidate.pmo_assessments);
                  return autoEvalScore ? `${autoEvalScore}/100` : "N/A";
                })()}</p>
                <p><strong>Score IA PMO:</strong> {candidate.pmo_assessments?.ai_pmo_score ? `${candidate.pmo_assessments.ai_pmo_score}/100` : "N/A"}</p>
                <p><strong>Score CV:</strong> {(() => {
                  const cvScore = getCVScore(candidate.pmo_assessments);
                  return cvScore ? `${cvScore}/100` : "N/A";
                })()}</p>
                <p><strong>Niveau de séniorité:</strong> {candidate.pmo_assessments?.seniority_level || "N/A"}</p>
                <p><strong>Taille d'équipe gérée:</strong> {candidate.pmo_assessments?.team_size_managed || "N/A"}</p>
                <p><strong>Méthodologie:</strong> {candidate.pmo_assessments?.project_methodology || "N/A"}</p>
                <p><strong>Recommandation IA:</strong> {candidate.pmo_assessments?.ai_recommendation || "Non évalué"}</p>
                
                {getEducationInfo(candidate) && (
                  <>
                    <p><strong>Niveau d'éducation:</strong> {getEducationInfo(candidate)?.educationLevel || "N/A"}</p>
                    <p><strong>Éligibilité Bac+5:</strong> {getEducationInfo(candidate)?.isEligible ? "✅ Oui" : "❌ Non"}</p>
                    <p><strong>Diplôme d'ingénieur:</strong> {getEducationInfo(candidate)?.hasEngineerBonus ? "✅ Oui" : "❌ Non"}</p>
                  </>
                )}
                
                {candidate.pmo_assessments?.ai_analysis_summary && (
                  <div className="mt-3">
                    <p><strong>Résumé IA:</strong></p>
                    <div className="bg-muted/50 p-2 rounded text-xs mt-1">
                      {candidate.pmo_assessments.ai_analysis_summary.slice(0, 200)}
                      {candidate.pmo_assessments.ai_analysis_summary.length > 200 && "..."}
                    </div>
                  </div>
                )}
              </div>
            </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Préférences de mission</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Disponibilité:</strong> {candidate.mission_preferences?.availability ? formatDate(candidate.mission_preferences.availability) : "N/A"}</p>
              <p><strong>Salaire souhaité:</strong> {formatSalary(candidate.mission_preferences?.salary)}</p>
              <p><strong>Mode de travail:</strong> {candidate.mission_preferences?.work_mode || "N/A"}</p>
              <p><strong>Rayon de mobilité:</strong> {candidate.mission_preferences?.mobility_radius || "N/A"} km</p>
              <p><strong>Localisations:</strong> {candidate.mission_preferences?.locations?.join(", ") || "N/A"}</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Consentements</h3>
            <div className="space-y-2 text-sm">
              <p><strong>RGPD:</strong> {candidate.gdpr_accepted ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Date RGPD:</strong> {formatDate(candidate.gdpr_accepted_date)}</p>
              <p><strong>Sembly AI:</strong> {candidate.sembly_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Traitement des données:</strong> {candidate.data_processing_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
              <p><strong>Conservation données:</strong> {candidate.data_retention_consent ? "✅ Accepté" : "❌ Non accepté"}</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Statut</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Statut candidature:</strong> {getStatusBadge(candidate.application_status)}</p>
              <p><strong>CV téléchargé:</strong> {candidate.cv_filename || "Aucun"}</p>
              <p><strong>Expérience:</strong> {candidate.years_of_experience ? `${candidate.years_of_experience} ans` : "N/A"}</p>
              <p><strong>Niveau d'éducation:</strong> {candidate.education_level || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>
    </DialogContent>
  );

  if (candidates.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Aucun candidat trouvé avec les filtres appliqués</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Candidats ({candidates.length})
          </CardTitle>
          
          <div className="flex gap-2">
            {selectedCandidates.length > 0 && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleExportCSV}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Exporter CSV
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeleteSelected}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer ({selectedCandidates.length})
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedCandidates.length === candidates.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="min-w-[150px]">Candidat</TableHead>
                <TableHead className="min-w-[120px] bg-primary/5">Expérience Pro</TableHead>
                <TableHead className="min-w-[150px]">Contact</TableHead>
                <TableHead className="min-w-[150px] bg-primary/5">Formation</TableHead>
                <TableHead className="min-w-[120px] bg-accent/20">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className="flex items-center gap-1">
                        Score Final <HelpCircle className="h-3 w-3" />
                      </TooltipTrigger>
                       <TooltipContent>
                         <p>Score final calculé selon la priorité: IA PMO → CV IA → Analyse CV → Auto Manuel → Auto Calc → Auto-éval</p>
                       </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableHead>
                <TableHead className="min-w-[100px] bg-accent/20">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className="flex items-center gap-1">
                        Source <HelpCircle className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Source du score final utilisé</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableHead>
                <TableHead className="min-w-[150px] bg-accent/20">IA Recommandation</TableHead>
                <TableHead className="min-w-[120px] bg-accent/20">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className="flex items-center gap-1">
                        Auto-éval <HelpCircle className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Moyenne des 5 compétences PMO auto-évaluées (notation sur 10, convertie sur 100)</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableHead>
                <TableHead className="min-w-[100px] bg-accent/20">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className="flex items-center gap-1">
                        Score CV IA <HelpCircle className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Score PMO basé sur l'analyse IA du CV téléchargé</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableHead>
                <TableHead className="min-w-[100px] bg-accent/20">Statut</TableHead>
                <TableHead className="min-w-[120px] bg-secondary/10">Disponibilité</TableHead>
                <TableHead className="min-w-[100px] bg-secondary/10">Salaire</TableHead>
                <TableHead className="min-w-[120px] bg-secondary/10">Mode de travail</TableHead>
                <TableHead className="min-w-[150px]">Compétences Clés</TableHead>
                <TableHead className="min-w-[80px]">RGPD</TableHead>
                <TableHead className="min-w-[80px]">Sembly</TableHead>
                <TableHead className="min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            
            <TableBody>
              {candidates.map((candidate) => (
                <TableRow key={candidate.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedCandidates.includes(candidate.id)}
                      onCheckedChange={(checked) => 
                        handleSelectCandidate(candidate.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  
                  {/* Candidat */}
                  <TableCell className="font-medium">
                    <Link 
                      to={`/application-summary/${candidate.id}`}
                      className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {getDisplayName(candidate)}
                    </Link>
                  </TableCell>

                  {/* Expérience Pro */}
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">
                        {candidate.years_of_experience ? `${candidate.years_of_experience} ans` : "N/A"}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {candidate.current_company || "N/A"}
                      </div>
                    </div>
                  </TableCell>

                  {/* Contact */}
                  <TableCell>
                    <div className="text-sm space-y-1">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs">{candidate.email || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs">{candidate.phone || "N/A"}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Formation */}
                  <TableCell>
                    <div className="text-sm">
                      {(() => {
                        const educationInfo = getEducationInfo(candidate);
                        
                        return (
                          <div className="space-y-1">
                            {/* Niveau d'éducation */}
                            <div className="font-medium text-xs">
                              {educationInfo.educationLevel || "N/A"}
                            </div>
                            
                            {/* Année de diplôme si disponible */}
                            {educationInfo.diplomaYear && (
                              <div className="text-xs text-muted-foreground">
                                {educationInfo.diplomaYear}
                              </div>
                            )}
                            
                            {/* Badges */}
                            <div className="flex gap-1">
                              {educationInfo.hasEngineerBonus ? (
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                  Ingénieur
                                </Badge>
                              ) : educationInfo.isEligible ? (
                                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                  Bac+5
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs bg-gray-50 text-gray-700 border-gray-200">
                                  Non-Ingé
                                </Badge>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </TableCell>

                   {/* Score Final */}
                   <TableCell>
                     <div className="text-sm font-medium">
                       {(() => {
                         const finalScore = getFinalScore(candidate.pmo_assessments);
                         if (!finalScore) return "N/A";
                         
                         const scoreColor = finalScore >= 70 ? "text-green-600" : 
                                          finalScore >= 50 ? "text-orange-500" : "text-red-600";
                         
                         return <span className={scoreColor}>{finalScore}/100</span>;
                       })()}
                     </div>
                   </TableCell>

                   {/* Source du Score */}
                   <TableCell>
                     <TooltipProvider>
                       <Tooltip>
                         <TooltipTrigger>
                           {(() => {
                             const scoreSource = getScoreSource(candidate.pmo_assessments);
                             return (
                               <Badge 
                                 variant={scoreSource.badge as any}
                                 className="text-xs cursor-help"
                               >
                                 {scoreSource.source}
                               </Badge>
                             );
                           })()}
                         </TooltipTrigger>
                         <TooltipContent>
                           <p>{getScoreSource(candidate.pmo_assessments).description}</p>
                         </TooltipContent>
                       </Tooltip>
                     </TooltipProvider>
                   </TableCell>

                  {/* IA Recommandation */}
                  <TableCell>
                    {getRecommendationBadge(
                      candidate.pmo_assessments?.ai_recommendation,
                      getFinalScore(candidate.pmo_assessments)
                    )}
                  </TableCell>

                  {/* Auto-éval PMO */}
                  <TableCell>
                    <div className="text-sm">
                      {(() => {
                        const autoEvalScore = calculateAutoEvalScore(candidate.pmo_assessments);
                        if (!autoEvalScore) return "N/A";
                        
                        const scoreColor = autoEvalScore >= 70 ? "text-green-600" : 
                                         autoEvalScore >= 50 ? "text-orange-500" : "text-red-600";
                        
                        return <span className={scoreColor}>{autoEvalScore}/100</span>;
                      })()}
                    </div>
                  </TableCell>

                  {/* Score CV */}
                  <TableCell>
                    <div className="text-sm">
                      {(() => {
                        const cvScore = getCVScore(candidate.pmo_assessments);
                        if (!cvScore) return "N/A";
                        
                        const scoreColor = cvScore >= 70 ? "text-green-600" : 
                                         cvScore >= 50 ? "text-orange-500" : "text-red-600";
                        
                        return <span className={scoreColor}>{cvScore}/100</span>;
                      })()}
                    </div>
                  </TableCell>

                  {/* Statut */}
                  <TableCell>
                    {getStatusBadge(candidate.application_status)}
                  </TableCell>

                  {/* Disponibilité */}
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      {candidate.mission_preferences?.availability ? 
                        formatDate(candidate.mission_preferences.availability) : "N/A"}
                    </div>
                  </TableCell>

                  {/* Salaire */}
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Euro className="h-3 w-3 text-muted-foreground" />
                      {formatSalary(candidate.mission_preferences?.salary)}
                    </div>
                  </TableCell>

                  {/* Mode de travail */}
                  <TableCell>
                    {getWorkModeBadge(candidate.mission_preferences?.work_mode)}
                  </TableCell>

                  {/* Compétences Clés */}
                  <TableCell>
                    <div className="max-w-[150px]">
                      {candidate.tools && candidate.tools.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {candidate.tools.slice(0, 2).map((tool, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tool}
                            </Badge>
                          ))}
                          {candidate.tools.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{candidate.tools.length - 2}
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">N/A</span>
                      )}
                    </div>
                  </TableCell>

                   {/* RGPD */}
                   <TableCell>
                     <div className="text-center">
                       {candidate.gdpr_accepted ? (
                         <Shield className="h-4 w-4 text-green-600 mx-auto" />
                       ) : (
                         <Shield className="h-4 w-4 text-red-600 mx-auto" />
                       )}
                     </div>
                   </TableCell>

                   {/* Sembly */}
                   <TableCell>
                     <div className="text-center">
                       {candidate.sembly_consent ? (
                         <Brain className="h-4 w-4 text-green-600 mx-auto" />
                       ) : (
                         <Brain className="h-4 w-4 text-red-600 mx-auto" />
                       )}
                     </div>
                   </TableCell>

                   {/* Actions */}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" title="Vue rapide">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <CandidateDetailsDialog candidate={candidate} />
                      </Dialog>

                      <Link to={`/application-summary/${candidate.id}`}>
                        <Button variant="outline" size="sm" title="Vue détaillée">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer le candidat</AlertDialogTitle>
                            <AlertDialogDescription>
                              Êtes-vous sûr de vouloir supprimer {getDisplayName(candidate)} ? 
                              Cette action ne peut pas être annulée.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteCandidate(candidate.id, getDisplayName(candidate))}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default CandidatesTable;
