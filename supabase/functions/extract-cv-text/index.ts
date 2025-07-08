import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// PDF.js extraction using Mozilla's library
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('Starting PDF.js text extraction:', arrayBuffer.byteLength, 'bytes');
  
  try {
    // Import PDF.js from CDN
    const { default: pdfjs } = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');
    
    // Initialize PDF.js worker
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    
    console.log('PDF.js initialized, loading document...');
    
    // Load the PDF document
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    console.log(`PDF loaded successfully. Number of pages: ${pdf.numPages}`);
    
    const textParts: string[] = [];
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      console.log(`Processing page ${pageNum}/${pdf.numPages}`);
      
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        // Extract text items from the page
        const pageText = textContent.items
          .map((item: any) => {
            if ('str' in item && item.str) {
              return item.str.trim();
            }
            return '';
          })
          .filter((text: string) => text.length > 0)
          .join(' ');
        
        if (pageText.trim()) {
          textParts.push(pageText);
          console.log(`Page ${pageNum} extracted ${pageText.length} characters`);
        }
        
        // Clean up page resources
        page.cleanup();
        
      } catch (pageError) {
        console.error(`Error processing page ${pageNum}:`, pageError);
        // Continue with other pages
      }
    }
    
    // Clean up PDF document
    pdf.destroy();
    
    // Combine all page texts
    const fullText = textParts.join('\n\n');
    
    // Basic text cleanup
    const cleanedText = fullText
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')  // Remove control characters
      .trim();
    
    console.log(`PDF.js extraction completed: ${cleanedText.length} characters`);
    console.log('Text preview:', cleanedText.substring(0, 200));
    
    if (cleanedText.length < 10) {
      throw new Error('Le PDF ne contient pas assez de texte lisible. Il peut s\'agir d\'un PDF scanné ou contenant uniquement des images.');
    }
    
    return cleanedText;
    
  } catch (error) {
    console.error('PDF extraction failed:', error);
    
    // Provide helpful error messages
    if (error.message.includes('Invalid PDF')) {
      throw new Error('Le fichier PDF semble être corrompu ou invalide.');
    } else if (error.message.includes('decode')) {
      throw new Error('Impossible de décoder le contenu du PDF. Le fichier pourrait être endommagé.');
    } else if (error.message.includes('uniquement des images')) {
      throw new Error('Le PDF semble contenir uniquement des images ou être vide. Essayez un PDF avec du texte sélectionnable.');
    }
    
    throw new Error(`Erreur lors de l'extraction du PDF: ${error.message}`);
  }
}

// Word document extraction (simplified)
async function extractTextFromWord(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  console.log('Word extraction - File size:', uint8Array.length);
  
  try {
    let docString: string;
    try {
      docString = new TextDecoder('utf-8', { ignoreBOM: true }).decode(uint8Array);
    } catch (error) {
      docString = new TextDecoder('latin1').decode(uint8Array);
    }
    
    const textSegments: string[] = [];
    
    // DOCX extraction (ZIP format)
    if (docString.includes('PK') && docString.includes('word/')) {
      const xmlPatterns = [
        /<w:t[^>]*>(.*?)<\/w:t>/g,
        /<w:t>(.*?)<\/w:t>/g,
        /<t[^>]*>(.*?)<\/t>/g
      ];
      
      xmlPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(docString)) !== null) {
          let text = match[1];
          if (text) {
            text = text
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&apos;/g, "'")
              .trim();
            
            if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@.]/.test(text)) {
              textSegments.push(text);
            }
          }
        }
      });
    } else {
      // Legacy DOC format
      const cleanedText = docString
        .replace(/[\x00-\x08\x0B-\x1F\x7F-\x9F]/g, ' ')
        .replace(/[^\x20-\x7E\u00C0-\u017F\u0100-\u024F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      const textRegex = /[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s\.,;:!?\-@()0-9]{8,}/g;
      const matches = cleanedText.match(textRegex) || [];
      
      matches.forEach(match => {
        const text = match.trim();
        if (!text.match(/^(Times|Arial|Calibri|Normal|Heading)/i) && text.length > 5) {
          textSegments.push(text);
        }
      });
    }
    
    const finalText = textSegments
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    console.log('Word extraction completed:', finalText.length);
    return finalText;
    
  } catch (error) {
    console.error('Error extracting Word document:', error);
    throw new Error(`Word extraction failed: ${error.message}`);
  }
}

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

    console.log(`Processing: ${file.name}, type: ${file.type}, size: ${file.size}`);

    const fileType = file.type;
    const fileName = file.name.toLowerCase();
    let extractedText = '';

    const arrayBuffer = await file.arrayBuffer();
    
    if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      extractedText = await extractTextFromPDF(arrayBuffer);
    } else if (fileType.includes('word') || fileType.includes('document') || 
               fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      extractedText = await extractTextFromWord(arrayBuffer);
    } else {
      throw new Error(`Unsupported file type: ${fileType}`);
    }

    // Final cleanup
    extractedText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\t+/g, ' ')
      .trim();

    console.log('Final text length:', extractedText.length);
    console.log('Final preview:', extractedText.substring(0, 300));
    
    if (extractedText.length < 10) {
      throw new Error('Le document semble vide ou illisible.');
    }
    
    const wordCount = extractedText.split(/\s+/).filter(word => word.length > 1).length;
    
    if (wordCount < 5) {
      throw new Error('Le document contient très peu de texte exploitable.');
    }

    return new Response(
      JSON.stringify({ 
        text: extractedText.substring(0, 15000),
        originalLength: extractedText.length,
        wordCount: wordCount,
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
