import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple PDF text extraction function
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  const decoder = new TextDecoder('utf-8');
  
  // Look for text objects in PDF structure
  const pdfString = decoder.decode(uint8Array);
  
  // Extract text between parentheses or angle brackets (basic PDF text extraction)
  const textMatches = pdfString.match(/\((.*?)\)/g) || [];
  const angleMatches = pdfString.match(/<(.*?)>/g) || [];
  
  let extractedText = '';
  
  // Process parentheses matches
  textMatches.forEach(match => {
    const text = match.slice(1, -1); // Remove parentheses
    if (text.length > 1 && /[a-zA-Z]/.test(text)) {
      extractedText += text + ' ';
    }
  });
  
  // Process angle bracket matches
  angleMatches.forEach(match => {
    const text = match.slice(1, -1); // Remove angle brackets
    if (text.length > 1 && /[a-zA-Z]/.test(text)) {
      extractedText += text + ' ';
    }
  });
  
  // If no text found with above method, try stream extraction
  if (extractedText.trim().length < 10) {
    const streamRegex = /stream\s*(.*?)\s*endstream/gs;
    const streamMatches = pdfString.match(streamRegex) || [];
    
    streamMatches.forEach(stream => {
      const streamContent = stream.replace(/^stream\s*/, '').replace(/\s*endstream$/, '');
      // Extract readable characters
      const readableText = streamContent.replace(/[^\x20-\x7E\n\r]/g, '').trim();
      if (readableText.length > 5) {
        extractedText += readableText + ' ';
      }
    });
  }
  
  return extractedText.trim();
}

// Extract text from Word documents
async function extractTextFromWord(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);
  const decoder = new TextDecoder('utf-8', { ignoreBOM: true });
  
  try {
    const docString = decoder.decode(uint8Array);
    
    // For .docx files (which are ZIP archives), look for document.xml content
    if (docString.includes('PK')) {
      // This is a ZIP file (.docx)
      // Extract readable text patterns
      const textRegex = /<w:t[^>]*>(.*?)<\/w:t>/g;
      const matches = docString.match(textRegex) || [];
      
      let extractedText = '';
      matches.forEach(match => {
        const text = match.replace(/<[^>]*>/g, '');
        if (text.trim().length > 0) {
          extractedText += text + ' ';
        }
      });
      
      return extractedText.trim();
    } else {
      // For .doc files, extract readable characters
      return docString.replace(/[^\x20-\x7E\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
    }
  } catch (error) {
    console.error('Error extracting Word document:', error);
    throw new Error('Unable to extract text from Word document');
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
      .trim();

    console.log('Extracted text length:', extractedText.length);

    return new Response(
      JSON.stringify({ 
        text: extractedText.substring(0, 10000), // Limit to 10k chars for API efficiency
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
