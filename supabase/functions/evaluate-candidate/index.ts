import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EvaluationRequest {
  workMode: string;
  primaryCity: string;
  primaryCountry: string;
  secondaryCity?: string;
  secondaryCountry?: string;
  salary: number;
  sessionData: any;
}

interface EvaluationResult {
  isEligible: boolean;
  rejectionReason?: string;
  rejectionMessage?: string;
  technicalScore?: number;
  recommendation?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const {
      workMode,
      primaryCity,
      primaryCountry,
      secondaryCity,
      secondaryCountry,
      salary,
      sessionData
    }: EvaluationRequest = await req.json();

    console.log('Evaluating candidate:', {
      workMode,
      primaryCity,
      primaryCountry,
      salary
    });

    // Check 1: Full remote work is not acceptable
    if (workMode === 'remote') {
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'work_mode_remote',
        rejectionMessage: 'Nos missions nécessitent une présence sur site (hybride ou présentiel).'
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check 2: No compatible city selected
    if (primaryCity === 'none') {
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'no_compatible_city',
        rejectionMessage: 'Nous n\'avons malheureusement pas de projets dans votre zone géographique actuellement.'
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check 3: Salary validation against primary city
    const { data: cityRule, error: cityError } = await supabase
      .from('business_rules')
      .select('*')
      .eq('country_code', primaryCountry)
      .eq('city_name', primaryCity)
      .eq('is_active', true)
      .single();

    if (cityError || !cityRule) {
      console.error('City rule not found:', cityError);
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'city_not_found',
        rejectionMessage: 'Ville non trouvée dans nos critères.'
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      });
    }

    if (salary < cityRule.min_salary_annual || salary > cityRule.max_salary_annual) {
      const currencySymbol = cityRule.currency === 'CHF' ? 'CHF' : '€';
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'salary_out_of_range',
        rejectionMessage: `Vos prétentions salariales (${salary.toLocaleString()} ${currencySymbol}) ne correspondent pas à notre grille pour ${primaryCity} (${cityRule.min_salary_annual.toLocaleString()}-${cityRule.max_salary_annual.toLocaleString()} ${currencySymbol}).`
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check 4: Calculate technical score if business criteria pass
    let technicalScore = 0;
    let maxScore = 0;

    // Experience scoring
    const experienceYears = sessionData.personalInfo?.years_of_experience || 0;
    if (experienceYears >= 10) {
      technicalScore += 25;
    } else if (experienceYears >= 5) {
      technicalScore += 20;
    } else if (experienceYears >= 2) {
      technicalScore += 15;
    } else {
      technicalScore += 5;
    }
    maxScore += 25;

    // PMO Skills scoring
    if (sessionData.pmoSkills) {
      const skills = sessionData.pmoSkills;
      technicalScore += Math.round((
        (skills.skills_planning || 0) +
        (skills.skills_risk_management || 0) +
        (skills.skills_stakeholder_management || 0) +
        (skills.skills_budget_management || 0) +
        (skills.skills_governance || 0)
      ) / 5 * 3); // Max 30 points from skills
      maxScore += 30;
    }

    // Case study performance
    if (sessionData.caseStudyResults?.scorePercentage) {
      technicalScore += Math.round(sessionData.caseStudyResults.scorePercentage * 0.45); // Max 45 points
      maxScore += 45;
    }

    const scorePercentage = maxScore > 0 ? Math.round((technicalScore / maxScore) * 100) : 0;

    // Technical score threshold: 60%
    if (scorePercentage < 60) {
      let weaknessMessage = 'Votre profil technique nécessite un renforcement';
      
      if (experienceYears < 3) {
        weaknessMessage += ' en expérience professionnelle';
      }
      if (sessionData.caseStudyResults?.scorePercentage < 60) {
        weaknessMessage += ' en compétences PMO pratiques';
      }
      
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'technical_score_insufficient',
        rejectionMessage: `${weaknessMessage}. Score obtenu: ${scorePercentage}% (minimum requis: 60%).`,
        technicalScore: scorePercentage
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Candidate is eligible!
    return new Response(JSON.stringify({
      isEligible: true,
      technicalScore: scorePercentage,
      recommendation: `Excellent profil ! Score technique: ${scorePercentage}%. Nous serions ravis de vous accompagner sur nos missions à ${primaryCity}.`
    } as EvaluationResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in evaluate-candidate function:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});