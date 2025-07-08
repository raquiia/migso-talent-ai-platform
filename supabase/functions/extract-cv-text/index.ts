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

// Robust PDF text extraction focused on actual readable content
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('Starting robust PDF text extraction:', arrayBuffer.byteLength, 'bytes');
  
  try {
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Validate PDF header
    const header = new TextDecoder('utf-8').decode(uint8Array.slice(0, 8));
    if (!header.startsWith('%PDF-')) {
      throw new Error('Invalid PDF format');
    }
    
    // Try different encoding approaches
    console.log('Attempting PDF content decoding...');
    let pdfString: string;
    
    try {
      // Try UTF-8 first
      pdfString = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false }).decode(uint8Array);
    } catch {
      try {
        // Fallback to latin1 for older PDFs
        pdfString = new TextDecoder('latin1').decode(uint8Array);
      } catch {
        // Last resort: manual byte conversion
        pdfString = Array.from(uint8Array).map(byte => String.fromCharCode(byte)).join('');
      }
    }
    
    const textParts: string[] = [];
    console.log('PDF string length:', pdfString.length);
    
    // Method 1: Extract text strings from PDF literal strings (most reliable)
    console.log('Method 1: Extracting literal strings...');
    const literalStringPattern = /\(([^\\()]*(?:\\.[^\\()]*)*)\)/g;
    let match;
    let foundCount = 0;
    
    while ((match = literalStringPattern.exec(pdfString)) !== null && foundCount < 1000) {
      let text = match[1];
      if (text && text.length > 0) {
        // Process escape sequences
        text = text
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\b/g, '\b')
          .replace(/\\f/g, '\f')
          .replace(/\\\(/g, '(')
          .replace(/\\\)/g, ')')
          .replace(/\\\\/g, '\\')
          .replace(/\\(\d{1,3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8)))
          .trim();
        
        // Only keep text that looks readable (contains letters)
        if (text.length > 0 && /[a-zA-ZÀ-ÿ]/.test(text) && !/^[\d\s\-.,()]+$/.test(text)) {
          textParts.push(text);
          foundCount++;
        }
      }
    }
    
    console.log(`Method 1 found ${foundCount} text strings`);
    
    // Method 2: Extract from text showing operators
    if (textParts.length < 20) {
      console.log('Method 2: Extracting from text operators...');
      const textOperatorPattern = /(?:Tj|TJ)\s*(?:\n|\r\n?)/g;
      const precedingTextPattern = /\(([^)]*)\)\s*$/;
      
      let opMatch;
      while ((opMatch = textOperatorPattern.exec(pdfString)) !== null) {
        const beforeOperator = pdfString.substring(Math.max(0, opMatch.index - 200), opMatch.index);
        const textMatch = beforeOperator.match(precedingTextPattern);
        
        if (textMatch && textMatch[1]) {
          let text = textMatch[1].trim();
          if (text.length > 0 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            textParts.push(text);
          }
        }
      }
    }
    
    // Method 3: Look for common patterns if we still don't have enough text
    if (textParts.length < 10) {
      console.log('Method 3: Pattern-based extraction...');
      
      // Clean the PDF string from binary data
      const cleanedString = pdfString.replace(/[\x00-\x08\x0B-\x1F\x7F-\xFF]/g, ' ');
      
      const patterns = [
        // Email addresses - very reliable
        /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
        // Phone numbers
        /\b(?:\+33|0)[1-9](?:[.\s-]*\d{2}){4}\b/g,
        // French names and common words
        /\b[A-ZÀ-Ÿ][a-zà-ÿ]{2,}(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]{1,}){0,2}\b/g,
        // Common CV section headers
        /\b(?:EXPÉRIENCE|FORMATION|COMPÉTENCES|CONTACT|PROFIL|EDUCATION|LANGUES|LOISIRS)\b/gi,
        // Job titles
        /\b(?:Manager|Chef|Directeur|Consultant|Analyste|Responsable|Ingénieur|Développeur)\b/gi,
        // Years (but be selective)
        /\b(?:19|20)\d{2}\b/g,
        // Companies (words ending with common suffixes)
        /\b[A-ZÀ-Ÿ][a-zà-ÿ]+(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]+)*\s+(?:SAS|SARL|SA|EURL|SNC)\b/gi
      ];
      
      patterns.forEach((pattern, index) => {
        let patternMatch;
        let patternCount = 0;
        while ((patternMatch = pattern.exec(cleanedString)) !== null && patternCount < 50) {
          const text = patternMatch[0].trim();
          if (text.length > 1 && !textParts.includes(text)) {
            textParts.push(text);
            patternCount++;
          }
        }
        console.log(`Pattern ${index + 1} found ${patternCount} matches`);
      });
    }
    
    // Clean and deduplicate
    const uniqueTextParts = [...new Set(textParts)];
    console.log(`Total unique text parts found: ${uniqueTextParts.length}`);
    
    // Sort by relevance (longer texts first, emails and names prioritized)
    uniqueTextParts.sort((a, b) => {
      const aIsEmail = /@/.test(a);
      const bIsEmail = /@/.test(b);
      const aIsName = /^[A-ZÀ-Ÿ][a-zà-ÿ]+\s+[A-ZÀ-Ÿ][a-zà-ÿ]+$/.test(a);
      const bIsName = /^[A-ZÀ-Ÿ][a-zà-ÿ]+\s+[A-ZÀ-Ÿ][a-zà-ÿ]+$/.test(b);
      
      if (aIsEmail && !bIsEmail) return -1;
      if (bIsEmail && !aIsEmail) return 1;
      if (aIsName && !bIsName) return -1;
      if (bIsName && !aIsName) return 1;
      
      return b.length - a.length;
    });
    
    // Join with appropriate spacing
    let extractedText = uniqueTextParts.join(' ');
    const cleanedText = cleanExtractedText(extractedText);
    
    console.log(`PDF extraction completed: ${cleanedText.length} characters`);
    console.log('Sample extracted parts:', uniqueTextParts.slice(0, 10));
    
    if (cleanedText.length < 20) {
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
