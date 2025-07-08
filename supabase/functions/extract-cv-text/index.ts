import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Phase 1: Intelligent pre-extraction cleaning
function cleanPDFBinaryData(rawContent: string): string {
  console.log('Phase 1: Cleaning PDF binary data');
  
  // Remove PDF metadata sections that pollute text extraction
  const metadataPatterns = [
    /\/Type\s+\/[A-Za-z]+/g,
    /\/Font\s+[^>]*>>/g,
    /\/Encoding\s+[^>]*>>/g,
    /\/Resources\s+<<[^>]*>>/g,
    /\/MediaBox\s+\[[^\]]*\]/g,
    /\/ProcSet\s+\[[^\]]*\]/g,
    /\/Length\s+\d+/g,
    /\/Filter\s+\/[A-Za-z]+/g,
    /\/ColorSpace\s+[^>]*>>/g,
    /\/ExtGState\s+[^>]*>>/g,
    /\/XObject\s+[^>]*>>/g,
    // Remove binary data indicators
    /stream[\s\S]*?endstream/g,
    // Remove PDF objects references
    /\d+\s+\d+\s+obj[\s\S]*?endobj/g,
    // Remove PDF trailer and xref
    /xref[\s\S]*?%%EOF/g,
    /trailer[\s\S]*?startxref/g
  ];
  
  let cleaned = rawContent;
  metadataPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, ' ');
  });
  
  // Remove control characters but keep readable ones
  cleaned = cleaned.replace(/[\x00-\x08\x0B-\x1F\x7F-\x9F]/g, ' ');
  
  console.log(`Phase 1 complete: ${rawContent.length} -> ${cleaned.length} chars`);
  return cleaned;
}

// Phase 2: Encoding correction for French characters
function correctEncoding(text: string): string {
  console.log('Phase 2: Correcting encoding');
  
  // Windows-1252 to UTF-8 mapping for French characters
  const encodingMap: Record<string, string> = {
    'Ã ': 'à', 'Ã¡': 'á', 'Ã¢': 'â', 'Ã¤': 'ä', 'Ã§': 'ç',
    'Ã¨': 'è', 'Ã©': 'é', 'Ãª': 'ê', 'Ã«': 'ë', 'Ã¬': 'ì',
    'Ã­': 'í', 'Ã®': 'î', 'Ã¯': 'ï', 'Ã²': 'ò', 'Ã³': 'ó',
    'Ã´': 'ô', 'Ã¶': 'ö', 'Ã¹': 'ù', 'Ãº': 'ú', 'Ã»': 'û',
    'Ã¼': 'ü', 'Ã½': 'ý', 'Ã¿': 'ÿ',
    // Capital letters
    'Ã€': 'À', 'Ã': 'Á', 'Ã‚': 'Â', 'Ã„': 'Ä', 'Ã‡': 'Ç',
    'Ãˆ': 'È', 'Ã‰': 'É', 'ÃŠ': 'Ê', 'Ã‹': 'Ë', 'ÃŒ': 'Ì',
    'Ã': 'Í', 'ÃŽ': 'Î', 'Ã': 'Ï', 'Ã'': 'Ñ', 'Ã'': 'Ò',
    'Ã"': 'Ó', 'Ã"': 'Ô', 'Ã–': 'Ö', 'Ã™': 'Ù', 'Ãš': 'Ú',
    'Ã›': 'Û', 'Ãœ': 'Ü', 'Ã': 'Ý'
  };
  
  let corrected = text;
  Object.entries(encodingMap).forEach(([corrupted, correct]) => {
    corrected = corrected.replaceAll(corrupted, correct);
  });
  
  // Fix common PDF encoding issues
  corrected = corrected
    .replace(/Ã¢â‚¬â„¢/g, "'")
    .replace(/Ã¢â‚¬Å"/g, '"')
    .replace(/Ã¢â‚¬/g, '–')
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"');
  
  console.log('Phase 2 complete: Encoding corrected');
  return corrected;
}

// Phase 3: Targeted extraction by patterns
function extractTargetedContent(text: string): { [key: string]: string[] } {
  console.log('Phase 3: Targeted content extraction');
  
  const extracted = {
    names: [] as string[],
    emails: [] as string[],
    phones: [] as string[],
    companies: [] as string[],
    positions: [] as string[],
    sections: [] as string[],
    skills: [] as string[],
    locations: [] as string[]
  };
  
  // Extract emails (high confidence)
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  extracted.emails = [...new Set((text.match(emailRegex) || []))];
  
  // Extract French phone numbers
  const phoneRegex = /(?:\+33|0)[1-9](?:[.\s-]?\d{2}){4}/g;
  extracted.phones = [...new Set((text.match(phoneRegex) || []))];
  
  // Extract LinkedIn profiles
  const linkedinRegex = /(?:linkedin\.com\/in\/|www\.linkedin\.com\/in\/)[\w-]+/g;
  const linkedinMatches = text.match(linkedinRegex) || [];
  extracted.sections.push(...linkedinMatches);
  
  // Extract French names (common patterns)
  const nameRegex = /\b[A-ZÀÁÂÄÇÈÉÊËÌÍÎÏÑÒÓÔÖÙÚÛÜÝ][a-zàáâäçèéêëìíîïñòóôöùúûüý]{2,}\s+[A-ZÀÁÂÄÇÈÉÊËÌÍÎÏÑÒÓÔÖÙÚÛÜÝ][A-ZÀÁÂÄÇÈÉÊËÌÍÎÏÑÒÓÔÖÙÚÛÜÝ\s]{2,}/g;
  const nameMatches = text.match(nameRegex) || [];
  extracted.names = nameMatches
    .filter(name => !name.match(/^(Microsoft|Adobe|Word|Excel|PowerPoint|LinkedIn|Facebook|Twitter|Instagram|Google)$/i))
    .slice(0, 3); // Limit to first 3 potential names
  
  // Extract common CV sections
  const sectionRegex = /\b(Expérience|Formation|Compétences|Langues|Diplômes|Certifications|Projets|Références|Loisirs|Centres d'intérêt|EXPERIENCE|FORMATION|COMPETENCES|LANGUES|DIPLOMES|CERTIFICATIONS|PROJETS|REFERENCES|LOISIRS)\b/gi;
  extracted.sections.push(...new Set((text.match(sectionRegex) || [])));
  
  // Extract years (experience indicators)
  const yearRegex = /\b(?:19|20)\d{2}\b/g;
  const years = text.match(yearRegex) || [];
  extracted.sections.push(...years.slice(0, 5)); // Limit years
  
  // Extract technical skills
  const skillsRegex = /\b(Excel|Word|PowerPoint|Project|Outlook|Teams|Slack|Jira|Confluence|Agile|Scrum|JavaScript|Python|Java|SQL|HTML|CSS|React|Angular|Vue|Node|PHP|C\+\+|C#|\.NET|Azure|AWS|Docker|Kubernetes|Git|Jenkins|Tableau|Power BI|SAP|Oracle|Salesforce|Adobe|Photoshop|Illustrator|InDesign|AutoCAD|SolidWorks)\b/gi;
  extracted.skills = [...new Set((text.match(skillsRegex) || []))];
  
  // Extract locations (French cities)
  const locationRegex = /\b(Paris|Lyon|Marseille|Toulouse|Nice|Nantes|Strasbourg|Montpellier|Bordeaux|Lille|Rennes|Reims|Le Havre|Saint-Étienne|Toulon|Grenoble|Dijon|Angers|Nîmes|Villeurbanne)\b/gi;
  extracted.locations = [...new Set((text.match(locationRegex) || []))];
  
  console.log('Phase 3 complete:', {
    names: extracted.names.length,
    emails: extracted.emails.length,
    phones: extracted.phones.length,
    skills: extracted.skills.length,
    locations: extracted.locations.length
  });
  
  return extracted;
}

// Phase 4: Post-processing and validation
function postProcessAndValidate(extractedContent: { [key: string]: string[] }): string {
  console.log('Phase 4: Post-processing and validation');
  
  const cleanParts: string[] = [];
  
  // Add names
  if (extractedContent.names.length > 0) {
    cleanParts.push(...extractedContent.names);
  }
  
  // Add contact info
  if (extractedContent.emails.length > 0) {
    cleanParts.push(...extractedContent.emails);
  }
  
  if (extractedContent.phones.length > 0) {
    cleanParts.push(...extractedContent.phones);
  }
  
  // Add locations
  if (extractedContent.locations.length > 0) {
    cleanParts.push(...extractedContent.locations);
  }
  
  // Add sections
  if (extractedContent.sections.length > 0) {
    cleanParts.push(...extractedContent.sections);
  }
  
  // Add skills
  if (extractedContent.skills.length > 0) {
    cleanParts.push(...extractedContent.skills);
  }
  
  // Join all parts with spaces
  const finalText = cleanParts
    .filter(part => part && part.trim().length > 1)
    .map(part => part.trim())
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  console.log('Phase 4 complete:', {
    finalLength: finalText.length,
    wordCount: finalText.split(' ').length,
    preview: finalText.substring(0, 200)
  });
  
  return finalText;
}

// Main PDF extraction function using 4-phase approach
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  console.log('Starting 4-phase PDF extraction:', arrayBuffer.byteLength, 'bytes');
  
  try {
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Try UTF-8 first, then latin1 as fallback
    let rawContent: string;
    try {
      rawContent = new TextDecoder('utf-8').decode(uint8Array);
    } catch {
      rawContent = new TextDecoder('latin1').decode(uint8Array);
    }
    
    // Validate PDF header
    if (!rawContent.startsWith('%PDF-')) {
      throw new Error('Invalid PDF format');
    }
    
    // Phase 1: Clean binary data and metadata
    const cleanedContent = cleanPDFBinaryData(rawContent);
    
    // Phase 2: Correct encoding issues
    const encodingCorrected = correctEncoding(cleanedContent);
    
    // Phase 3: Extract targeted content
    const extractedContent = extractTargetedContent(encodingCorrected);
    
    // Phase 4: Post-process and validate
    const finalText = postProcessAndValidate(extractedContent);
    
    if (finalText.length < 10) {
      throw new Error('Insufficient meaningful content extracted from PDF');
    }
    
    console.log('4-phase extraction completed successfully');
    return finalText;
    
  } catch (error) {
    console.error('4-phase PDF extraction failed:', error);
    throw error;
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
