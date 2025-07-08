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
      
      console.log('Extracting text with improved method...');
      
      try {
        // Convert to string for text extraction
        const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false });
        let pdfString = decoder.decode(uint8Array);
        
        // If UTF-8 fails, try latin1
        if (!pdfString || pdfString.length < 100) {
          const latin1Decoder = new TextDecoder('latin1');
          pdfString = latin1Decoder.decode(uint8Array);
        }
        
        console.log('PDF converted to string, extracting text...');
        
        const textParts = [];
        
        // Method 1: Extract text from PDF string literals
        const stringPattern = /\(([^)]+)\)/g;
        let match;
        while ((match = stringPattern.exec(pdfString)) !== null) {
          let text = match[1];
          if (text && text.length > 0) {
            // Clean escape sequences
            text = text
              .replace(/\\n/g, ' ')
              .replace(/\\r/g, ' ')
              .replace(/\\t/g, ' ')
              .replace(/\\\(/g, '(')
              .replace(/\\\)/g, ')')
              .replace(/\\\\/g, '\\')
              .trim();
            
            // Keep text with letters or numbers
            if (text.length > 0 && /[a-zA-Z0-9À-ÿ@.\-]/.test(text)) {
              textParts.push(text);
            }
          }
        }
        
        // Method 2: Extract text from brackets if not enough content
        if (textParts.length < 20) {
          const bracketPattern = /\[([^\]]+)\]/g;
          while ((match = bracketPattern.exec(pdfString)) !== null) {
            let text = match[1];
            if (text && text.length > 1 && /[a-zA-Z0-9À-ÿ@.\-]/.test(text)) {
              textParts.push(text.trim());
            }
          }
        }
        
        // Method 3: Extract readable sequences as fallback
        if (textParts.length < 10) {
          const readablePattern = /[a-zA-Z0-9À-ÿ@.\-\s]{3,}/g;
          const readableMatches = pdfString.match(readablePattern) || [];
          textParts.push(...readableMatches
            .filter(text => text.trim().length > 2 && /[a-zA-Z]/.test(text))
            .slice(0, 500) // Limit to prevent memory issues
          );
        }
        
        console.log(`Extracted ${textParts.length} text parts`);
        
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
        
      } catch (pdfError) {
        console.error('PDF.js error:', pdfError);
        return new Response(
          JSON.stringify({ 
            error: `Erreur lors de l'extraction PDF: ${pdfError.message}`,
            success: false 
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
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
