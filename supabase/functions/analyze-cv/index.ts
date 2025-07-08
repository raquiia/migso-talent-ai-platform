import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();
    
    if (!text) {
      throw new Error('No CV text provided');
    }

    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const prompt = `Analysez ce CV et extrayez les informations suivantes au format JSON exact. Répondez UNIQUEMENT avec du JSON valide, sans texte avant ou après :

{
  "firstName": "prénom du candidat",
  "lastName": "nom du candidat", 
  "email": "adresse email",
  "phone": "numéro de téléphone",
  "currentCompany": "entreprise actuelle ou dernière entreprise",
  "lastPosition": "dernier poste occupé",
  "yearsOfExperience": "nombre d'années d'expérience (nombre uniquement)",
  "currentLocation": "ville/localisation actuelle",
  "linkedinProfile": "profil LinkedIn si mentionné",
  "educationLevel": "niveau d'éducation le plus élevé",
  "educationField": "domaine d'études",
  "diplomaTitle": "titre du diplôme principal",
  "diplomaSchool": "école/université du diplôme",
  "diplomaYear": "année d'obtention du diplôme",
  "methodologies": ["méthodologies projet mentionnées (Agile, Scrum, etc.)"],
  "tools": ["outils/logiciels mentionnés"],
  "sectors": ["secteurs d'activité identifiés"],
  "pmoSkills": {
    "certifications": ["certifications PMO/projet (PMP, PRINCE2, etc.)"],
    "projectSize": "taille des projets gérés",
    "teamSize": "taille des équipes gérées",
    "budget": "budgets gérés",
    "complexity": "complexité des projets"
  }
}

Texte du CV:
${text}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { 
            role: 'system', 
            content: 'Tu es un expert en analyse de CV. Tu extrais uniquement les informations demandées et réponds UNIQUEMENT en JSON valide, sans commentaire.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const analyzedData = data.choices[0].message.content;

    console.log('Raw AI response:', analyzedData);

    // Parse the JSON response
    let parsedData;
    try {
      parsedData = JSON.parse(analyzedData);
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      throw new Error('Failed to parse CV analysis results');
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