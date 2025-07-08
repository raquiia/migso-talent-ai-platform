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
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      throw new Error('No file provided');
    }

    const fileType = file.type;
    let extractedText = '';

    if (fileType === 'application/pdf') {
      // For PDFs, we'll use a simple text extraction approach
      // In a production environment, you might want to use a more robust PDF parser
      const arrayBuffer = await file.arrayBuffer();
      const decoder = new TextDecoder();
      extractedText = decoder.decode(arrayBuffer);
      
      // Basic PDF text extraction (this is a simplified approach)
      // In reality, you'd want to use a proper PDF parsing library
      extractedText = extractedText.replace(/[^\\x20-\\x7E\\n\\r]/g, ' ').trim();
      
    } else if (fileType.includes('word') || fileType.includes('document')) {
      // For Word documents, basic text extraction
      const arrayBuffer = await file.arrayBuffer();
      const decoder = new TextDecoder();
      let rawText = decoder.decode(arrayBuffer);
      
      // Remove binary data and keep only readable text
      extractedText = rawText.replace(/[^\\x20-\\x7E\\n\\r]/g, ' ').trim();
      
    } else {
      throw new Error('Unsupported file type. Please upload a PDF or Word document.');
    }

    // Clean up the extracted text
    extractedText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .trim();

    console.log('Extracted text length:', extractedText.length);

    return new Response(
      JSON.stringify({ 
        text: extractedText.substring(0, 10000), // Limit to 10k chars for API efficiency
        success: true 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error extracting CV text:', error);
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
