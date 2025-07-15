import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CVAnalysis {
  name?: string;
  experience?: {
    yearsOfExperience?: number;
    currentCompany?: string;
    lastPosition?: string;
  };
  education?: {
    level?: string;
    field?: string;
  };
  skills?: {
    methodologies?: string[];
    tools?: string[];
  };
  sectors?: string[];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { candidateId } = await req.json()

    if (!candidateId) {
      return new Response(
        JSON.stringify({ error: 'candidateId is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Get current profile and PMO assessment data
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', candidateId)
      .single()

    if (profileError) {
      throw new Error(`Failed to fetch profile: ${profileError.message}`)
    }

    const { data: pmoAssessment, error: pmoError } = await supabaseClient
      .from('pmo_assessments')
      .select('cv_analysis')
      .eq('user_id', candidateId)
      .single()

    if (pmoError || !pmoAssessment?.cv_analysis) {
      return new Response(
        JSON.stringify({ error: 'No CV analysis found for this candidate' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      )
    }

    const cvAnalysis = pmoAssessment.cv_analysis as CVAnalysis

    // Prepare profile updates from CV analysis
    const profileUpdates: any = {}

    // Sync name if missing
    if (!profile.full_name && cvAnalysis.name) {
      profileUpdates.full_name = cvAnalysis.name
      
      // Try to split into first and last name
      const nameParts = cvAnalysis.name.split(' ')
      if (nameParts.length >= 2) {
        if (!profile.first_name) profileUpdates.first_name = nameParts[0]
        if (!profile.last_name) profileUpdates.last_name = nameParts.slice(1).join(' ')
      }
    }

    // Sync experience data
    if (cvAnalysis.experience) {
      if (!profile.years_of_experience && cvAnalysis.experience.yearsOfExperience) {
        profileUpdates.years_of_experience = cvAnalysis.experience.yearsOfExperience
      }
      if (!profile.current_company && cvAnalysis.experience.currentCompany) {
        profileUpdates.current_company = cvAnalysis.experience.currentCompany
      }
      if (!profile.last_position && cvAnalysis.experience.lastPosition) {
        profileUpdates.last_position = cvAnalysis.experience.lastPosition
      }
    }

    // Sync education data
    if (cvAnalysis.education) {
      if (!profile.education_level && cvAnalysis.education.level) {
        profileUpdates.education_level = cvAnalysis.education.level
      }
      if (!profile.education_field && cvAnalysis.education.field) {
        profileUpdates.education_field = cvAnalysis.education.field
      }
    }

    // Sync skills data
    if (cvAnalysis.skills) {
      if ((!profile.methodologies || profile.methodologies.length === 0) && cvAnalysis.skills.methodologies) {
        profileUpdates.methodologies = cvAnalysis.skills.methodologies
      }
      if ((!profile.tools || profile.tools.length === 0) && cvAnalysis.skills.tools) {
        profileUpdates.tools = cvAnalysis.skills.tools
      }
    }

    // Sync sectors
    if ((!profile.sectors_of_interest || profile.sectors_of_interest.length === 0) && cvAnalysis.sectors) {
      profileUpdates.sectors_of_interest = cvAnalysis.sectors
    }

    // Update profile if there are changes
    if (Object.keys(profileUpdates).length > 0) {
      profileUpdates.updated_at = new Date().toISOString()
      
      const { error: updateError } = await supabaseClient
        .from('profiles')
        .update(profileUpdates)
        .eq('id', candidateId)

      if (updateError) {
        throw new Error(`Failed to update profile: ${updateError.message}`)
      }

      console.log(`Synced CV data for candidate ${candidateId}:`, profileUpdates)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        synced: Object.keys(profileUpdates).length > 0,
        updates: profileUpdates
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error syncing CV data:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})