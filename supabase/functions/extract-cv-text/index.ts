import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Improved PDF text extraction function
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  
  console.log('PDF extraction - File size:', uint8Array.length);
  
  // Try to decode as UTF-8 first
  let pdfString: string;
  try {
    pdfString = new TextDecoder('utf-8').decode(uint8Array);
  } catch (error) {
    console.log('UTF-8 decode failed, trying latin1');
    pdfString = new TextDecoder('latin1').decode(uint8Array);
  }
  
  console.log('PDF string length:', pdfString.length);
  console.log('PDF starts with:', pdfString.substring(0, 100));
  
  let extractedText = '';
  
  // Method 1: Extract text from BT/ET blocks (PostScript text blocks)
  const btEtRegex = /BT\s+(.*?)\s+ET/gs;
  const btEtMatches = pdfString.match(btEtRegex) || [];
  console.log('Found BT/ET blocks:', btEtMatches.length);
  
  btEtMatches.forEach(block => {
    // Look for Tj commands (show text)
    const tjMatches = block.match(/\((.*?)\)\s*Tj/g) || [];
    tjMatches.forEach(match => {
      const text = match.match(/\((.*?)\)/)?.[1];
      if (text && text.length > 0) {
        // Clean escape sequences
        const cleanText = text
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\\\/g, '\\')
          .replace(/\\(.)/g, '$1');
        extractedText += cleanText + ' ';
      }
    });
    
    // Look for TJ commands (show text array)
    const tjArrayMatches = block.match(/\[(.*?)\]\s*TJ/g) || [];
    tjArrayMatches.forEach(match => {
      const content = match.match(/\[(.*?)\]/)?.[1];
      if (content) {
        const strings = content.match(/\((.*?)\)/g) || [];
        strings.forEach(str => {
          const text = str.slice(1, -1);
          if (text.length > 0) {
            extractedText += text + ' ';
          }
        });
      }
    });
  });
  
  // Method 2: Extract from stream objects if BT/ET method didn't work
  if (extractedText.trim().length < 20) {
    console.log('BT/ET extraction insufficient, trying stream method');
    
    const streamRegex = /stream\s*(.*?)\s*endstream/gs;
    const streamMatches = pdfString.match(streamRegex) || [];
    console.log('Found streams:', streamMatches.length);
    
    streamMatches.forEach((stream, index) => {
      const streamContent = stream.replace(/^stream\s*/, '').replace(/\s*endstream$/, '');
      
      // Look for text patterns in the stream
      const textPatterns = [
        /\((.*?)\)/g,  // Parentheses enclosed text
        /\[(.*?)\]/g,  // Bracket enclosed text
        /<([0-9A-Fa-f\s]+)>/g  // Hex encoded text
      ];
      
      textPatterns.forEach(pattern => {
        const matches = streamContent.match(pattern) || [];
        matches.forEach(match => {
          let text = match.slice(1, -1);
          
          // If it looks like hex, try to decode it
          if (match.startsWith('<') && /^[0-9A-Fa-f\s]+$/.test(text)) {
            try {
              const hex = text.replace(/\s/g, '');
              const bytes = [];
              for (let i = 0; i < hex.length; i += 2) {
                bytes.push(parseInt(hex.substr(i, 2), 16));
              }
              text = new TextDecoder('utf-8').decode(new Uint8Array(bytes));
            } catch (e) {
              // Keep original text if hex decode fails
            }
          }
          
          if (text.length > 1 && /[a-zA-ZÀ-ÿ]/.test(text)) {
            extractedText += text + ' ';
          }
        });
      });
    });
  }
  
  // Method 3: Fallback - extract readable characters
  if (extractedText.trim().length < 20) {
    console.log('Stream extraction insufficient, using fallback method');
    
    // Extract all printable ASCII and common accented characters
    const readableChars = pdfString.match(/[a-zA-ZÀ-ÿ0-9\s\.,;:!?\-@()]+/g) || [];
    const potentialText = readableChars
      .filter(chunk => chunk.length > 2 && /[a-zA-ZÀ-ÿ]/.test(chunk))
      .join(' ');
    
    if (potentialText.length > extractedText.length) {
      extractedText = potentialText;
    }
  }
  
  const finalText = extractedText.trim();
  console.log('PDF extraction result length:', finalText.length);
  console.log('PDF extraction preview:', finalText.substring(0, 200));
  
  return finalText;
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
