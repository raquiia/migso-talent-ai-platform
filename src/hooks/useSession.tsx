import { createContext, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface SessionData {
  personalInfo?: any;
  qualifications?: any;
  sectors?: any;
  pmoSkills?: any;
  pmoExperience?: any;
  missionProjection?: any;
  gdprConsent?: boolean;
  cvAnalysis?: any;
  anonymousMode?: boolean;
  caseStudyResults?: any;
  evaluationResult?: any;
  createdAt?: number;
}

interface SessionContextType {
  sessionId: string;
  sessionData: SessionData;
  updateSessionData: (section: keyof SessionData, data: any) => void;
  clearSession: () => void;
  hasCompletedStep: (step: string) => boolean;
  startNewEvaluation: () => void;
  isSessionExpired: () => boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

// Session expires after 24 hours
const SESSION_EXPIRY_HOURS = 24;

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionData, setSessionData] = useState<SessionData>({});

  const isSessionExpired = (): boolean => {
    const storedData = localStorage.getItem('candidateSessionData');
    if (!storedData) return false;
    
    try {
      const data = JSON.parse(storedData);
      if (!data.createdAt) return false;
      
      const now = Date.now();
      const sessionAge = now - data.createdAt;
      const maxAge = SESSION_EXPIRY_HOURS * 60 * 60 * 1000; // 24h in milliseconds
      
      return sessionAge > maxAge;
    } catch {
      return true; // If we can't parse, consider it expired
    }
  };

  const generateUniqueSessionId = (): string => {
    // Create a more unique ID with timestamp and random elements
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    const uuid = uuidv4();
    return `${timestamp}-${random}-${uuid}`;
  };

  const startNewEvaluation = () => {
    // Force clear all session data and start fresh
    localStorage.removeItem('candidateSessionId');
    localStorage.removeItem('candidateSessionData');
    localStorage.removeItem('candidateSessionTimestamp');
    
    const newSessionId = generateUniqueSessionId();
    const newSessionData = { createdAt: Date.now() };
    
    setSessionId(newSessionId);
    setSessionData(newSessionData);
    
    localStorage.setItem('candidateSessionId', newSessionId);
    localStorage.setItem('candidateSessionData', JSON.stringify(newSessionData));
    
    console.log('🔄 Nouvelle évaluation démarrée - Session ID:', newSessionId);
  };

  const clearSession = () => {
    localStorage.removeItem('candidateSessionId');
    localStorage.removeItem('candidateSessionData');
    localStorage.removeItem('candidateSessionTimestamp');
    
    const newSessionId = generateUniqueSessionId();
    const newSessionData = { createdAt: Date.now() };
    
    setSessionId(newSessionId);
    setSessionData(newSessionData);
    
    localStorage.setItem('candidateSessionId', newSessionId);
    localStorage.setItem('candidateSessionData', JSON.stringify(newSessionData));
  };

  useEffect(() => {
    // Check for expired sessions first
    if (isSessionExpired()) {
      console.log('⚠️ Session expirée, nettoyage automatique');
      clearSession();
      return;
    }

    // Get or create session ID
    let storedSessionId = localStorage.getItem('candidateSessionId');
    if (!storedSessionId) {
      console.log('🆕 Aucune session trouvée, création d\'une nouvelle session');
      startNewEvaluation();
      return;
    }

    setSessionId(storedSessionId);

    // Load session data
    const storedData = localStorage.getItem('candidateSessionData');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        // Ensure createdAt exists for older sessions
        if (!parsedData.createdAt) {
          parsedData.createdAt = Date.now();
          localStorage.setItem('candidateSessionData', JSON.stringify(parsedData));
        }
        setSessionData(parsedData);
        console.log('📊 Session chargée:', storedSessionId);
      } catch (error) {
        console.error('❌ Erreur lors du chargement des données de session:', error);
        clearSession();
      }
    } else {
      // Session ID exists but no data, create fresh data
      const newData = { createdAt: Date.now() };
      setSessionData(newData);
      localStorage.setItem('candidateSessionData', JSON.stringify(newData));
    }
  }, []);

  const updateSessionData = (section: keyof SessionData, data: any) => {
    setSessionData(prev => {
      const updated = { ...prev, [section]: data };
      localStorage.setItem('candidateSessionData', JSON.stringify(updated));
      return updated;
    });
  };

  const hasCompletedStep = (step: string): boolean => {
    switch (step) {
      case 'personal-info': return !!sessionData.personalInfo;
      case 'qualifications': return !!sessionData.qualifications;
      case 'sectors': return !!sessionData.sectors;
      case 'pmo-skills': return !!sessionData.pmoSkills;
      case 'pmo-experience': return !!sessionData.pmoExperience;
      case 'mission-projection': return !!sessionData.missionProjection;
      default: return false;
    }
  };

  const value = {
    sessionId,
    sessionData,
    updateSessionData,
    clearSession,
    hasCompletedStep,
    startNewEvaluation,
    isSessionExpired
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