import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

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
  resumeToken: string | null;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

// Session expires after 7 days (matching DB default)
const SESSION_EXPIRY_HOURS = 168; // 7 days
const AUTO_SAVE_INTERVAL = 30000; // 30 seconds

export const SessionProvider = ({ children }: { children: React.ReactNode }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionData, setSessionData] = useState<SessionData>({});
  const [resumeToken, setResumeToken] = useState<string | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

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

  // Auto-save to backend every 30 seconds
  const autoSaveToBackend = async () => {
    if (!sessionData.personalInfo?.email) {
      console.log('⏭️ Skipping auto-save: no email yet');
      return;
    }

    try {
      console.log('💾 Auto-saving session to backend...');
      const { data, error } = await supabase.functions.invoke('auto-save-session', {
        body: {
          sessionId,
          email: sessionData.personalInfo.email,
          formData: sessionData,
          currentStep: getCurrentStep(),
          completedSteps
        }
      });

      if (error) throw error;
      
      if (data?.resumeToken && !resumeToken) {
        setResumeToken(data.resumeToken);
        localStorage.setItem('candidateResumeToken', data.resumeToken);
      }
      
      console.log('✅ Auto-save successful');
    } catch (error) {
      console.error('❌ Auto-save failed:', error);
      // Don't show error to user, just log it
    }
  };

  // Get current step based on completed data
  const getCurrentStep = (): string => {
    if (!sessionData.personalInfo) return 'personal-info';
    if (!sessionData.qualifications) return 'qualifications';
    if (!sessionData.sectors) return 'sectors';
    if (!sessionData.pmoSkills) return 'pmo-skills';
    if (!sessionData.pmoExperience) return 'pmo-experience';
    if (!sessionData.missionProjection) return 'mission-projection';
    return 'mission-projection';
  };

  // Setup auto-save timer
  useEffect(() => {
    if (sessionData.personalInfo?.email) {
      // Clear existing timer
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
      }

      // Set up new timer
      autoSaveTimerRef.current = setInterval(() => {
        autoSaveToBackend();
      }, AUTO_SAVE_INTERVAL);

      // Cleanup on unmount
      return () => {
        if (autoSaveTimerRef.current) {
          clearInterval(autoSaveTimerRef.current);
        }
      };
    }
  }, [sessionId, sessionData, completedSteps]);

  const updateSessionData = (section: keyof SessionData, data: any) => {
    setSessionData(prev => {
      const updated = { ...prev, [section]: data };
      localStorage.setItem('candidateSessionData', JSON.stringify(updated));
      
      // Update completed steps
      if (!completedSteps.includes(section as string)) {
        setCompletedSteps(prev => [...prev, section as string]);
      }
      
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
    isSessionExpired,
    resumeToken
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