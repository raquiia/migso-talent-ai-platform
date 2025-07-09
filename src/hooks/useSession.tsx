import { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface SessionData {
  personalInfo?: any;
  qualifications?: any;
  sectors?: any;
  pmoSkills?: any;
  missionProjection?: any;
  gdprConsent?: boolean;
  cvAnalysis?: any;
  anonymousMode?: boolean;
  caseStudyResults?: any;
}

interface SessionContextType {
  sessionId: string;
  sessionData: SessionData;
  updateSessionData: (section: keyof SessionData, data: any) => void;
  clearSession: () => void;
  hasCompletedStep: (step: string) => boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionData, setSessionData] = useState<SessionData>({});

  useEffect(() => {
    // Get or create session ID
    let storedSessionId = localStorage.getItem('candidateSessionId');
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      localStorage.setItem('candidateSessionId', storedSessionId);
    }
    setSessionId(storedSessionId);

    // Load session data
    const storedData = localStorage.getItem('candidateSessionData');
    if (storedData) {
      try {
        setSessionData(JSON.parse(storedData));
      } catch (error) {
        console.error('Failed to load session data:', error);
      }
    }
  }, []);

  const updateSessionData = (section: keyof SessionData, data: any) => {
    setSessionData(prev => {
      const updated = { ...prev, [section]: data };
      localStorage.setItem('candidateSessionData', JSON.stringify(updated));
      return updated;
    });
  };

  const clearSession = () => {
    localStorage.removeItem('candidateSessionId');
    localStorage.removeItem('candidateSessionData');
    setSessionId(uuidv4());
    setSessionData({});
  };

  const hasCompletedStep = (step: string): boolean => {
    switch (step) {
      case 'personal-info': return !!sessionData.personalInfo;
      case 'qualifications': return !!sessionData.qualifications;
      case 'sectors': return !!sessionData.sectors;
      case 'pmo-skills': return !!sessionData.pmoSkills;
      case 'mission-projection': return !!sessionData.missionProjection;
      default: return false;
    }
  };

  const value = {
    sessionId,
    sessionData,
    updateSessionData,
    clearSession,
    hasCompletedStep
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};