import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const { sessionId, email, formData, currentStep, completedSteps } = await req.json();
    
    if (!sessionId || !email) {
      return new Response(
        JSON.stringify({ error: 'Session ID and email are required' }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('💾 Auto-saving session:', sessionId, 'for email:', email);

    // Generate resume token for first save
    const resumeToken = crypto.randomUUID();

    // Upsert session data
    const { data, error } = await supabase
      .from('candidate_sessions')
      .upsert({
        session_id: sessionId,
        email: email,
        form_data: formData || {},
        current_step: currentStep || 'personal-info',
        completed_steps: completedSteps || [],
        resume_token: resumeToken,
        last_activity_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'session_id',
        ignoreDuplicates: false
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error auto-saving session:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to save session', details: error.message }), 
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Session auto-saved successfully');

    return new Response(JSON.stringify({ 
      success: true,
      resumeToken: data.resume_token,
      message: 'Session saved successfully'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Error in auto-save-session function:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
