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
      
      console.log('Using PDF.js to extract text...');
      
      try {
        // Import PDF.js dynamically inside the function
        const pdfjsLib = await import("https://esm.sh/pdfjs-dist@3.11.174/build/pdf.min.js");
        
        // Configure worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://esm.sh/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
        
        // Load PDF with PDF.js
        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;
        
        console.log(`PDF loaded successfully, ${pdf.numPages} pages found`);
        
        const allText = [];
        
        // Extract text from each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          console.log(`Processing page ${pageNum}/${pdf.numPages}`);
          
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Extract text from page content
          const pageText = textContent.items
            .map((item: any) => {
              // Handle both old and new PDF.js API
              if ('str' in item) {
                return item.str;
              } else if ('chars' in item) {
                return item.chars;
              }
              return '';
            })
            .filter(text => text.trim().length > 0)
            .join(' ');
          
          if (pageText.trim()) {
            allText.push(pageText);
            console.log(`Page ${pageNum}: extracted ${pageText.length} characters`);
          }
        }
        
        // Join all pages
        const extractedText = allText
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
