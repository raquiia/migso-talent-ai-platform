import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Input validation schema
const EvaluationRequestSchema = z.object({
  workMode: z.enum(['remote', 'hybrid', 'onsite'], {
    errorMap: () => ({ message: "Work mode must be 'remote', 'hybrid', or 'onsite'" })
  }),
  primaryCity: z.string().min(1).max(100).trim(),
  primaryCountry: z.string().length(2).trim(), // ISO country code
  secondaryCity: z.string().max(100).trim().optional(),
  secondaryCountry: z.string().length(2).trim().optional(),
  salary: z.number().positive().max(10000000, "Salary exceeds maximum limit"),
  sessionData: z.object({
    cvAnalysis: z.object({
      pmoCompatibilityScore: z.object({
        overallScore: z.number().min(0).max(100).optional()
      }).optional()
    }).optional()
  }).passthrough() // Allow additional fields but validate structure
})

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

    // Parse and validate input
    const rawData = await req.json();
    const validationResult = EvaluationRequestSchema.safeParse(rawData);
    
    if (!validationResult.success) {
      console.error('❌ Validation error:', validationResult.error.format());
      return new Response(JSON.stringify({
        error: 'Invalid input data',
        details: validationResult.error.format()
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const {
      workMode,
      primaryCity,
      primaryCountry,
      secondaryCity,
      secondaryCountry,
      salary,
      sessionData
    } = validationResult.data;

    console.log('Evaluating candidate:', {
      workMode,
      primaryCity,
      primaryCountry,
      salary,
      cvScore: sessionData.cvAnalysis?.pmoCompatibilityScore?.overallScore
    });

    // Check 1: Full remote work is not acceptable
    if (workMode === 'remote') {
      console.log('❌ REJECTED: Full remote work mode');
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
      console.log('❌ REJECTED: No compatible city selected');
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
      console.error('❌ REJECTED: City rule not found:', cityError);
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
      console.log(`❌ REJECTED: Salary out of range - ${salary} not in [${cityRule.min_salary_annual}, ${cityRule.max_salary_annual}]`);
      const currencySymbol = cityRule.currency === 'CHF' ? 'CHF' : '€';
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'salary_out_of_range',
        rejectionMessage: `Vos prétentions salariales (${salary.toLocaleString()} ${currencySymbol}) ne correspondent pas à notre grille pour ${primaryCity} (${cityRule.min_salary_annual.toLocaleString()}-${cityRule.max_salary_annual.toLocaleString()} ${currencySymbol}).`
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check 4: Education validation from CV (éliminatoire)
    const cvAnalysis = sessionData.cvAnalysis;
    const cvScore = cvAnalysis?.pmoCompatibilityScore;
    
    if (cvScore && !cvScore.isEducationEligible) {
      console.log('❌ REJECTED: Education insufficient');
      return new Response(JSON.stringify({
        isEligible: false,
        rejectionReason: 'education_insufficient',
        rejectionMessage: `Votre niveau d'éducation ne correspond pas aux critères requis (Bac+5 minimum). ${cvScore.recommendation || 'Nous recherchons des profils avec un niveau Master ou diplôme d\'ingénieur.'}`
      } as EvaluationResult), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check 5: Calculate comprehensive technical score
    let technicalScore = 0;
    let maxScore = 0;

    // 1. CV Score (30% weight) - Max 30 points
    if (cvScore?.overallScore) {
      technicalScore += Math.round(cvScore.overallScore * 0.3);
    }
    maxScore += 30;

    // 2. PMO Skills Assessment (30% weight) - Max 30 points
    if (sessionData.pmoSkills) {
      const skills = sessionData.pmoSkills.skills || sessionData.pmoSkills;
      const pmoSkillsScore = Math.round((
        (skills.planning || skills.skills_planning || 0) +
        (skills.risk || skills.skills_risk_management || 0) +
        (skills.stakeholders || skills.skills_stakeholder_management || 0) +
        (skills.budget || skills.skills_budget_management || 0) +
        (skills.governance || skills.skills_governance || 0)
      ) / 5 * 3);
      technicalScore += pmoSkillsScore;
    }
    maxScore += 30;

    // 3. Case Study Performance (40% weight) - Max 40 points
    if (sessionData.caseStudyResults?.scorePercentage) {
      technicalScore += Math.round(sessionData.caseStudyResults.scorePercentage * 0.4);
    }
    maxScore += 40;

    const scorePercentage = maxScore > 0 ? Math.round((technicalScore / maxScore) * 100) : 0;

    console.log(`📊 Technical Score Calculation:
      CV Score: ${cvScore?.overallScore || 0} (${Math.round((cvScore?.overallScore || 0) * 0.3)} points)
      PMO Skills: ${sessionData.pmoSkills ? 'Present' : 'Missing'}
      Case Study: ${sessionData.caseStudyResults?.scorePercentage || 0}%
      Final Score: ${scorePercentage}% (${technicalScore}/${maxScore})`);

    // Technical score threshold: 60%
    if (scorePercentage < 60) {
      console.log(`❌ REJECTED: Technical score insufficient - ${scorePercentage}% < 60%`);
      let weaknessMessage = 'Votre profil technique nécessite un renforcement';
      
      // Identify specific weaknesses
      if (cvScore?.overallScore && cvScore.overallScore < 60) {
        weaknessMessage += ' au niveau de votre CV et expérience';
      }
      if (sessionData.caseStudyResults?.scorePercentage < 60) {
        weaknessMessage += ' en compétences PMO pratiques';
      }
      if (sessionData.pmoSkills) {
        const skills = sessionData.pmoSkills.skills || sessionData.pmoSkills;
        const avgSkills = ((skills.planning || skills.skills_planning || 0) +
          (skills.risk || skills.skills_risk_management || 0) +
          (skills.stakeholders || skills.skills_stakeholder_management || 0) +
          (skills.budget || skills.skills_budget_management || 0) +
          (skills.governance || skills.skills_governance || 0)) / 5;
        if (avgSkills < 6) {
          weaknessMessage += ' en auto-évaluation des compétences';
        }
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

    // Save session data to database before final evaluation
    try {
      const { data: saveResult, error: saveError } = await supabase.functions.invoke('save-session-data', {
        body: { sessionData }
      });

      if (saveError) {
        console.error('❌ Error saving session data:', saveError);
        // Continue with evaluation even if saving fails
      } else {
        console.log('✅ Session data saved successfully:', saveResult);
      }
    } catch (saveError) {
      console.error('❌ Error calling save-session-data:', saveError);
      // Continue with evaluation even if saving fails
    }

    // Candidate is eligible!
    console.log(`✅ ACCEPTED: Candidate eligible with ${scorePercentage}% technical score`);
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