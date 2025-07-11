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

    const prompt = `Analysez ce CV français et extrayez les informations au format JSON avec scoring PMO. Soyez très intelligent et tolérant dans votre analyse.

INSTRUCTIONS CRITIQUES:
- Répondez UNIQUEMENT avec du JSON valide, sans texte supplémentaire
- Si une information n'existe pas, utilisez null ou un tableau vide []
- Gardez la structure JSON SIMPLE et PLATE - évitez les objets imbriqués trop profonds
- Soyez TRÈS tolérant aux erreurs de formatage, fautes de frappe, espaces manqués
- Recherchez les informations même si elles sont dispersées ou mal formatées
- Acceptez toutes les variations orthographiques possibles
- Pour les emails/téléphones, cherchez même s'ils sont collés à d'autres mots
- Identifiez intelligemment les noms/prénoms même avec des casses irrégulières
- Pour l'expérience, calculez depuis la première mention ou cherchez "X ans d'expérience"
- Pour les secteurs, identifiez les domaines des entreprises mentionnées
- Pour les outils, cherchez TOUS les termes techniques (Excel, Word, SAP, Agile, etc.)
- Soyez créatif pour extraire le maximum d'informations utiles
- Pour les entreprises, utilisez des propriétés SIMPLES sans imbrication complexe

SCORING PMO INDUSTRIEL:
- Évaluez la compatibilité pour un poste de consultant PMO industriel
- Niveau Bac+5/Master OBLIGATOIRE (éliminatoire si < Bac+5)
- Privilégiez les diplômes d'ingénieurs (+bonus points)
- Analysez l'expérience PMO/projet management
- Évaluez les compétences techniques et méthodologiques
- Considérez les secteurs industriels (automobile, énergie, manufacturing, etc.)

EXEMPLES DE CV TYPIQUES:
- "Jean DUPONT" ou "jean dupont" ou "JEAN Dupont" → firstName: "Jean", lastName: "DUPONT"
- "Chef de projet PMO" ou "chef projet" → lastPosition: "Chef de projet PMO"
- "5 ans exp" ou "5années" → yearsOfExperience: 5
- "Microsoft Project, Excel" → tools: ["Microsoft Project", "Excel"]
- "Ingénieur ENSAM" ou "Master 2" → educationLevel: "Bac+5 - Master 2/Ingénieur"
- "Diplôme d'ingénieur" → isEngineerDegree: true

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
  "isEngineerDegree": true/false selon si diplôme d'ingénieur détecté,
  "methodologies": ["liste des méthodologies projet mentionnées comme Agile, Scrum, Waterfall, PRINCE2, etc."],
  "tools": ["liste des outils/logiciels mentionnés comme MS Project, Jira, Confluence, Excel, etc."],
  "sectors": ["liste des secteurs d'activité identifiés comme Finance, IT, Santé, etc."],
  "professionalExperience": {
    "recentMissions": "description des missions des 3 dernières années ou null",
    "careerProgression": "évolution de carrière détectée ou null",
    "companies": [
      {
        "name": "nom de l'entreprise",
        "position": "poste occupé", 
        "period": "période (ex: 2021-2024, 2021-présent)",
        "missions": "principales missions et responsabilités"
      }
    ]
  },
  "qualifications": {
    "diplomaTitle": "titre du diplôme principal ou null",
    "diplomaSchool": "école/université du diplôme ou null", 
    "diplomaYear": "année d'obtention du diplôme ou null",
    "educationField": "domaine d'études ou null",
    "certifications": ["certifications mentionnées comme PMP, PRINCE2, Agile, etc."],
    "languages": {
      "english": "niveau d'anglais détecté ou null",
      "other": ["autres langues mentionnées"]
    }
  },
  "pmoSkills": {
    "certifications": ["certifications PMO/projet mentionnées comme PMP, PRINCE2, Agile, etc."],
    "projectSize": "taille des projets gérés (ex: petits, moyens, grands) ou null",
    "teamSize": "taille des équipes gérées (ex: 2-5, 5-10, 10+) ou null",
    "budget": "budgets gérés (ex: < 100k€, 100k-1M€, > 1M€) ou null",
    "complexity": "complexité des projets (ex: simple, moyenne, complexe) ou null",
    "skillsAssessment": {
      "planning": "niveau de planification détecté (0-10) ou null",
      "budget": "niveau de gestion budgétaire détecté (0-10) ou null", 
      "stakeholders": "niveau de gestion des parties prenantes détecté (0-10) ou null",
      "risk": "niveau de gestion des risques détecté (0-10) ou null",
      "governance": "niveau de gouvernance détecté (0-10) ou null"
    }
  },
  "pmoCompatibilityScore": {
    "overallScore": nombre de 0 à 100 - score de compatibilité PMO industriel,
    "educationScore": nombre de 0 à 100 - score éducation (0 si < Bac+5, bonus si ingénieur),
    "experienceScore": nombre de 0 à 100 - score expérience PMO/projet,
    "industrialScore": nombre de 0 à 100 - score secteurs industriels,
    "technicalScore": nombre de 0 à 100 - score compétences techniques,
    "isEducationEligible": true/false - true si Bac+5 minimum,
    "strengthsDetected": ["liste des forces détectées"],
    "weaknessesDetected": ["liste des faiblesses détectées"],
    "recommendation": "recommandation textuelle détaillée en français"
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
        temperature: 0.1,
        max_tokens: 3000,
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