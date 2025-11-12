import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Function to update profile and PMO assessment with CV analysis
async function updateProfileWithAnalysis(userId: string, analysisData: any) {
  console.log('Updating profile with analysis data for user:', userId);
  
  try {
    // Update profile table with extracted data
    const profileUpdates: any = {};
    
    if (analysisData.firstName) profileUpdates.first_name = analysisData.firstName;
    if (analysisData.lastName) profileUpdates.last_name = analysisData.lastName;
    if (analysisData.email) profileUpdates.email = analysisData.email;
    if (analysisData.phone) profileUpdates.phone = analysisData.phone;
    if (analysisData.currentCompany) profileUpdates.current_company = analysisData.currentCompany;
    if (analysisData.lastPosition) profileUpdates.last_position = analysisData.lastPosition;
    if (analysisData.yearsOfExperience) profileUpdates.years_of_experience = analysisData.yearsOfExperience;
    if (analysisData.currentLocation) profileUpdates.current_location = analysisData.currentLocation;
    if (analysisData.linkedinProfile) profileUpdates.linkedin_profile = analysisData.linkedinProfile;
    if (analysisData.educationLevel) profileUpdates.education_level = analysisData.educationLevel;
    if (analysisData.educationField) profileUpdates.education_field = analysisData.educationField;
    if (analysisData.diplomaTitle) profileUpdates.diploma_title = analysisData.diplomaTitle;
    if (analysisData.diplomaSchool) profileUpdates.diploma_school = analysisData.diplomaSchool;
    if (analysisData.diplomaYear) profileUpdates.diploma_year = analysisData.diplomaYear;
    if (analysisData.methodologies) profileUpdates.methodologies = analysisData.methodologies;
    if (analysisData.tools) profileUpdates.tools = analysisData.tools;
    if (analysisData.sectors) profileUpdates.sectors_of_interest = analysisData.sectors;

    if (Object.keys(profileUpdates).length > 0) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', userId);
      
      if (profileError) {
        console.error('Error updating profile:', profileError);
      } else {
        console.log('Profile updated successfully');
      }
    }

    // Update or create PMO assessment with analysis data
    const pmoUpdates: any = {
      cv_analysis: analysisData,
      cv_pmo_score: analysisData.pmoCompatibilityScore?.overallScore || null,
      ai_analysis_summary: analysisData.pmoCompatibilityScore?.recommendation || null,
    };

    // Map skills assessment
    if (analysisData.pmoSkills?.skillsAssessment) {
      const skills = analysisData.pmoSkills.skillsAssessment;
      if (skills.planning) pmoUpdates.skills_planning = skills.planning;
      if (skills.budget) pmoUpdates.skills_budget_management = skills.budget;
      if (skills.stakeholders) pmoUpdates.skills_stakeholder_management = skills.stakeholders;
      if (skills.risk) pmoUpdates.skills_risk_management = skills.risk;
      if (skills.governance) pmoUpdates.skills_governance = skills.governance;
    }

    // Check if PMO assessment exists
    const { data: existingAssessment } = await supabase
      .from('pmo_assessments')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existingAssessment) {
      const { error: pmoError } = await supabase
        .from('pmo_assessments')
        .update(pmoUpdates)
        .eq('user_id', userId);
      
      if (pmoError) {
        console.error('Error updating PMO assessment:', pmoError);
      } else {
        console.log('PMO assessment updated successfully');
      }
    } else {
      const { error: pmoError } = await supabase
        .from('pmo_assessments')
        .insert({ ...pmoUpdates, user_id: userId });
      
      if (pmoError) {
        console.error('Error creating PMO assessment:', pmoError);
      } else {
        console.log('PMO assessment created successfully');
      }
    }

  } catch (error) {
    console.error('Error in updateProfileWithAnalysis:', error);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, userId, cvPath } = await req.json();
    
    if (!text && !cvPath) {
      throw new Error('No CV text or path provided');
    }

    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) {
      throw new Error('Lovable API key not configured');
    }

    console.log('CV text length:', text.length);
    console.log('CV text preview:', text.substring(0, 200));

    const systemPrompt = `Tu es un expert en analyse de CV français pour des postes de consultant PMO industriel. 

CRITÈRES D'ÉVALUATION PMO INDUSTRIEL:
- Niveau Bac+5/Master OBLIGATOIRE (éliminatoire si < Bac+5)
- Privilégiez les diplômes d'ingénieurs (+bonus points)
- Expérience en PMO/gestion de projet (minimum 3 ans souhaité)
- Compétences méthodologiques (Agile, PRINCE2, PMP, etc.)
- Secteurs industriels (automobile, énergie, manufacturing, etc.)
- Outils de gestion de projet (MS Project, Jira, Confluence, etc.)

Tu es très tolérant aux erreurs de formatage et extrais intelligemment les informations même si le texte est mal structuré.`;

    const userPrompt = `Analyse ce CV français et extrais toutes les informations pertinentes pour évaluer la compatibilité avec un poste de consultant PMO industriel.

INSTRUCTIONS CRITIQUES:
- Sois TRÈS tolérant aux erreurs de formatage, fautes, espaces manqués
- Recherche les informations même si dispersées ou mal formatées
- Pour les emails/téléphones, cherche même s'ils sont collés à d'autres mots
- Identifie intelligemment les noms/prénoms avec casses irrégulières
- Pour l'expérience, calcule depuis la première mention
- Pour les secteurs, identifie les domaines des entreprises
- Pour les outils, cherche TOUS les termes techniques
- Évalue précisément la compatibilité PMO industriel

Texte du CV:
${text}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        tools: [{
          type: "function",
          function: {
            name: "extract_cv_data",
            description: "Extrait et structure les données d'un CV français avec scoring PMO",
            parameters: {
              type: "object",
              properties: {
                firstName: { type: "string", description: "Prénom du candidat" },
                lastName: { type: "string", description: "Nom du candidat" },
                email: { type: "string", description: "Adresse email" },
                phone: { type: "string", description: "Numéro de téléphone" },
                currentCompany: { type: "string", description: "Entreprise actuelle ou dernière" },
                lastPosition: { type: "string", description: "Dernier poste occupé" },
                yearsOfExperience: { type: "number", description: "Années d'expérience totales" },
                currentLocation: { type: "string", description: "Localisation actuelle" },
                linkedinProfile: { type: "string", description: "Profil LinkedIn si mentionné" },
                educationLevel: { type: "string", description: "Niveau d'éducation le plus élevé" },
                educationField: { type: "string", description: "Domaine d'études" },
                diplomaTitle: { type: "string", description: "Titre du diplôme principal" },
                diplomaSchool: { type: "string", description: "École/université" },
                diplomaYear: { type: "string", description: "Année d'obtention" },
                isEngineerDegree: { type: "boolean", description: "Diplôme d'ingénieur détecté" },
                methodologies: { 
                  type: "array", 
                  items: { type: "string" },
                  description: "Méthodologies projet (Agile, Scrum, etc.)" 
                },
                tools: { 
                  type: "array", 
                  items: { type: "string" },
                  description: "Outils/logiciels mentionnés" 
                },
                sectors: { 
                  type: "array", 
                  items: { type: "string" },
                  description: "Secteurs d'activité" 
                },
                professionalExperience: {
                  type: "object",
                  properties: {
                    recentMissions: { type: "string", description: "Missions des 3 dernières années" },
                    careerProgression: { type: "string", description: "Évolution de carrière" },
                    companies: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          position: { type: "string" },
                          period: { type: "string" },
                          missions: { type: "string" }
                        }
                      }
                    }
                  }
                },
                qualifications: {
                  type: "object",
                  properties: {
                    diplomaTitle: { type: "string" },
                    diplomaSchool: { type: "string" },
                    diplomaYear: { type: "string" },
                    educationField: { type: "string" },
                    certifications: { type: "array", items: { type: "string" } },
                    languages: {
                      type: "object",
                      properties: {
                        english: { type: "string" },
                        other: { type: "array", items: { type: "string" } }
                      }
                    }
                  }
                },
                pmoSkills: {
                  type: "object",
                  properties: {
                    certifications: { type: "array", items: { type: "string" } },
                    projectSize: { type: "string" },
                    teamSize: { type: "string" },
                    budget: { type: "string" },
                    complexity: { type: "string" },
                    skillsAssessment: {
                      type: "object",
                      properties: {
                        planning: { type: "number", minimum: 0, maximum: 10 },
                        budget: { type: "number", minimum: 0, maximum: 10 },
                        stakeholders: { type: "number", minimum: 0, maximum: 10 },
                        risk: { type: "number", minimum: 0, maximum: 10 },
                        governance: { type: "number", minimum: 0, maximum: 10 }
                      }
                    }
                  }
                },
                pmoCompatibilityScore: {
                  type: "object",
                  properties: {
                    overallScore: { type: "number", minimum: 0, maximum: 100 },
                    educationScore: { type: "number", minimum: 0, maximum: 100 },
                    experienceScore: { type: "number", minimum: 0, maximum: 100 },
                    industrialScore: { type: "number", minimum: 0, maximum: 100 },
                    technicalScore: { type: "number", minimum: 0, maximum: 100 },
                    isEducationEligible: { type: "boolean" },
                    strengthsDetected: { type: "array", items: { type: "string" } },
                    weaknessesDetected: { type: "array", items: { type: "string" } },
                    recommendation: { type: "string" }
                  },
                  required: ["overallScore", "recommendation"]
                }
              },
              required: ["firstName", "lastName", "pmoCompatibilityScore"]
            }
          }
        }],
        tool_choice: { type: "function", function: { name: "extract_cv_data" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        throw new Error('Limite de taux dépassée, veuillez réessayer plus tard');
      }
      if (response.status === 402) {
        throw new Error('Crédits insuffisants, veuillez ajouter des crédits à votre espace de travail Lovable');
      }
      
      throw new Error(`Erreur API Lovable AI: ${errorText}`);
    }

    const data = await response.json();
    console.log('Raw AI response:', JSON.stringify(data).substring(0, 500));

    // Extract structured data from tool call
    let parsedData;
    try {
      const toolCall = data.choices[0]?.message?.tool_calls?.[0];
      
      if (!toolCall || !toolCall.function || !toolCall.function.arguments) {
        throw new Error('No tool call found in response');
      }
      
      parsedData = JSON.parse(toolCall.function.arguments);
      
      // Validate that we have a valid structure
      if (!parsedData || typeof parsedData !== 'object') {
        throw new Error('Parsed data is not a valid object');
      }
      
      console.log('Successfully parsed CV data:', Object.keys(parsedData));
      
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('Response data:', JSON.stringify(data));
      throw new Error(`Échec de l'analyse des résultats CV: ${parseError.message}`);
    }

    // Si nous avons un userId, mettre à jour le profil et l'évaluation PMO
    if (userId) {
      await updateProfileWithAnalysis(userId, parsedData);
    }

    return new Response(
      JSON.stringify({ 
        data: parsedData,
        success: true 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error analyzing CV:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});