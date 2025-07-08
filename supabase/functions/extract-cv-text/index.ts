import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('Function called with method:', req.method);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Processing file upload...');
    
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      console.error('No file provided');
      return new Response(
        JSON.stringify({ error: 'No file provided', success: false }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`File received: ${file.name}, type: ${file.type}, size: ${file.size}`);

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    console.log('File loaded, starting text extraction...');

    // Simple text extraction for PDF
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      console.log('Processing PDF file...');
      
      // Validate PDF
      const header = new TextDecoder('utf-8').decode(uint8Array.slice(0, 8));
      if (!header.startsWith('%PDF-')) {
        console.error('Invalid PDF format');
        return new Response(
          JSON.stringify({ error: 'Invalid PDF format', success: false }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // Convert to string for pattern matching
      let pdfString: string;
      try {
        pdfString = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false }).decode(uint8Array);
      } catch {
        pdfString = new TextDecoder('latin1').decode(uint8Array);
      }
      
      console.log('PDF decoded, extracting text...');
      
      const textParts: string[] = [];
      
      try {
        // Extract text from PDF strings - robust pattern matching
        const patterns = [
          /\(([^)]*)\)/g,  // Text in parentheses
          /\[([^\]]*)\]/g, // Text in square brackets
          /BT\s+[^ET]*?Tj/g, // PDF text objects
        ];
        
        for (const pattern of patterns) {
          let match;
          const tempPattern = new RegExp(pattern.source, pattern.flags);
          
          while ((match = tempPattern.exec(pdfString)) !== null) {
            if (match[1]) {
              let text = match[1];
              
              // Basic cleanup
              text = text
                .replace(/\\n/g, ' ')
                .replace(/\\r/g, ' ')
                .replace(/\\t/g, ' ')
                .replace(/\\\(/g, '(')
                .replace(/\\\)/g, ')')
                .replace(/\\\\/g, '\\')
                .replace(/[^\x20-\x7E\xC0-\xFF]/g, ' ') // Remove non-printable chars
                .trim();
              
              // Keep meaningful text
              if (text.length > 1 && /[a-zA-Z0-9À-ÿ@.\-]/.test(text)) {
                textParts.push(text);
              }
            }
          }
        }
        
        // Fallback: extract any readable text sequences
        if (textParts.length < 10) {
          const fallbackPattern = /[a-zA-Z0-9À-ÿ@.\-\s]{3,}/g;
          const fallbackMatches = pdfString.match(fallbackPattern) || [];
          textParts.push(...fallbackMatches.filter(text => 
            text.trim().length > 2 && /[a-zA-Z]/.test(text)
          ));
        }
        
      } catch (regexError) {
        console.log('Regex error, using fallback:', regexError);
        // Ultra-simple fallback
        const words = pdfString.split(/\s+/).filter(word => 
          word.length > 2 && /[a-zA-Z]/.test(word)
        );
        textParts.push(...words.slice(0, 1000)); // Limit to avoid memory issues
      }
      
      console.log(`Extracted ${textParts.length} text parts from PDF`);
      
      // Join and clean the text
      const extractedText = textParts
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      console.log(`Final extracted text length: ${extractedText.length}`);
      
      if (extractedText.length < 10) {
        console.log('Not enough readable text found');
        return new Response(
          JSON.stringify({ 
            error: 'Le PDF ne contient pas assez de texte lisible. Il peut s\'agir d\'un PDF scanné.',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const wordCount = extractedText.split(/\s+/).filter(word => word.length > 1).length;
      
      console.log(`Text extraction successful: ${wordCount} words`);
      
      return new Response(
        JSON.stringify({ 
          text: extractedText.substring(0, 15000),
          originalLength: extractedText.length,
          wordCount: wordCount,
          success: true 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Handle other file types
    console.log('Unsupported file type:', file.type);
    return new Response(
      JSON.stringify({ error: `Type de fichier non supporté: ${file.type}`, success: false }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ 
        error: `Erreur lors de l'extraction: ${error.message}`,
        success: false 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
