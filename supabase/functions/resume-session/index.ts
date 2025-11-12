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

    const { email, resumeToken } = await req.json();
    
    if (!email && !resumeToken) {
      return new Response(
        JSON.stringify({ error: 'Email or resume token is required' }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('🔍 Looking for session - Email:', email, 'Resume Token:', !!resumeToken);

    // Query by email or resume token
    let query = supabase
      .from('candidate_sessions')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('last_activity_at', { ascending: false })
      .limit(1);

    if (resumeToken) {
      query = query.eq('resume_token', resumeToken);
    } else {
      query = query.eq('email', email);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('❌ Error fetching session:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch session', details: error.message }), 
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!data) {
      console.log('❌ No session found');
      return new Response(
        JSON.stringify({ found: false, message: 'No session found' }), 
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Session found:', data.session_id);

    return new Response(JSON.stringify({ 
      found: true,
      session: {
        sessionId: data.session_id,
        email: data.email,
        formData: data.form_data,
        currentStep: data.current_step,
        completedSteps: data.completed_steps,
        resumeToken: data.resume_token,
        lastActivityAt: data.last_activity_at
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Error in resume-session function:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
