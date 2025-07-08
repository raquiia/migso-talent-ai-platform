import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Clean and normalize extracted text
function cleanExtractedText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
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
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/â€\"/g, '–')
    .trim();
}

// PDF text extraction optimized for readable content
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('Starting PDF text extraction:', arrayBuffer.byteLength, 'bytes');
  
  try {
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Validate PDF header
    const header = new TextDecoder('utf-8').decode(uint8Array.slice(0, 8));
    if (!header.startsWith('%PDF-')) {
      throw new Error('Invalid PDF format');
    }
    
    console.log('PDF format validated');
    
    // Decode PDF content
    let pdfContent: string;
    try {
      pdfContent = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false }).decode(uint8Array);
    } catch {
      try {
        pdfContent = new TextDecoder('latin1').decode(uint8Array);
      } catch {
        pdfContent = Array.from(uint8Array).map(byte => String.fromCharCode(byte)).join('');
      }
    }
    
    console.log('PDF decoded, content length:', pdfContent.length);
    
    const textSegments: string[] = [];
    
    // Method 1: Extract from BT...ET text blocks (most reliable for readable text)
    console.log('Extracting from text blocks...');
    const textBlockPattern = /BT\s*([\s\S]*?)\s*ET/g;
    let btMatch;
    while ((btMatch = textBlockPattern.exec(pdfContent)) !== null) {
      const textBlock = btMatch[1];
      
      // Extract strings from this text block
      const stringPattern = /\(([^)]*)\)\s*(?:Tj|TJ)/g;
      let stringMatch;
      while ((stringMatch = stringPattern.exec(textBlock)) !== null) {
        let text = stringMatch[1];
        if (text && text.length > 0) {
          // Process escape sequences
          text = text
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\')
            .replace(/\\(\d{3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8)))
            .trim();
          
          // Only keep readable text
          if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@.\-]/.test(text)) {
            textSegments.push(text);
          }
        }
      }
    }
    
    console.log(`Text blocks method found ${textSegments.length} segments`);
    
    // Method 2: Direct string extraction if not enough content
    if (textSegments.length < 10) {
      console.log('Using direct string extraction...');
      const directStringPattern = /\(([^)]{2,})\)/g;
      let directMatch;
      while ((directMatch = directStringPattern.exec(pdfContent)) !== null) {
        let text = directMatch[1];
        if (text && text.length > 1) {
          text = text
            .replace(/\\n/g, ' ')
            .replace(/\\r/g, ' ')
            .replace(/\\t/g, ' ')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\')
            .trim();
          
          if (text.length > 1 && /[a-zA-ZÀ-ÿ0-9@.\-]/.test(text) && !textSegments.includes(text)) {
            textSegments.push(text);
          }
        }
      }
    }
    
    console.log(`Total segments found: ${textSegments.length}`);
    
    // Method 3: Pattern-based extraction for specific content
    if (textSegments.length < 20) {
      console.log('Using pattern-based extraction...');
      const cleanContent = pdfContent.replace(/[\x00-\x1F\x7F-\xFF]/g, ' ');
      
      const patterns = [
        /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, // Email
        /\b(?:\+33|0)[1-9](?:[.\s-]*\d{2}){4}\b/g, // Phone
        /\b[A-ZÀ-Ÿ][a-zà-ÿ]{1,}\s+[A-ZÀ-Ÿ][a-zà-ÿ]{1,}\b/g, // Names
        /\b(?:EXPERIENCE|FORMATION|COMPETENCES|CONTACT|PROFIL|EDUCATION|LANGUES|SKILLS|PROJECTS)\b/gi, // Headers
        /\b(?:Manager|Chef|Directeur|Consultant|Analyste|Responsable|Ingénieur|Développeur|Developer|Engineer)\b/gi, // Titles
        /\b(?:19|20)\d{2}\b/g, // Years
      ];
      
      patterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(cleanContent)) !== null) {
          const text = match[0].trim();
          if (text.length > 1 && !textSegments.includes(text)) {
            textSegments.push(text);
          }
        }
      });
    }
    
    // Remove duplicates and sort by relevance
    const uniqueSegments = [...new Set(textSegments)];
    console.log(`Unique segments: ${uniqueSegments.length}`);
    
    // Prioritize emails, names, and longer text
    uniqueSegments.sort((a, b) => {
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
    
    // Join with spaces
    const extractedText = uniqueSegments.join(' ');
    const cleanedText = cleanExtractedText(extractedText);
    
    console.log(`Final extracted text length: ${cleanedText.length}`);
    console.log('Sample content:', cleanedText.substring(0, 500));
    
    if (cleanedText.length < 20) {
      throw new Error('Le PDF ne contient pas assez de texte lisible.');
    }
    
    return cleanedText;
    
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error(`Erreur lors de l'extraction du PDF: ${error.message}`);
  }
}

// Word document extraction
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
    
    if (docString.includes('PK') && docString.includes('word/')) {
      // DOCX format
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
            
            if (text.length > 0 && /[a-zA-ZÀ-ÿ0-9@]/.test(text)) {
              textSegments.push(text);
            }
          }
        }
      });
    } else {
      // Legacy DOC format
      const cleanedText = docString
        .replace(/[\x00-\x08\x0B-\x1F\x7F-\x9F]/g, ' ')
        .replace(/[^ \x20-\x7E\u00C0-\u017F\u0100-\u024F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      const textRegex = /[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s.,;:!?\-\@()0-9]{8,}/g;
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
