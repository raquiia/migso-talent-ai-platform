import { useState, useMemo, useCallback } from "react";
import { CandidateData } from "./useAdminData";

interface FilterState {
  dateRange: string;
  status: string[];
  completeness: string[];
  gdpr: string[];
  workMode: string[];
  salaryRange: string[];
  location: string[];
  experience: string[];
  sector: string[];
}

const initialFilters: FilterState = {
  dateRange: 'all',
  status: [],
  completeness: [],
  gdpr: [],
  workMode: [],
  salaryRange: [],
  location: [],
  experience: [],
  sector: []
};

export const useFilters = (candidates: CandidateData[]) => {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.dateRange !== 'all') count++;
    Object.keys(filters).forEach(key => {
      if (key !== 'dateRange') {
        const value = filters[key as keyof FilterState];
        if (Array.isArray(value) && value.length > 0) count += value.length;
      }
    });
    return count;
  }, [filters]);

  const updateFilter = useCallback((key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const getFilteredCandidates = useCallback((searchQuery: string = '') => {
    let filtered = [...candidates];

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(candidate => {
        const searchableText = [
          candidate.full_name,
          candidate.email,
          candidate.current_location
        ].filter(Boolean).join(' ').toLowerCase();
        
        return searchableText.includes(query);
      });
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate: Date;
      
      switch (filters.dateRange) {
        case 'today':
          cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'yesterday':
          cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
          break;
        case '7days':
          cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          cutoffDate = new Date(0);
      }
      
      filtered = filtered.filter(candidate => {
        if (!candidate.created_at) return false;
        return new Date(candidate.created_at) >= cutoffDate;
      });
    }

    // Status filter
    if (filters.status.length > 0) {
      filtered = filtered.filter(candidate => {
        const status = candidate.application_status || 'pending';
        return filters.status.includes(status);
      });
    }

    // GDPR filter
    if (filters.gdpr.length > 0) {
      filtered = filtered.filter(candidate => {
        const gdprStatus = candidate.gdpr_accepted ? 'accepted' : 'not_accepted';
        return filters.gdpr.includes(gdprStatus);
      });
    }

    // Work mode filter
    if (filters.workMode.length > 0) {
      filtered = filtered.filter(candidate => {
        const workMode = candidate.mission_preferences?.work_mode;
        return workMode && filters.workMode.includes(workMode);
      });
    }

    return filtered;
  }, [candidates, filters]);

  return {
    filters,
    activeFiltersCount,
    updateFilter,
    clearFilters,
    getFilteredCandidates
  };
};