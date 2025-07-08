import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Clean and normalize extracted text from PDF
function cleanExtractedText(text: string): string {
  console.log('Cleaning extracted PDF text');
  
  // Basic text cleanup
  let cleaned = text
    // Remove excessive whitespace
    .replace(/\s+/g, ' ')
    // Remove control characters but keep line breaks
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
    // Fix common encoding issues for French characters
    .replace(/Ã©/g, 'é')
    .replace(/Ã¨/g, 'è')
    .replace(/Ã /g, 'à')
    .replace(/Ã´/g, 'ô')
    .replace(/Ã§/g, 'ç')
    .replace(/Ã¢/g, 'â')
    .replace(/Ã®/g, 'î')
    .replace(/Ã¹/g, 'ù')
    .replace(/Ã»/g, 'û')
    .replace(/Ã«/g, 'ë')
    .replace(/Ã¯/g, 'ï')
    .replace(/Ã¼/g, 'ü')
    .replace(/Ã¿/g, 'ÿ')
    // Fix quotation marks
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/â€"/g, '–')
    .trim();
  
  console.log(`Text cleaned: ${text.length} -> ${cleaned.length} chars`);
  return cleaned;
}

// Enhanced PDF text extraction focusing on readable content
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('Starting enhanced PDF text extraction:', arrayBuffer.byteLength, 'bytes');
  
  try {
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Validate PDF header
    const header = new TextDecoder('utf-8').decode(uint8Array.slice(0, 8));
    if (!header.startsWith('%PDF-')) {
      throw new Error('Invalid PDF format');
    }
    
    // Decode PDF content
    console.log('Extracting readable text from PDF...');
    let pdfString: string;
    
    try {
      pdfString = new TextDecoder('utf-8', { ignoreBOM: true }).decode(uint8Array);
    } catch {
      try {
        pdfString = new TextDecoder('latin1').decode(uint8Array);
      } catch {
        throw new Error('Unable to decode PDF content');
      }
    }
    
    const textParts: string[] = [];
    
    // Method 1: Extract text from parentheses (most common readable text format)
    console.log('Extracting text from parentheses...');
    const textInParentheses = /\(([^)]+)\)/g;
    let match;
    while ((match = textInParentheses.exec(pdfString)) !== null) {
      let text = match[1];
      if (text && text.length > 0) {
        // Clean escaped characters
        text = text
          .replace(/\\n/g, ' ')
          .replace(/\\r/g, ' ')
          .replace(/\\t/g, ' ')
          .replace(/\\\(/g, '(')
          .replace(/\\\)/g, ')')
          .replace(/\\\\/g, '\\')
          .trim();
        
        if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@.]/.test(text)) {
          textParts.push(text);
        }
      }
    }
    
    // Method 2: Extract text from BT/ET blocks with focus on Tj commands
    console.log('Extracting from BT/ET blocks...');
    const btPattern = /BT\b(.*?)ET\b/gs;
    while ((match = btPattern.exec(pdfString)) !== null) {
      const textBlock = match[1];
      if (textBlock) {
        // Look for text showing commands: (text) Tj or [(text)] TJ
        const tjPattern = /\(([^)]*)\)\s*Tj/g;
        const TJPattern = /\[\(([^)]*)\)\]\s*TJ/g;
        
        let tjMatch;
        while ((tjMatch = tjPattern.exec(textBlock)) !== null) {
          const text = tjMatch[1].trim();
          if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@.]/.test(text)) {
            textParts.push(text);
          }
        }
        
        while ((tjMatch = TJPattern.exec(textBlock)) !== null) {
          const text = tjMatch[1].trim();
          if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@.]/.test(text)) {
            textParts.push(text);
          }
        }
      }
    }
    
    // Method 3: Look for stream objects containing text
    console.log('Extracting from stream objects...');
    const streamPattern = /stream\s*(.*?)\s*endstream/gs;
    while ((match = streamPattern.exec(pdfString)) !== null) {
      const streamContent = match[1];
      
      // Look for readable text patterns in streams
      const readablePattern = /\(([^)]{3,})\)/g;
      let streamMatch;
      while ((streamMatch = readablePattern.exec(streamContent)) !== null) {
        let text = streamMatch[1].trim();
        if (text && /[a-zA-ZÀ-ÿ]/.test(text)) {
          text = text
            .replace(/\\n/g, ' ')
            .replace(/\\r/g, ' ')
            .replace(/\\t/g, ' ')
            .trim();
          if (text.length > 2) {
            textParts.push(text);
          }
        }
      }
    }
    
    // Method 4: Extract common patterns (emails, phones, names)
    if (textParts.length < 10) {
      console.log('Using pattern-based extraction...');
      const patterns = [
        /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, // Emails
        /(\+?[0-9\s\-\.()]{8,})/g, // Phone numbers
        /\b([A-ZÀ-ÿ][a-zà-ÿ]{2,}(?:\s+[A-ZÀ-ÿ][a-zà-ÿ]{1,})*)\b/g, // Names
        /(19|20)\d{2}/g, // Years
        /\b(Expérience|Formation|Compétences|Education|Skills|Experience|Manager|Chef|Directeur|Consultant|Analyste)\b/gi // CV terms
      ];
      
      patterns.forEach(pattern => {
        let patternMatch;
        while ((patternMatch = pattern.exec(pdfString)) !== null) {
          const text = (patternMatch[1] || patternMatch[0]).trim();
          if (text.length > 1 && !textParts.includes(text)) {
            textParts.push(text);
          }
        }
      });
    }
    
    // Clean and join extracted text
    const uniqueText = [...new Set(textParts)]; // Remove duplicates
    let extractedText = uniqueText.join(' ');
    const cleanedText = cleanExtractedText(extractedText);
    
    console.log(`PDF extraction completed: ${cleanedText.length} characters`);
    console.log('Extracted parts count:', textParts.length);
    console.log('Text preview:', cleanedText.substring(0, 300));
    
    if (cleanedText.length < 10) {
      throw new Error('Le PDF semble contenir uniquement des images ou être vide. Essayez un PDF avec du texte sélectionnable.');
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
