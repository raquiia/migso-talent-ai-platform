import { useMemo } from 'react';

type SectionStatus = 'complete' | 'partial' | 'incomplete' | 'not-applicable';

interface SectionStatusInfo {
  status: SectionStatus;
  color: string;
  icon: string;
  progress: number;
}

export const useSectionStatus = (formData: any) => {
  const getSectionStatus = useMemo(() => {
    const checkMethodologySection = (): SectionStatusInfo => {
      const hasProjectExp = formData.hasProjectExperience;
      const hasMethodology = formData.projectMethodology;
      
      if (!hasProjectExp) {
        return { status: 'incomplete', color: 'destructive', icon: '🔴', progress: 0 };
      }
      
      if (hasProjectExp === 'none') {
        return { status: 'complete', color: 'secondary', icon: '⚪', progress: 100 };
      }
      
      if (hasProjectExp && hasMethodology) {
        return { status: 'complete', color: 'default', icon: '✅', progress: 100 };
      }
      
      return { status: 'partial', color: 'secondary', icon: '⚠️', progress: 50 };
    };

    const checkBudgetSection = (): SectionStatusInfo => {
      const hasBudgetExp = formData.hasBudgetExperience;
      const hasBudget = formData.largestProjectBudget;
      
      if (!hasBudgetExp) {
        return { status: 'incomplete', color: 'outline', icon: '📝', progress: 0 };
      }
      
      if (hasBudgetExp === 'no') {
        return { status: 'complete', color: 'secondary', icon: '⚪', progress: 100 };
      }
      
      if (hasBudgetExp === 'yes' && hasBudget) {
        return { status: 'complete', color: 'default', icon: '✅', progress: 100 };
      }
      
      return { status: 'partial', color: 'secondary', icon: '⚠️', progress: 70 };
    };

    const checkTeamSection = (): SectionStatusInfo => {
      const hasTeamExp = formData.hasTeamExperience;
      const hasInternational = formData.internationalExperience;
      const hasRemote = formData.remoteTeamExperience;
      
      if (!hasTeamExp) {
        return { status: 'incomplete', color: 'outline', icon: '📝', progress: 0 };
      }
      
      if (hasTeamExp === 'no') {
        return { status: 'complete', color: 'secondary', icon: '⚪', progress: 100 };
      }
      
      if (hasTeamExp === 'yes') {
        const fieldsCompleted = [hasInternational, hasRemote].filter(Boolean).length;
        const totalFields = 2;
        const progress = (fieldsCompleted / totalFields) * 100;
        
        if (progress === 100) {
          return { status: 'complete', color: 'default', icon: '✅', progress: 100 };
        }
        
        return { status: 'partial', color: 'secondary', icon: '⚠️', progress };
      }
      
      return { status: 'incomplete', color: 'outline', icon: '📝', progress: 0 };
    };

    const checkCommunicationSection = (): SectionStatusInfo => {
      const hasProjectExp = formData.hasProjectExperience;
      const hasCommFreq = formData.stakeholderCommunicationFrequency;
      
      if (!hasProjectExp || hasProjectExp === 'none') {
        return { status: 'not-applicable', color: 'outline', icon: '⚪', progress: 100 };
      }
      
      if (hasCommFreq) {
        return { status: 'complete', color: 'default', icon: '✅', progress: 100 };
      }
      
      return { status: 'incomplete', color: 'outline', icon: '📝', progress: 0 };
    };

    const checkCertificationsSection = (): SectionStatusInfo => {
      const hasPmp = formData.certificationPmp;
      const hasPrince2 = formData.certificationPrince2;
      const hasOther = formData.certificationOther;
      
      if (hasPmp || hasPrince2 || (hasOther && hasOther.trim())) {
        return { status: 'complete', color: 'default', icon: '✅', progress: 100 };
      }
      
      return { status: 'incomplete', color: 'outline', icon: '📝', progress: 0 };
    };

    return {
      methodology: checkMethodologySection(),
      budget: checkBudgetSection(),
      team: checkTeamSection(),
      communication: checkCommunicationSection(),
      certifications: checkCertificationsSection(),
    };
  }, [formData]);

  const overallProgress = useMemo(() => {
    const sections = Object.values(getSectionStatus);
    const totalProgress = sections.reduce((acc, section) => acc + section.progress, 0);
    return Math.round(totalProgress / sections.length);
  }, [getSectionStatus]);

  const hasErrors = useMemo(() => {
    return Object.values(getSectionStatus).some(section => section.status === 'incomplete');
  }, [getSectionStatus]);

  return {
    getSectionStatus,
    overallProgress,
    hasErrors
  };
};