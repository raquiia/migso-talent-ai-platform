import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schema
const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(10000, "Message content exceeds maximum length")
});

const AdminChatRequestSchema = z.object({
  messages: z.array(MessageSchema).min(1, "At least one message is required").max(50, "Too many messages")
});

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Admin chat request received');
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Parse and validate input
    const rawData = await req.json();
    const validationResult = AdminChatRequestSchema.safeParse(rawData);
    
    if (!validationResult.success) {
      console.error('❌ Validation error:', validationResult.error.format());
      return new Response(JSON.stringify({
        error: 'Invalid request data',
        details: validationResult.error.format()
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { messages } = validationResult.data;
    console.log('Messages received:', messages.length);

    // Initialize Supabase client for accessing candidate data
    const supabase = createClient(
      SUPABASE_URL!,
      SUPABASE_SERVICE_ROLE_KEY!
    );

    // System prompt with instructions
    const systemPrompt = `Tu es l'assistant IA administrateur de MI-GSO | PCUBED.

RÔLE:
- Aider les administrateurs à analyser les données des candidats
- Répondre aux questions sur les candidats et leurs qualifications
- Générer des rapports et statistiques
- Recommander des candidats pour des missions spécifiques

OUTILS DISPONIBLES:
- search_candidates: Rechercher des candidats selon des critères (nom, email, secteurs, compétences)
- get_candidate_stats: Obtenir des statistiques sur les candidats
- get_top_candidates: Obtenir les meilleurs candidats par score PMO

INSTRUCTIONS:
- Réponds en français de manière professionnelle
- Utilise les outils disponibles pour accéder aux données réelles
- Si tu ne trouves pas d'information, dis-le clairement
- Pour les rapports, structure bien tes réponses avec des sections claires
- Propose toujours des insights actionnables`;

    // Define tools for accessing candidate data
    const tools = [
      {
        type: "function",
        function: {
          name: "search_candidates",
          description: "Rechercher des candidats selon des critères spécifiques",
          parameters: {
            type: "object",
            properties: {
              search_term: {
                type: "string",
                description: "Terme de recherche (nom, email, etc.)"
              },
              sectors: {
                type: "array",
                items: { type: "string" },
                description: "Secteurs d'intérêt"
              },
              min_score: {
                type: "number",
                description: "Score PMO minimum"
              },
              limit: {
                type: "number",
                description: "Nombre maximum de résultats",
                default: 10
              }
            }
          }
        }
      },
      {
        type: "function",
        function: {
          name: "get_candidate_stats",
          description: "Obtenir des statistiques globales sur les candidats",
          parameters: {
            type: "object",
            properties: {}
          }
        }
      },
      {
        type: "function",
        function: {
          name: "get_top_candidates",
          description: "Obtenir les candidats avec les meilleurs scores PMO",
          parameters: {
            type: "object",
            properties: {
              limit: {
                type: "number",
                description: "Nombre de candidats à retourner",
                default: 5
              }
            }
          }
        }
      }
    ];

    // Call Lovable AI Gateway with streaming
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        tools,
        stream: true,
      }),
    });

    console.log('Lovable AI response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requêtes atteinte. Veuillez réessayer dans quelques instants." }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Crédits épuisés. Veuillez recharger votre compte Lovable AI." }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`Lovable AI error: ${response.status} ${errorText}`);
    }

    // Create a TransformStream to handle tool calls
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    // Process the stream in the background
    (async () => {
      try {
        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim() || line.startsWith(':')) continue;
            if (!line.startsWith('data: ')) continue;

            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta;

              // Handle tool calls
              if (delta?.tool_calls) {
                const toolCall = delta.tool_calls[0];
                if (toolCall?.function?.name) {
                  const functionName = toolCall.function.name;
                  const args = JSON.parse(toolCall.function.arguments || '{}');
                  
                  console.log('Tool call:', functionName, args);

                  let toolResult;
                  switch (functionName) {
                    case 'search_candidates': {
                      let query = supabase
                        .from('profiles')
                        .select(`
                          id, full_name, email, phone, 
                          sectors_of_interest, methodologies, tools,
                          pmo_assessments!inner(ai_pmo_score, cv_pmo_score, automated_score)
                        `)
                        .eq('deleted', false);

                      if (args.search_term) {
                        query = query.or(`full_name.ilike.%${args.search_term}%,email.ilike.%${args.search_term}%`);
                      }

                      if (args.min_score) {
                        query = query.gte('pmo_assessments.ai_pmo_score', args.min_score);
                      }

                      const { data, error } = await query.limit(args.limit || 10);
                      
                      toolResult = error ? { error: error.message } : { candidates: data };
                      break;
                    }

                    case 'get_candidate_stats': {
                      const { data: profiles } = await supabase
                        .from('profiles')
                        .select('id, application_status, sectors_of_interest')
                        .eq('deleted', false);

                      const { data: assessments } = await supabase
                        .from('pmo_assessments')
                        .select('ai_pmo_score, cv_pmo_score');

                      const avgAiScore = assessments?.reduce((acc, a) => acc + (a.ai_pmo_score || 0), 0) / (assessments?.length || 1);
                      const avgCvScore = assessments?.reduce((acc, a) => acc + (a.cv_pmo_score || 0), 0) / (assessments?.length || 1);

                      toolResult = {
                        total_candidates: profiles?.length || 0,
                        avg_ai_score: avgAiScore?.toFixed(2),
                        avg_cv_score: avgCvScore?.toFixed(2),
                        by_status: profiles?.reduce((acc, p) => {
                          const status = p.application_status || 'unknown';
                          acc[status] = (acc[status] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>)
                      };
                      break;
                    }

                    case 'get_top_candidates': {
                      const { data } = await supabase
                        .from('profiles')
                        .select(`
                          id, full_name, email, phone,
                          sectors_of_interest, methodologies,
                          pmo_assessments!inner(ai_pmo_score, cv_pmo_score, automated_score, ai_recommendation)
                        `)
                        .eq('deleted', false)
                        .order('pmo_assessments.ai_pmo_score', { ascending: false })
                        .limit(args.limit || 5);

                      toolResult = { top_candidates: data };
                      break;
                    }

                    default:
                      toolResult = { error: 'Unknown tool' };
                  }

                  // Send tool result back to AI (would need another API call in production)
                  console.log('Tool result:', toolResult);
                }
              }

              // Forward content deltas
              if (delta?.content) {
                await writer.write(encoder.encode(`data: ${data}\n\n`));
              }
            } catch (e) {
              console.error('Error parsing SSE:', e);
            }
          }
        }

        await writer.write(encoder.encode('data: [DONE]\n\n'));
      } catch (error) {
        console.error('Stream processing error:', error);
      } finally {
        await writer.close();
      }
    })();

    return new Response(readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Error in admin-chat function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Une erreur est survenue'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
