import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Enhanced PDF text extraction with multiple strategies
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  
  console.log('PDF extraction - File size:', uint8Array.length);
  
  // Convert to string with multiple encoding attempts
  let pdfString: string;
  try {
    pdfString = new TextDecoder('utf-8').decode(uint8Array);
  } catch (error) {
    console.log('UTF-8 decode failed, trying latin1');
    pdfString = new TextDecoder('latin1').decode(uint8Array);
  }
  
  console.log('PDF string length:', pdfString.length);
  console.log('PDF preview:', pdfString.substring(0, 200));
  
  let extractedText = '';
  const textSegments: string[] = [];
  
  // Strategy 1: Extract from text content streams with proper ordering
  const objRegex = /(\d+)\s+\d+\s+obj[\s\S]*?endobj/g;
  const objects = pdfString.match(objRegex) || [];
  console.log('Found PDF objects:', objects.length);
  
  objects.forEach(obj => {
    // Look for text content in objects
    const streamMatches = obj.match(/stream\s*([\s\S]*?)\s*endstream/g) || [];
    
    streamMatches.forEach(stream => {
      const content = stream.replace(/^stream\s*/, '').replace(/\s*endstream$/, '');
      
      // Extract text from Tj and TJ operators with position tracking
      const textCommands = [
        /\(((?:[^()\\]|\\.|\\(?:[0-7]{1,3}|.))*?)\)\s*Tj/g,
        /\[((?:[^\[\]()\\]|\([^)]*\)|\\.|\\(?:[0-7]{1,3}|.))*?)\]\s*TJ/g
      ];
      
      textCommands.forEach(regex => {
        let match;
        while ((match = regex.exec(content)) !== null) {
          let text = match[1];
          
          if (text.includes('(') && text.includes(')')) {
            // Handle TJ array format
            const strings = text.match(/\(([^)]*)\)/g) || [];
            text = strings.map(s => s.slice(1, -1)).join('');
          }
          
          // Clean up text
          text = text
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\\\/g, '\\')
            .replace(/\\(.)/g, '$1')
            .trim();
          
          if (text.length > 0 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            textSegments.push(text);
          }
        }
      });
    });
  });
  
  // Strategy 2: Extract from uncompressed text patterns
  if (textSegments.length === 0) {
    console.log('No structured text found, trying pattern extraction');
    
    // Look for readable text patterns throughout the PDF
    const patterns = [
      /(?:^|\s)([A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜŸÇ][a-zàâäéèêëïîôöùûüÿç]+(?:\s+[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜŸÇa-zàâäéèêëïîôöùûüÿç]+)*)/gm,
      /([a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s]{10,})/g,
      /([A-Za-zÀ-ÿ0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
      /(\+?[0-9\s\-\.]{8,})/g
    ];
    
    patterns.forEach(pattern => {
      const matches = pdfString.match(pattern) || [];
      matches.forEach(match => {
        const cleanMatch = match.trim();
        if (cleanMatch.length > 2 && /[a-zA-ZÀ-ÿ]/.test(cleanMatch)) {
          textSegments.push(cleanMatch);
        }
      });
    });
  }
  
  // Strategy 3: Fallback to character-level extraction
  if (textSegments.length === 0) {
    console.log('No patterns found, using character extraction');
    
    const cleanText = pdfString
      .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ')
      .replace(/[^\x20-\x7E\u00C0-\u017F\u0100-\u024F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    const words = cleanText.split(/\s+/)
      .filter(word => word.length > 2 && /[a-zA-ZÀ-ÿ]/.test(word));
    
    textSegments.push(...words);
  }
  
  // Combine and clean up extracted text
  extractedText = textSegments
    .filter(segment => segment.length > 1)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  console.log('PDF extraction completed:', {
    segments: textSegments.length,
    finalLength: extractedText.length,
    preview: extractedText.substring(0, 300)
  });
  
  return extractedText;
}

// Extract text from Word documents
async function extractTextFromWord(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  
  console.log('Word extraction - File size:', uint8Array.length);
  
  try {
    // Try different encodings
    let docString: string;
    try {
      docString = new TextDecoder('utf-8', { ignoreBOM: true }).decode(uint8Array);
    } catch (error) {
      console.log('UTF-8 decode failed for Word doc, trying latin1');
      docString = new TextDecoder('latin1').decode(uint8Array);
    }
    
    console.log('Word doc string length:', docString.length);
    console.log('Word doc starts with:', docString.substring(0, 100));
    
    // For .docx files (which are ZIP archives), look for document.xml content
    if (docString.includes('PK') || docString.includes('word/document.xml')) {
      console.log('Processing as DOCX (ZIP) file');
      
      // Extract readable text patterns for DOCX
      const textPatterns = [
        /<w:t[^>]*>(.*?)<\/w:t>/g,  // Word text elements
        /<t[^>]*>(.*?)<\/t>/g,      // Alternate text elements
        />\s*([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s\.,;:!?\-@()0-9]{10,})\s*</g  // Text between tags
      ];
      
      let extractedText = '';
      textPatterns.forEach(pattern => {
        const matches = docString.match(pattern) || [];
        console.log(`Found ${matches.length} matches for pattern`);
        
        matches.forEach(match => {
          const text = match.replace(/<[^>]*>/g, '').trim();
          if (text.length > 2 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            extractedText += text + ' ';
          }
        });
      });
      
      // If still not enough text, extract any readable sequences
      if (extractedText.trim().length < 50) {
        console.log('XML extraction insufficient, trying general text extraction');
        const readableText = docString.match(/[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s\.,;:!?\-@()0-9]{5,}/g) || [];
        extractedText = readableText
          .filter(text => text.length > 10)
          .join(' ');
      }
      
      console.log('DOCX extraction result length:', extractedText.length);
      return extractedText.trim();
      
    } else {
      console.log('Processing as DOC (binary) file');
      
      // For .doc files, extract readable text more intelligently
      // Remove most non-printable characters but keep accented ones
      const cleanedText = docString
        .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ')  // Remove control characters
        .replace(/[^\x20-\x7E\u00C0-\u017F\u0100-\u024F]/g, ' ')  // Keep basic Latin and extensions
        .replace(/\s+/g, ' ')  // Normalize whitespace
        .trim();
      
      // Extract meaningful text sequences
      const meaningfulText = cleanedText.match(/[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s\.,;:!?\-@()0-9]{10,}/g) || [];
      const result = meaningfulText.join(' ').trim();
      
      console.log('DOC extraction result length:', result.length);
      return result;
    }
  } catch (error) {
    console.error('Error extracting Word document:', error);
    throw new Error(`Unable to extract text from Word document: ${error.message}`);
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

    // Clean up the extracted text
    extractedText = extractedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .replace(/\t+/g, ' ')
      .trim();

    console.log('Final extracted text length:', extractedText.length);
    console.log('Final extracted text preview:', extractedText.substring(0, 500));
    
    // Validate that we have meaningful text
    if (extractedText.length < 10) {
      throw new Error('Insufficient text extracted from document. Please ensure your CV contains readable text.');
    }
    
    const wordCount = extractedText.split(/\s+/).length;
    console.log('Word count:', wordCount);
    
    if (wordCount < 10) {
      throw new Error('Document appears to contain very little text. Please check that your CV is not corrupted or image-only.');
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
