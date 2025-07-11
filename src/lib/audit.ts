import { supabase } from "@/integrations/supabase/client";

export interface AuditLogData {
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
}

// Get user's IP address
async function getUserIP(): Promise<string | null> {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.warn('Could not get user IP:', error);
    return null;
  }
}

// Insert audit log
export async function insertAuditLog(data: AuditLogData): Promise<boolean> {
  try {
    const ipAddress = data.ipAddress || await getUserIP();
    
    const { error } = await supabase.rpc('insert_audit_log', {
      p_action: data.action,
      p_target_type: data.targetType,
      p_target_id: data.targetId,
      p_details: data.details,
      p_ip_address: ipAddress
    });

    if (error) {
      console.error('Audit log error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to insert audit log:', error);
    return false;
  }
}

// Specific audit functions for common actions
export const auditActions = {
  // Admin access
  adminLogin: () => insertAuditLog({
    action: 'ADMIN_LOGIN',
    targetType: 'admin_dashboard',
    details: 'Administrator accessed dashboard'
  }),

  // Candidate management
  candidateViewed: (candidateId: string, candidateName?: string) => insertAuditLog({
    action: 'CANDIDATE_VIEWED',
    targetType: 'profiles',
    targetId: candidateId,
    details: candidateName ? `Viewed candidate: ${candidateName}` : 'Viewed candidate profile'
  }),

  candidateEvaluated: (candidateId: string, result: string) => insertAuditLog({
    action: 'CANDIDATE_EVALUATED',
    targetType: 'profiles',
    targetId: candidateId,
    details: `Evaluation result: ${result}`
  }),

  candidateDeleted: (candidateId: string, candidateName?: string) => insertAuditLog({
    action: 'CANDIDATE_DELETED',
    targetType: 'profiles',
    targetId: candidateId,
    details: candidateName ? `Deleted candidate: ${candidateName}` : 'Deleted candidate'
  }),

  candidateRestored: (candidateId: string, candidateName?: string) => insertAuditLog({
    action: 'CANDIDATE_RESTORED',
    targetType: 'profiles',
    targetId: candidateId,
    details: candidateName ? `Restored candidate: ${candidateName}` : 'Restored candidate'
  }),

  // CV management
  cvDownloaded: (candidateId: string, fileName?: string) => insertAuditLog({
    action: 'CV_DOWNLOADED',
    targetType: 'profiles',
    targetId: candidateId,
    details: fileName ? `Downloaded CV: ${fileName}` : 'Downloaded candidate CV'
  }),

  cvAnalyzed: (candidateId: string) => insertAuditLog({
    action: 'CV_ANALYZED',
    targetType: 'profiles',
    targetId: candidateId,
    details: 'CV analyzed with AI'
  }),

  // Data exports
  dataExported: (exportType: string, recordCount?: number) => insertAuditLog({
    action: 'DATA_EXPORTED',
    targetType: 'export',
    details: `Exported ${exportType}${recordCount ? ` (${recordCount} records)` : ''}`
  }),

  // Permissions
  permissionsChanged: (userId: string, newPermissions: string) => insertAuditLog({
    action: 'PERMISSIONS_CHANGED',
    targetType: 'user_permissions',
    targetId: userId,
    details: `Changed permissions: ${newPermissions}`
  })
};