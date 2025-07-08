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

    // PDF text extraction using PDF.js
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      console.log('Processing PDF file...');
      
      // Validate PDF header
      const header = new TextDecoder('utf-8').decode(uint8Array.slice(0, 8));
      if (!header.startsWith('%PDF-')) {
        console.error('Invalid PDF format - header:', header);
        return new Response(
          JSON.stringify({ error: 'Invalid PDF format', success: false }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      console.log('Valid PDF detected, using PDF.js extraction...');
      
      try {
        // Import PDF.js for Deno edge functions
        const pdfjsLib = await import("https://esm.sh/pdfjs-dist@4.0.379/legacy/build/pdf.min.js");
        
        console.log('PDF.js imported successfully');
        
        // Configure worker for Deno environment
        const pdfjsWorker = await import("https://esm.sh/pdfjs-dist@4.0.379/legacy/build/pdf.worker.min.js");
        
        // Set worker configuration
        if (pdfjsLib.GlobalWorkerOptions) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = "https://esm.sh/pdfjs-dist@4.0.379/legacy/build/pdf.worker.min.js";
          console.log('PDF.js worker configured');
        }
        
        // Load PDF document
        console.log('Loading PDF document...');
        const loadingTask = pdfjsLib.getDocument({ 
          data: uint8Array,
          verbosity: 0 // Reduce PDF.js internal logging
        });
        
        const pdf = await loadingTask.promise;
        console.log(`PDF loaded successfully: ${pdf.numPages} pages`);
        
        const allTextBlocks = [];
        
        // Extract text from each page using expert's recommended method
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          console.log(`Processing page ${pageNum}/${pdf.numPages}`);
          
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Clean text extraction as recommended by expert
          const pageText = textContent.items
            .map((item: any) => 'str' in item ? item.str : '')
            .filter(text => text.trim().length > 0)
            .join(' ');
          
          if (pageText.trim().length > 0) {
            allTextBlocks.push(pageText.trim());
            console.log(`Page ${pageNum}: extracted ${pageText.length} characters`);
          }
        }
        
        // Combine all text with proper spacing
        const extractedText = allTextBlocks
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        
        console.log(`Total extracted text: ${extractedText.length} characters`);
        
        // Validate extraction quality
        if (extractedText.length < 20) {
          console.error('Insufficient text extracted from PDF');
          return new Response(
            JSON.stringify({ 
              error: 'Le PDF ne contient pas assez de texte lisible. Il pourrait s\'agir d\'un PDF scanné ou d\'images.',
              success: false 
            }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        // Count meaningful words
        const wordCount = extractedText
          .split(/\s+/)
          .filter(word => word.length > 1 && /[a-zA-ZÀ-ÿ]/.test(word))
          .length;
        
        console.log(`PDF.js extraction successful: ${wordCount} words, ${extractedText.length} characters`);
        
        // Return first 15000 characters to prevent payload size issues
        const finalText = extractedText.substring(0, 15000);
        
        return new Response(
          JSON.stringify({ 
            text: finalText,
            originalLength: extractedText.length,
            wordCount: wordCount,
            success: true,
            method: 'PDF.js',
            pages: pdf.numPages
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
        
      } catch (pdfError) {
        console.error('PDF.js extraction failed:', pdfError.message);
        console.error('PDF.js error stack:', pdfError.stack);
        
        return new Response(
          JSON.stringify({ 
            error: `Impossible d'extraire le texte du PDF: ${pdfError.message}. Le PDF pourrait être corrompu ou protégé.`,
            success: false 
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
    
    // Handle other file types
    console.log('Unsupported file type:', file.type);
    return new Response(
      JSON.stringify({ error: `Type de fichier non supporté: ${file.type}. Seuls les fichiers PDF sont acceptés.`, success: false }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Function error:', error.message);
    console.error('Error stack:', error.stack);
    return new Response(
      JSON.stringify({ 
        error: `Erreur lors de l'extraction: ${error.message}`,
        success: false 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
