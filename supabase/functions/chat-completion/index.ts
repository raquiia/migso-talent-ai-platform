import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Chat completion request received');
    
    if (!openAIApiKey) {
      console.error('OpenAI API key not found');
      throw new Error('OpenAI API key not configured');
    }

    const { message, context } = await req.json();
    console.log('Request data:', { message, context });

    if (!message) {
      throw new Error('Message is required');
    }

    // Système de prompt strict pour MI-GSO | PCUBED uniquement
    const systemPrompt = `Tu es l'assistant IA officiel de MI-GSO | PCUBED, cabinet de conseil spécialisé en management de projet et transformation digitale.

RÈGLES STRICTES :
- Tu ne peux répondre QU'aux questions concernant MI-GSO | PCUBED
- Tu ne peux pas aider sur d'autres sujets (programmation, autres entreprises, vie personnelle, etc.)
- Si on te demande autre chose, réponds poliment que tu es spécialisé uniquement sur MI-GSO | PCUBED

INFORMATIONS SUR MI-GSO | PCUBED :
- Cabinet de conseil en management de projet et transformation digitale
- Spécialisé dans les secteurs : Automobile, Aéronautique, Défense, Énergie, Télécoms, Banque/Finance
- Métiers principaux : PMO, Chef de projet, Scrum Master, Product Owner, Consultant en transformation
- Formations proposées : Certifications PMP, PRINCE2, Agile/Scrum, formations sectorielles
- Culture d'entreprise : Excellence, innovation, accompagnement personnalisé des consultants
- Processus d'intégration : Onboarding personnalisé, formation continue, mentoring
- Avantages : Missions variées, évolution de carrière, formation continue, équipe dynamique

Réponds en français, de manière professionnelle et bienveillante.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          { 
            role: 'system', 
            content: systemPrompt
          },
          { 
            role: 'user', 
            content: message 
          }
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    console.log('OpenAI response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');

    const aiResponse = data.choices[0]?.message?.content || "Désolé, je n'ai pas pu traiter votre demande. Pouvez-vous reformuler votre question sur MI-GSO | PCUBED ?";

    console.log('Sending response:', { response: aiResponse });

    return new Response(JSON.stringify({ response: aiResponse }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in chat-completion function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      response: "Désolé, je rencontre actuellement des difficultés techniques. Veuillez réessayer dans quelques instants."
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});