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
      
      console.log('Processing PDF with proper extraction...');
      
      try {
        // Méthode 1: Tentative avec PDF.js (approche propre)
        try {
          const pdfjsLib = await import("https://esm.sh/pdfjs-dist@3.11.174/legacy/build/pdf.min.js");
          
          // Configuration worker pour Deno
          if (pdfjsLib.GlobalWorkerOptions) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = "https://esm.sh/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js";
          }
          
          const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
          const pdf = await loadingTask.promise;
          
          console.log(`PDF.js loaded: ${pdf.numPages} pages`);
          
          const allText = [];
          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();
            
            // Extraction propre comme suggérée par l'expert
            const pageText = content.items
              .map((item: any) => 'str' in item ? item.str : '')
              .join(' ');
            
            if (pageText.trim()) {
              allText.push(pageText);
            }
          }
          
          const extractedText = allText.join(' ').replace(/\s+/g, ' ').trim();
          
          if (extractedText.length > 50) {
            console.log(`PDF.js extraction successful: ${extractedText.length} characters`);
            
            const wordCount = extractedText.split(/\s+/).filter(word => word.length > 1).length;
            
            return new Response(
              JSON.stringify({ 
                text: extractedText.substring(0, 15000),
                originalLength: extractedText.length,
                wordCount: wordCount,
                success: true,
                method: 'PDF.js'
              }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        } catch (pdfjsError) {
          console.log('PDF.js failed, using fallback:', pdfjsError.message);
        }
        
        // Méthode 2: Fallback avec nettoyage strict (comme suggéré par l'expert)
        console.log('Using fallback extraction with strict cleaning...');
        
        const decoder = new TextDecoder('latin1');
        const pdfString = decoder.decode(uint8Array);
        
        const textBlocks = [];
        
        // Pattern principal: parenthèses avec nettoyage strict
        const parenthesesPattern = /\(([^)]+)\)/g;
        let match;
        
        while ((match = parenthesesPattern.exec(pdfString)) !== null) {
          if (match[1] && match[1].length > 10) {
            // Nettoyage strict comme suggéré par l'expert
            const cleanedText = match[1]
              .replace(/[^\x20-\x7E\r\n]/g, ' ') // Garde seulement ASCII imprimables + retours ligne
              .replace(/\s+/g, ' ')
              .trim();
            
            // Validation et filtrage intelligent
            if (cleanedText.length > 20) {
              textBlocks.push(cleanedText);
            }
          }
        }
        
        console.log(`Fallback extracted ${textBlocks.length} text blocks`);
        
        // Remove duplicates et join
        const uniqueBlocks = [...new Set(textBlocks)];
        const extractedText = uniqueBlocks.join(' ').replace(/\s+/g, ' ').trim();
          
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
