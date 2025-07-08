import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Enhanced PDF text extraction using native Deno APIs
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('PDF extraction - File size:', arrayBuffer.byteLength);
  
  try {
    // Use optimized manual extraction as primary method
    return await extractTextFromPDFEnhanced(arrayBuffer);
    
  } catch (error) {
    console.error('Enhanced PDF extraction failed, using fallback:', error);
    
    // Fallback to basic manual extraction
    return await extractTextFromPDFManual(arrayBuffer);
  }
}

// Enhanced PDF extraction with better encoding support
async function extractTextFromPDFEnhanced(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  console.log('Enhanced PDF extraction - File size:', uint8Array.length);
  
  const textSegments: string[] = [];
  
  try {
    // Try multiple encoding strategies
    const encodings = ['utf-8', 'latin1', 'windows-1252'];
    let bestResult = '';
    let bestScore = 0;
    
    for (const encoding of encodings) {
      try {
        const decoded = encoding === 'windows-1252' 
          ? decodeWindows1252(uint8Array)
          : new TextDecoder(encoding, { ignoreBOM: true }).decode(uint8Array);
        
        // Score this decoding by counting readable characters
        const readableChars = (decoded.match(/[a-zA-ZÀ-ÿ0-9@.\-+]/g) || []).length;
        const score = readableChars / decoded.length;
        
        if (score > bestScore) {
          bestScore = score;
          bestResult = decoded;
        }
      } catch (e) {
        console.log(`Encoding ${encoding} failed:`, e.message);
      }
    }
    
    const pdfString = bestResult;
    console.log(`Best encoding score: ${bestScore.toFixed(3)}`);
    
    // Strategy 1: Extract contact information (high confidence)
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /(?:\+33|0)[1-9](?:[.\s-]?\d{2}){4}|(?:\+33|0)\s?[1-9](?:\s?\d{2}){4}/g;
    
    const emails = pdfString.match(emailRegex) || [];
    const phones = pdfString.match(phoneRegex) || [];
    
    textSegments.push(...emails, ...phones);
    
    // Strategy 2: Extract readable text between common PDF delimiters
    const textPatterns = [
      /\(([^)]{3,50})\)/g,           // Text in parentheses
      /\[([^\]]{3,50})\]/g,          // Text in brackets  
      />([^<]{3,50})</g,             // Text between angle brackets
      /\s([A-ZÀ-Ÿ][a-zà-ÿ]{2,}(?:\s[A-ZÀ-Ÿ][a-zà-ÿ]{2,})*)\s/g // Capitalized words
    ];
    
    textPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(pdfString)) !== null) {
        const text = match[1];
        if (text && isReadableText(text)) {
          textSegments.push(text);
        }
      }
    });
    
    // Strategy 3: Extract standalone readable words and phrases
    const wordRegex = /\b[A-ZÀ-Ÿ][a-zà-ÿ]+(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ]+)*\b/g;
    const words = pdfString.match(wordRegex) || [];
    
    words.forEach(word => {
      if (word.length >= 3 && word.length <= 30 && isReadableText(word)) {
        textSegments.push(word);
      }
    });
    
    // Strategy 4: Extract years and dates
    const dateRegex = /\b(?:19|20)\d{2}\b|\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}\b/g;
    const dates = pdfString.match(dateRegex) || [];
    textSegments.push(...dates);
    
    // Strategy 5: Extract company and position keywords
    const jobKeywords = /\b(?:Chef|Manager|Directeur|Responsable|Consultant|Analyste|Développeur|Ingénieur|PMO|Project|Projet)\b[^]{0,50}/gi;
    const jobMatches = pdfString.match(jobKeywords) || [];
    
    jobMatches.forEach(match => {
      const cleaned = match.replace(/[^\w\sÀ-ÿ\-]/g, ' ').trim();
      if (cleaned.length > 3) {
        textSegments.push(cleaned);
      }
    });
    
    // Combine and clean up
    const extractedText = textSegments
      .filter(segment => segment && segment.length > 1)
      .filter((segment, index, array) => array.indexOf(segment) === index) // Remove duplicates
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    console.log('Enhanced PDF extraction completed:', {
      segments: textSegments.length,
      finalLength: extractedText.length,
      preview: extractedText.substring(0, 200),
      readabilityScore: bestScore.toFixed(3)
    });
    
    return extractedText;
    
  } catch (error) {
    console.error('Enhanced PDF extraction failed:', error);
    throw new Error(`Enhanced PDF extraction failed: ${error.message}`);
  }
}

// Helper function to check if text is readable
function isReadableText(text: string): boolean {
  if (!text || text.length < 2) return false;
  
  // Check for reasonable ratio of letters to other characters
  const letters = (text.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
  const total = text.length;
  const letterRatio = letters / total;
  
  // Must have at least 50% letters and not be all uppercase (unless short)
  return letterRatio >= 0.5 && !(text.length > 10 && text === text.toUpperCase());
}

// Windows-1252 decoder for better French character support
function decodeWindows1252(uint8Array: Uint8Array): string {
  const chars = [];
  for (let i = 0; i < uint8Array.length; i++) {
    const byte = uint8Array[i];
    if (byte < 128) {
      chars.push(String.fromCharCode(byte));
    } else {
      // Common Windows-1252 to Unicode mappings for French
      const win1252Map: Record<number, string> = {
        128: '€', 130: '‚', 131: 'ƒ', 132: '„', 133: '…', 134: '†', 135: '‡',
        136: 'ˆ', 137: '‰', 138: 'Š', 139: '‹', 140: 'Œ', 142: 'Ž',
        145: '\u2018', 146: '\u2019', 147: '\u201C', 148: '\u201D', 149: '•', 150: '–', 151: '—',
        152: '˜', 153: '™', 154: 'š', 155: '›', 156: 'œ', 158: 'ž', 159: 'Ÿ'
      };
      chars.push(win1252Map[byte] || String.fromCharCode(byte));
    }
  }
  return chars.join('');
}

// Fallback manual PDF extraction (improved version of the old method)
async function extractTextFromPDFManual(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  console.log('Manual PDF extraction - File size:', uint8Array.length);
  
  try {
    // Try UTF-8 first, then latin1
    let pdfString: string;
    try {
      pdfString = new TextDecoder('utf-8').decode(uint8Array);
    } catch {
      pdfString = new TextDecoder('latin1').decode(uint8Array);
    }
    
    const textSegments: string[] = [];
    
    // Strategy 1: Extract email addresses (high confidence)
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const emails = pdfString.match(emailRegex) || [];
    textSegments.push(...emails);
    
    // Strategy 2: Extract phone numbers
    const phoneRegex = /(?:\+33|0)[1-9](?:[.\s-]?\d{2}){4}/g;
    const phones = pdfString.match(phoneRegex) || [];
    textSegments.push(...phones);
    
    // Strategy 3: Extract readable words (avoiding binary data)
    const readableWordRegex = /(?:^|\s)([A-Za-zÀ-ÿ]{3,}(?:\s+[A-Za-zÀ-ÿ]{3,})*)/g;
    let wordMatch;
    
    while ((wordMatch = readableWordRegex.exec(pdfString)) !== null) {
      const word = wordMatch[1];
      
      // Filter out PDF metadata keywords
      if (!word.match(/^(Font|Encoding|Object|Stream|Content|Metadata|Type|Length|Filter|Root|Info|Catalog|Page|MediaBox|Resources|ProcSet|ExtGState|XObject|Transparency|Creator|Producer|Title|Subject|Author|Keywords|WinAnsiEncoding|FontDescriptor|ItalicAngle|FontWeight|BitsPerComponent|Interpolate|FlateDecode|CIDFontType)$/i)) {
        textSegments.push(word);
      }
    }
    
    // Strategy 4: Extract numbers (years, dates, etc.)
    const numberRegex = /\b(?:19|20)\d{2}\b|\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}\b/g;
    const numbers = pdfString.match(numberRegex) || [];
    textSegments.push(...numbers);
    
    // Combine and clean up
    const extractedText = textSegments
      .filter(segment => segment && segment.length > 1)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    console.log('Manual PDF extraction completed:', {
      segments: textSegments.length,
      finalLength: extractedText.length,
      preview: extractedText.substring(0, 200)
    });
    
    return extractedText;
    
  } catch (error) {
    console.error('Manual PDF extraction failed:', error);
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

// Enhanced Word document text extraction
async function extractTextFromWord(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  
  console.log('Word extraction - File size:', uint8Array.length);
  
  try {
    let docString: string;
    try {
      docString = new TextDecoder('utf-8', { ignoreBOM: true }).decode(uint8Array);
    } catch (error) {
      console.log('UTF-8 decode failed, trying latin1');
      docString = new TextDecoder('latin1').decode(uint8Array);
    }
    
    console.log('Word doc string length:', docString.length);
    
    // Check if it's a DOCX file (ZIP format)
    if (docString.includes('PK') && (docString.includes('word/document.xml') || docString.includes('word/'))) {
      console.log('Processing as DOCX (ZIP) file');
      
      let extractedText = '';
      const textSegments: string[] = [];
      
      // Strategy 1: Extract from Word XML text elements
      const xmlPatterns = [
        /<w:t[^>]*>(.*?)<\/w:t>/g,
        /<w:t>(.*?)<\/w:t>/g,
        /<t[^>]*>(.*?)<\/t>/g,
        /<text[^>]*>(.*?)<\/text>/g
      ];
      
      xmlPatterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(docString)) !== null) {
          let text = match[1];
          if (text) {
            // Decode XML entities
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
      
      // Strategy 2: Extract readable text between XML tags
      if (textSegments.length < 10) {
        const betweenTagsRegex = />([^<>{}\[\]]{3,})</g;
        let match;
        
        while ((match = betweenTagsRegex.exec(docString)) !== null) {
          const text = match[1].trim();
          if (text.length > 2 && /[a-zA-ZÀ-ÿ]/.test(text) && !text.match(/^(xml|word|document|styles|settings|fontTable|numbering)/i)) {
            textSegments.push(text);
          }
        }
      }
      
      extractedText = textSegments.join(' ');
      console.log('DOCX extraction - segments found:', textSegments.length);
      
    } else {
      console.log('Processing as legacy DOC file');
      
      // For legacy .doc files (binary format)
      let extractedText = '';
      const textSegments: string[] = [];
      
      // Remove binary junk and control characters
      const cleanedText = docString
        .replace(/[\x00-\x08\x0B-\x1F\x7F-\x9F]/g, ' ')
        .replace(/[^\x20-\x7E\u00C0-\u017F\u0100-\u024F\u2000-\u206F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      // Extract meaningful text sequences
      const textRegex = /[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s\.,;:!?\-@()0-9]{8,}/g;
      const matches = cleanedText.match(textRegex) || [];
      
      matches.forEach(match => {
        const text = match.trim();
        // Filter out common DOC metadata
        if (!text.match(/^(Times|Arial|Calibri|Normal|Heading|Footer|Header|Page|Section|Table|Font)/i) && 
            text.length > 5) {
          textSegments.push(text);
        }
      });
      
      extractedText = textSegments.join(' ');
      console.log('DOC extraction - segments found:', textSegments.length);
    }
    
    // Final cleanup and validation
    const finalText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .trim();
    
    console.log('Word extraction completed:', {
      finalLength: finalText.length,
      preview: finalText.substring(0, 300)
    });
    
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

    console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size} bytes`);

    const fileType = file.type;
    const fileName = file.name.toLowerCase();
    let extractedText = '';

    const arrayBuffer = await file.arrayBuffer();
    
    if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      console.log('Extracting text from PDF...');
      extractedText = await extractTextFromPDF(arrayBuffer);
      
    } else if (fileType.includes('word') || fileType.includes('document') || 
               fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      console.log('Extracting text from Word document...');
      extractedText = await extractTextFromWord(arrayBuffer);
      
    } else {
      throw new Error(`Unsupported file type: ${fileType}. Please upload a PDF or Word document.`);
    }

    // Advanced text cleanup and validation
    extractedText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .replace(/\t+/g, ' ')
      .replace(/[^\w\sÀ-ÿ@.,:;!?\-()]/g, ' ')
      .trim();

    console.log('Final extracted text length:', extractedText.length);
    console.log('Final extracted text preview:', extractedText.substring(0, 800));
    
    // Enhanced validation
    if (extractedText.length < 20) {
      throw new Error('Extraction insuffisante. Le document semble vide ou corrompu.');
    }
    
    const wordCount = extractedText.split(/\s+/).filter(word => word.length > 1).length;
    const readableWords = extractedText.split(/\s+/).filter(word => 
      word.length > 2 && /[a-zA-ZÀ-ÿ]/.test(word)
    ).length;
    
    console.log('Text analysis:', { 
      totalWords: wordCount, 
      readableWords: readableWords,
      readabilityRatio: wordCount > 0 ? readableWords / wordCount : 0
    });
    
    if (wordCount < 10) {
      throw new Error('Le document contient très peu de texte lisible. Vérifiez que votre CV n\'est pas une image scannée.');
    }
    
    // Réduire le seuil de lisibilité car l'extraction PDF peut contenir du bruit
    if (wordCount > 0 && readableWords / wordCount < 0.15) {
      throw new Error('Le texte extrait semble contenir beaucoup de caractères non lisibles. Le document pourrait être corrompu.');
    }

    return new Response(
      JSON.stringify({ 
        text: extractedText.substring(0, 15000), // Increased limit for better analysis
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
