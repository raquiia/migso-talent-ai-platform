import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schemas
const PersonalInfoSchema = z.object({
  email: z.string().email().max(255),
  first_name: z.string().min(1).max(100).trim().optional(),
  last_name: z.string().min(1).max(100).trim().optional(),
  full_name: z.string().max(200).trim().optional(),
  phone: z.string().max(50).trim().optional(),
  current_company: z.string().max(200).trim().optional(),
  last_position: z.string().max(200).trim().optional(),
  linkedin_profile: z.string().url().max(500).optional().or(z.literal('')),
  current_location: z.string().max(200).trim().optional(),
  country: z.string().max(50).trim().optional(),
  city: z.string().max(100).trim().optional(),
  postal_code: z.string().max(20).trim().optional(),
  street: z.string().max(300).trim().optional(),
  address_complement: z.string().max(300).trim().optional(),
}).passthrough();

const SessionDataSchema = z.object({
  personalInfo: PersonalInfoSchema.optional(),
  qualifications: z.object({
    education_level: z.string().max(100).optional(),
    education_field: z.string().max(200).optional(),
    diploma_title: z.string().max(200).optional(),
    diploma_school: z.string().max(200).optional(),
    diploma_year: z.string().max(10).optional(),
  }).passthrough().optional(),
  sectors: z.object({
    selectedSectors: z.array(z.string().max(100)).max(20).optional(),
  }).passthrough().optional(),
  pmoSkills: z.object({
    skills: z.record(z.number().min(0).max(10)).optional(),
    essay: z.string().max(5000).optional(),
  }).passthrough().optional(),
  pmoExperience: z.object({
    projectMethodology: z.string().max(100).optional(),
    largestProjectBudget: z.union([z.string(), z.number()]).optional(),
    teamSizeManaged: z.union([z.string(), z.number()]).optional(),
    internationalExperience: z.union([z.string(), z.boolean()]).optional(),
    remoteTeamExperience: z.union([z.string(), z.boolean()]).optional(),
    stakeholderCommunicationFrequency: z.string().max(100).optional(),
    certificationPmp: z.boolean().optional(),
    certificationPrince2: z.boolean().optional(),
    certificationOther: z.string().max(200).optional(),
  }).passthrough().optional(),
  missionProjection: z.object({
    availability: z.string().optional(),
    salary: z.number().positive().max(10000000).optional(),
    locations: z.array(z.string().max(100)).max(20).optional(),
    work_mode: z.string().max(50).optional(),
  }).passthrough().optional(),
  caseStudyResults: z.any().optional(),
  cvAnalysis: z.any().optional(),
  gdprConsent: z.boolean().optional(),
}).passthrough();

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const rawData = await req.json();
    
    // Validate input
    const validationResult = z.object({
      sessionData: SessionDataSchema
    }).safeParse(rawData);
    
    if (!validationResult.success) {
      console.error('❌ Validation error:', validationResult.error.format());
      return new Response(JSON.stringify({
        error: 'Invalid session data',
        details: validationResult.error.format()
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { sessionData } = validationResult.data;

    console.log('💾 Saving session data:', {
      hasPersonalInfo: !!sessionData.personalInfo,
      hasQualifications: !!sessionData.qualifications,
      hasSectors: !!sessionData.sectors,
      hasPmoSkills: !!sessionData.pmoSkills,
      hasPmoExperience: !!sessionData.pmoExperience,
      hasMissionProjection: !!sessionData.missionProjection,
      hasCaseStudyResults: !!sessionData.caseStudyResults
    });

    // Generate a unique ID for the candidate
    const candidateId = crypto.randomUUID();

    // 1. Save profile data
    const profileData = {
      id: candidateId,
      ...sessionData.personalInfo,
      ...sessionData.qualifications,
      sectors_of_interest: sessionData.sectors?.selectedSectors || [],
      gdpr_accepted: sessionData.gdprConsent || false,
      gdpr_accepted_date: sessionData.gdprConsent ? new Date().toISOString() : null,
      cv_analysis: sessionData.cvAnalysis || null,
      application_status: 'in_progress',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .insert(profileData);

    if (profileError) {
      console.error('❌ Error saving profile:', profileError);
      throw new Error(`Failed to save profile: ${profileError.message}`);
    }

    // 2. Save PMO assessments data
    if (sessionData.pmoSkills || sessionData.pmoExperience || sessionData.caseStudyResults) {
      const pmoData = {
        id: crypto.randomUUID(),
        user_id: candidateId,
        // PMO Skills data
        skills_planning: sessionData.pmoSkills?.skills?.planning || 0,
        skills_budget_management: sessionData.pmoSkills?.skills?.budget || 0,
        skills_stakeholder_management: sessionData.pmoSkills?.skills?.stakeholders || 0,
        skills_risk_management: sessionData.pmoSkills?.skills?.risk || 0,
        skills_governance: sessionData.pmoSkills?.skills?.governance || 0,
        pmo_skills_essay: sessionData.pmoSkills?.essay || null,
        
        // PMO Experience data
        project_methodology: sessionData.pmoExperience?.projectMethodology || null,
        largest_project_budget: sessionData.pmoExperience?.largestProjectBudget ? 
          parseFloat(sessionData.pmoExperience.largestProjectBudget) : null,
        team_size_managed: sessionData.pmoExperience?.teamSizeManaged ? 
          parseInt(sessionData.pmoExperience.teamSizeManaged) : null,
        international_experience: sessionData.pmoExperience?.internationalExperience === 'true',
        remote_team_experience: sessionData.pmoExperience?.remoteTeamExperience === 'true',
        stakeholder_communication_frequency: sessionData.pmoExperience?.stakeholderCommunicationFrequency || null,
        certification_pmp: sessionData.pmoExperience?.certificationPmp || false,
        certification_prince2: sessionData.pmoExperience?.certificationPrince2 || false,
        certification_other: sessionData.pmoExperience?.certificationOther || null,
        
        // Case study results
        case_studies_answers: sessionData.caseStudyResults || null,
        automated_score: sessionData.caseStudyResults?.scorePercentage || null,
        
        // CV Analysis data
        cv_analysis: sessionData.cvAnalysis?.pmoSkills || null,
        cv_pmo_score: sessionData.cvAnalysis?.pmoCompatibilityScore?.score || null,
        ai_analysis_summary: sessionData.cvAnalysis?.summary || null,
        
        created_at: new Date().toISOString()
      };

      const { error: pmoError } = await supabase
        .from('pmo_assessments')
        .insert(pmoData);

      if (pmoError) {
        console.error('❌ Error saving PMO assessment:', pmoError);
        throw new Error(`Failed to save PMO assessment: ${pmoError.message}`);
      }
    }

    // 3. Save mission preferences
    if (sessionData.missionProjection) {
      const missionData = {
        id: crypto.randomUUID(),
        user_id: candidateId,
        work_mode: sessionData.missionProjection.workMode || 'hybrid',
        locations: [
          sessionData.missionProjection.primaryCity,
          sessionData.missionProjection.secondaryCity
        ].filter(Boolean),
        salary: sessionData.missionProjection.salary || 0,
        availability: sessionData.missionProjection.availability || new Date().toISOString().split('T')[0],
        mission_type: sessionData.missionProjection.missionType || null,
        mission_duration: sessionData.missionProjection.missionDuration || null,
        mobility_radius: sessionData.missionProjection.mobilityRadius || 50,
        preferred_team_size: sessionData.missionProjection.preferredTeamSize || null,
        team_preference: sessionData.missionProjection.teamPreference || null,
        transport_preferences: sessionData.missionProjection.transportPreferences || [],
        career_evolution: sessionData.missionProjection.careerEvolution || [],
        additional_info: sessionData.missionProjection.additionalInfo || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error: missionError } = await supabase
        .from('mission_preferences')
        .insert(missionData);

      if (missionError) {
        console.error('❌ Error saving mission preferences:', missionError);
        throw new Error(`Failed to save mission preferences: ${missionError.message}`);
      }
    }

    console.log('✅ Successfully saved all session data for candidate:', candidateId);

    return new Response(JSON.stringify({ 
      success: true, 
      candidateId,
      message: 'Session data saved successfully'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Error in save-session-data function:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});