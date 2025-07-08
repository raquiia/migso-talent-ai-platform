import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Advanced PDF text extraction with proper PDF parsing
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('PDF extraction - File size:', arrayBuffer.byteLength);
  
  try {
    // Primary method: proper PDF structure parsing
    return await extractTextFromPDFStructured(arrayBuffer);
    
  } catch (error) {
    console.error('Structured PDF extraction failed, using pattern fallback:', error);
    
    // Fallback: intelligent pattern-based extraction
    return await extractTextFromPDFPatterns(arrayBuffer);
  }
}

// Structured PDF parsing - extracts text from real PDF objects and streams
async function extractTextFromPDFStructured(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  console.log('Structured PDF extraction - File size:', uint8Array.length);
  
  try {
    // Parse as latin1 to preserve all bytes
    const pdfContent = new TextDecoder('latin1').decode(uint8Array);
    
    // Validate PDF header
    if (!pdfContent.startsWith('%PDF-')) {
      throw new Error('Invalid PDF format');
    }
    
    const textSegments: string[] = [];
    
    // Step 1: Find and parse PDF objects containing text streams
    const objectRegex = /(\d+)\s+\d+\s+obj\s*<<(.+?)>>\s*stream\s*(.*?)\s*endstream/gs;
    let objectMatch;
    
    while ((objectMatch = objectRegex.exec(pdfContent)) !== null) {
      const objNum = objectMatch[1];
      const objDict = objectMatch[2];
      const streamData = objectMatch[3];
      
      console.log(`Processing PDF object ${objNum}, stream length: ${streamData.length}`);
      
      // Check if this is a text-containing object
      if (objDict.includes('/Type') && (objDict.includes('/Page') || objDict.includes('/Contents'))) {
        try {
          // Try to decompress if it's FlateDecode encoded
          let decodedStream = streamData;
          if (objDict.includes('/FlateDecode') || objDict.includes('/Fl')) {
            decodedStream = await decompressFlateDecodeStream(streamData);
          }
          
          // Extract text operators from the stream
          const extractedText = extractTextFromPDFStream(decodedStream);
          if (extractedText.length > 0) {
            textSegments.push(extractedText);
          }
        } catch (error) {
          console.log(`Failed to process object ${objNum}:`, error.message);
        }
      }
    }
    
    // Step 2: Extract text from literal strings in parentheses
    const literalStringRegex = /\(([^)]{3,100})\)/g;
    let stringMatch;
    
    while ((stringMatch = literalStringRegex.exec(pdfContent)) !== null) {
      const text = stringMatch[1];
      if (isReadableText(text) && !isPDFMetadata(text)) {
        textSegments.push(text);
      }
    }
    
    // Step 3: Extract text from hexadecimal strings
    const hexStringRegex = /<([0-9A-Fa-f]{6,})>/g;
    let hexMatch;
    
    while ((hexMatch = hexStringRegex.exec(pdfContent)) !== null) {
      try {
        const hexText = hexMatch[1];
        const decodedText = hexToText(hexText);
        if (isReadableText(decodedText)) {
          textSegments.push(decodedText);
        }
      } catch (error) {
        // Skip invalid hex strings
      }
    }
    
    // Combine all extracted text
    const combinedText = textSegments
      .filter(segment => segment && segment.length > 2)
      .filter((segment, index, array) => array.indexOf(segment) === index) // Remove duplicates
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    console.log('Structured PDF extraction completed:', {
      objects: textSegments.length,
      finalLength: combinedText.length,
      preview: combinedText.substring(0, 300)
    });
    
    if (combinedText.length < 50) {
      throw new Error('Insufficient text extracted from PDF structure');
    }
    
    return combinedText;
    
  } catch (error) {
    console.error('Structured PDF extraction failed:', error);
    throw error;
  }
}

// Extract text operators from PDF content stream
function extractTextFromPDFStream(streamContent: string): string {
  const textSegments: string[] = [];
  
  // Extract text between BT (Begin Text) and ET (End Text) operators
  const textBlockRegex = /BT\s*(.*?)\s*ET/gs;
  let blockMatch;
  
  while ((blockMatch = textBlockRegex.exec(streamContent)) !== null) {
    const textBlock = blockMatch[1];
    
    // Extract text from Tj and TJ operators
    const tjRegex = /\((.*?)\)\s*Tj/g;
    const arrayTjRegex = /\[(.*?)\]\s*TJ/g;
    
    let tjMatch;
    while ((tjMatch = tjRegex.exec(textBlock)) !== null) {
      const text = tjMatch[1];
      if (isReadableText(text)) {
        textSegments.push(text);
      }
    }
    
    while ((tjMatch = arrayTjRegex.exec(textBlock)) !== null) {
      const arrayContent = tjMatch[1];
      // Extract strings from array format
      const stringRegex = /\(([^)]+)\)/g;
      let stringMatch;
      while ((stringMatch = stringRegex.exec(arrayContent)) !== null) {
        const text = stringMatch[1];
        if (isReadableText(text)) {
          textSegments.push(text);
        }
      }
    }
  }
  
  return textSegments.join(' ');
}

// Decompress FlateDecode/zlib compressed streams
async function decompressFlateDecodeStream(compressedData: string): Promise<string> {
  try {
    // Convert string to Uint8Array
    const bytes = new Uint8Array(compressedData.length);
    for (let i = 0; i < compressedData.length; i++) {
      bytes[i] = compressedData.charCodeAt(i) & 0xFF;
    }
    
    // Use native Deno decompression
    const decompressed = new Uint8Array(await new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(bytes);
          controller.close();
        }
      }).pipeThrough(new DecompressionStream('deflate-raw'))
    ).arrayBuffer());
    
    return new TextDecoder('latin1').decode(decompressed);
  } catch (error) {
    console.log('FlateDecode decompression failed:', error.message);
    return compressedData; // Return original if decompression fails
  }
}

// Convert hex string to readable text
function hexToText(hexString: string): string {
  let result = '';
  for (let i = 0; i < hexString.length; i += 2) {
    const hex = hexString.substr(i, 2);
    const charCode = parseInt(hex, 16);
    if (charCode >= 32 && charCode <= 126) { // Printable ASCII range
      result += String.fromCharCode(charCode);
    }
  }
  return result;
}

// Check if text is PDF metadata that should be filtered out
function isPDFMetadata(text: string): boolean {
  const metadataKeywords = [
    'Font', 'Encoding', 'Object', 'Stream', 'Content', 'Metadata', 'Type', 'Length', 
    'Filter', 'Root', 'Info', 'Catalog', 'Page', 'MediaBox', 'Resources', 'ProcSet',
    'ExtGState', 'XObject', 'Transparency', 'Creator', 'Producer', 'Title', 'Subject',
    'Author', 'Keywords', 'WinAnsiEncoding', 'FontDescriptor', 'ItalicAngle', 'FontWeight',
    'BitsPerComponent', 'Interpolate', 'FlateDecode', 'CIDFontType'
  ];
  
  return metadataKeywords.some(keyword => 
    text.toLowerCase().includes(keyword.toLowerCase())
  );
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

// Intelligent pattern-based PDF text extraction (fallback method)
async function extractTextFromPDFPatterns(arrayBuffer: ArrayBuffer): Promise<string> {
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
