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

    console.log('CV text length:', text.length);
    console.log('CV text preview:', text.substring(0, 200));

    const prompt = `Analysez ce CV en français et extrayez les informations suivantes au format JSON exact.

INSTRUCTIONS CRUCIALES:
- Vous devez analyser TRÈS ATTENTIVEMENT le texte fourni, même s'il semble mal formaté
- Répondez UNIQUEMENT avec du JSON valide, sans texte avant ou après
- Si une information n'est pas trouvée, utilisez null ou un tableau vide []
- Pour yearsOfExperience, calculez depuis la première expérience ou utilisez l'info explicite
- Pour les secteurs, identifiez les domaines d'activité des entreprises mentionnées
- Pour les outils/méthodologies, recherchez tous les termes techniques mentionnés
- Soyez TRÈS tolérant aux fautes de frappe, espaces manqués, et mise en forme imparfaite
- Recherchez les informations même si elles sont dispersées dans le texte
- Acceptez les variations orthographiques (ex: "Chef de projet", "chef projet", "Chef projet")
- Cherchez les emails même s'ils sont collés à d'autres mots
- Cherchez les numéros de téléphone même avec des formats irréguliers
- Si vous voyez des mots qui ressemblent à des noms/prénoms, considérez-les comme tels

Format de réponse attendu:
{
  "firstName": "prénom du candidat ou null",
  "lastName": "nom du candidat ou null", 
  "email": "adresse email ou null",
  "phone": "numéro de téléphone ou null",
  "currentCompany": "entreprise actuelle ou dernière entreprise ou null",
  "lastPosition": "dernier poste occupé ou null",
  "yearsOfExperience": nombre d'années d'expérience (nombre uniquement) ou null,
  "currentLocation": "ville/localisation actuelle ou null",
  "linkedinProfile": "profil LinkedIn si mentionné ou null",
  "educationLevel": "niveau d'éducation le plus élevé ou null",
  "educationField": "domaine d'études ou null",
  "diplomaTitle": "titre du diplôme principal ou null",
  "diplomaSchool": "école/université du diplôme ou null",
  "diplomaYear": "année d'obtention du diplôme ou null",
  "methodologies": ["liste des méthodologies projet mentionnées comme Agile, Scrum, Waterfall, PRINCE2, etc."],
  "tools": ["liste des outils/logiciels mentionnés comme MS Project, Jira, Confluence, Excel, etc."],
  "sectors": ["liste des secteurs d'activité identifiés comme Finance, IT, Santé, etc."],
  "pmoSkills": {
    "certifications": ["certifications PMO/projet mentionnées comme PMP, PRINCE2, Agile, etc."],
    "projectSize": "taille des projets gérés (ex: petits, moyens, grands) ou null",
    "teamSize": "taille des équipes gérées (ex: 2-5, 5-10, 10+) ou null",
    "budget": "budgets gérés (ex: < 100k€, 100k-1M€, > 1M€) ou null",
    "complexity": "complexité des projets (ex: simple, moyenne, complexe) ou null"
  }
}

Texte du CV à analyser:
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
            content: 'Tu es un expert en analyse de CV français. Tu es très tolérant aux erreurs de formatage et extrais intelligemment les informations même si le texte est mal structuré. Tu réponds UNIQUEMENT en JSON valide.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const analyzedData = data.choices[0].message.content;

    console.log('Raw AI response:', analyzedData);
    console.log('AI response length:', analyzedData?.length || 0);

    // Parse the JSON response
    let parsedData;
    try {
      // Clean the response in case there's extra text
      let cleanedResponse = analyzedData.trim();
      
      // Try to extract JSON if it's wrapped in other text
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanedResponse = jsonMatch[0];
      }
      
      console.log('Cleaned response for parsing:', cleanedResponse.substring(0, 200));
      parsedData = JSON.parse(cleanedResponse);
      
      // Validate that we have a valid structure
      if (!parsedData || typeof parsedData !== 'object') {
        throw new Error('Parsed data is not a valid object');
      }
      
      console.log('Successfully parsed CV data:', Object.keys(parsedData));
      
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      console.error('Original response:', analyzedData);
      throw new Error(`Failed to parse CV analysis results: ${parseError.message}`);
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