import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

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
      
      console.log('Extracting text using robust pattern matching...');
      
      try {
        // Convert PDF bytes to string for pattern extraction
        const decoder = new TextDecoder('latin1'); // Use latin1 for better PDF compatibility
        const pdfString = decoder.decode(uint8Array);
        
        console.log('PDF decoded, applying text extraction patterns...');
        
        const textParts = [];
        
        // Pattern 1: Text in parentheses (most common in PDFs)
        const parenthesesPattern = /\(([^)]{2,})\)/g;
        let match;
        while ((match = parenthesesPattern.exec(pdfString)) !== null) {
          let text = match[1];
          
          // Clean up escape sequences and formatting
          text = text
            .replace(/\\n/g, ' ')
            .replace(/\\r/g, ' ')
            .replace(/\\t/g, ' ')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\')
            .replace(/\\([0-9]{3})/g, '') // Remove octal escapes
            .trim();
          
          // Keep meaningful text (contains letters)
          if (text.length > 1 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            textParts.push(text);
          }
        }
        
        // Pattern 2: Text in square brackets
        const bracketsPattern = /\[([^\]]{2,})\]/g;
        while ((match = bracketsPattern.exec(pdfString)) !== null) {
          let text = match[1].trim();
          if (text.length > 1 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            textParts.push(text);
          }
        }
        
        // Pattern 3: Text between 'Tj' commands (PDF text showing operators)
        const tjPattern = /([a-zA-ZÀ-ÿ0-9@.\-\s]{3,})\s*Tj/g;
        while ((match = tjPattern.exec(pdfString)) !== null) {
          let text = match[1].trim();
          if (text.length > 2 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            textParts.push(text);
          }
        }
        
        console.log(`Extracted ${textParts.length} text parts from PDF`);
        
        // Remove duplicates and join
        const uniqueTextParts = [...new Set(textParts)];
        const extractedText = uniqueTextParts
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
