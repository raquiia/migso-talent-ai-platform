import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Robust PDF text extraction using proper PDF parsing
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  
  console.log('PDF extraction - File size:', uint8Array.length);
  
  try {
    // Convert to string for parsing
    let pdfString = new TextDecoder('latin1').decode(uint8Array);
    console.log('PDF string length:', pdfString.length);
    
    let extractedText = '';
    const textSegments: string[] = [];
    
    // Strategy 1: Extract from uncompressed streams (most common in modern PDFs)
    const streamRegex = /stream\s*\n([\s\S]*?)\nendstream/g;
    let streamMatch;
    
    while ((streamMatch = streamRegex.exec(pdfString)) !== null) {
      const streamContent = streamMatch[1];
      
      // Check if stream is not compressed (no /FlateDecode)
      if (!streamContent.includes('/FlateDecode')) {
        // Extract text commands: (text)Tj and [(text)]TJ
        const textRegex = /\(([^)]*)\)\s*Tj|BT\s+[^(]*\(([^)]*)\)|Td\s+\(([^)]*)\)/g;
        let textMatch;
        
        while ((textMatch = textRegex.exec(streamContent)) !== null) {
          const text = textMatch[1] || textMatch[2] || textMatch[3];
          if (text && text.length > 0) {
            // Decode PDF text encoding
            const cleanText = text
              .replace(/\\n/g, '\n')
              .replace(/\\r/g, '\r') 
              .replace(/\\t/g, ' ')
              .replace(/\\\\/g, '\\')
              .replace(/\\(.)/g, '$1')
              .trim();
            
            if (cleanText.length > 0 && /[a-zA-ZÀ-ÿ0-9@.]/.test(cleanText)) {
              textSegments.push(cleanText);
            }
          }
        }
      }
    }
    
    // Strategy 2: Look for readable text in the raw PDF content
    if (textSegments.length === 0) {
      console.log('No text streams found, trying content extraction');
      
      // Extract email addresses
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const emails = pdfString.match(emailRegex) || [];
      textSegments.push(...emails);
      
      // Extract phone numbers  
      const phoneRegex = /(?:\+33|0)[1-9](?:[.\s-]?\d{2}){4}/g;
      const phones = pdfString.match(phoneRegex) || [];
      textSegments.push(...phones);
      
      // Extract words and names (avoiding PDF metadata)
      const wordRegex = /(?:^|[^a-zA-ZÀ-ÿ])([A-ZÀ-ÿ][a-zà-ÿ]{2,}(?:\s+[A-ZÀ-ÿ][a-zà-ÿ]{2,})*)/g;
      let wordMatch;
      
      while ((wordMatch = wordRegex.exec(pdfString)) !== null) {
        const word = wordMatch[1];
        
        // Skip PDF-specific terms
        if (!word.match(/^(Font|Encoding|Object|Stream|Content|Metadata|Type|Length|Filter|Root|Info|Catalog|Page|MediaBox|Resources|ProcSet|ExtGState|XObject|Transparency|StructParents|StructTreeRoot|Marked|ViewerPreferences|DisplayDocTitle|CreationDate|Producer|Creator|Subject|Title|Author|Keywords|WinAnsiEncoding|FontDescriptor|ItalicAngle|FontWeight|BitsPerComponent|Interpolate|FlateDecode|CIDFontType|CIDToGIDMap|CIDSystemInfo|Supplement|DescendantFonts|CourierNewPSMT|ListNumbering)$/i)) {
          textSegments.push(word);
        }
      }
      
      // Extract longer text sequences
      const textRegex = /[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s,.-]{15,}/g;
      const longTexts = pdfString.match(textRegex) || [];
      
      longTexts.forEach(text => {
        const cleanText = text
          .replace(/[^\w\sÀ-ÿ,.-]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        
        if (cleanText.length > 10 && !cleanText.match(/^(Font|Encoding|Object)/i)) {
          textSegments.push(cleanText);
        }
      });
    }
    
    // Strategy 3: Advanced pattern matching for CV-specific content
    if (textSegments.length < 5) {
      console.log('Limited extraction, trying advanced patterns');
      
      // Look for structured CV content patterns
      const cvPatterns = [
        // Names (Capitalized words)
        /(?:^|\s)([A-ZÀ-ÿ]{2,}\s+[A-ZÀ-ÿ]{2,})/g,
        // Companies/positions
        /(?:Entreprise|Company|Société|Poste|Position|Chef|Manager|Directeur|Consultant)\s*:?\s*([A-ZÀ-ÿ][a-zà-ÿ\s]+)/gi,
        // Dates
        /(?:19|20)\d{2}|(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/gi,
        // Skills/technologies
        /(?:Excel|Word|PowerPoint|Project|Jira|Confluence|Agile|Scrum|PMO|SAP|Python|Java|JavaScript)/gi,
        // Education
        /(?:Diplôme|Master|Bachelor|Licence|Formation|École|Université|Institut)\s*:?\s*([A-ZÀ-ÿ][a-zà-ÿ\s]+)/gi
      ];
      
      cvPatterns.forEach(pattern => {
        const matches = pdfString.match(pattern) || [];
        textSegments.push(...matches.map(m => m.trim()));
      });
    }
    
    // Combine and clean up extracted text
    extractedText = textSegments
      .filter(segment => segment && segment.length > 1)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    console.log('PDF extraction completed:', {
      segments: textSegments.length,
      finalLength: extractedText.length,
      preview: extractedText.substring(0, 500)
    });
    
    return extractedText;
    
  } catch (error) {
    console.error('Error in PDF extraction:', error);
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
