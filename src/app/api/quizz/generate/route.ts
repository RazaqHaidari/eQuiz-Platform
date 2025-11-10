import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai"; // ✅ Correct Gemini API Import
// import { HumanMessage } from "@langchain/core/messages"; // ❌ No longer needed for Gemini SDK call
import { PDFLoader } from "langchain/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
// import { JsonOutputFunctionsParser } from "langchain/output_parsers"; // ❌ No longer needed

import saveQuizz from "./saveToDb";

// Set a higher max duration for Next.js API Routes for long-running AI tasks
export const config = {
  maxDuration: 300, // 5 minutes
};

// Define the JSON schema for the quiz output using Gemini's Type constants
const quizSchema = {
  type: Type.OBJECT,
  properties: {
    quizz: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "A catchy, short name for the quiz." },
        description: { type: Type.STRING, description: "A one-sentence description of the quiz." },
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionText: { type: Type.STRING },
              answers: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    answerText: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN },
                  },
                  required: ["answerText", "isCorrect"],
                },
                description: "An array of 4 possible answers, with exactly one having isCorrect: true.",
              },
            },
            required: ["questionText", "answers"],
          },
          description: "An array of 10 to 15 quiz questions based on the document.",
        },
      },
      required: ["name", "description", "questions"],
    },
  },
  required: ["quizz"],
};

export async function POST(req: NextRequest) {
  const body = await req.formData();
  const document = body.get("pdf") as Blob | null;

  if (!document) {
    return NextResponse.json(
      { error: "No PDF file provided." },
      { status: 400 }
    );
  }

  // ⚠️ IMPORTANT: Check for the new GEMINI_API_KEY
  if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is not set in environment variables.");
    return NextResponse.json(
      { error: "Gemini API key not provided. Please set GEMINI_API_KEY." },
      { status: 500 }
    );
  }

  // Initialize the Gemini AI client
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); 

  try {
    // 1. Load the PDF
    const pdfLoader = new PDFLoader(document, { parsedItemSeparator: " " });
    const docs = await pdfLoader.load();

    if (docs.length === 0) {
      return NextResponse.json(
        { error: "Could not extract any text from the PDF. It may be image-only." },
        { status: 400 }
      );
    }

    // 2. Split the documents into manageable chunks
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 4000, 
      chunkOverlap: 200, 
      separators: ["\n\n", "\n", " ", ""],
    });

    const splitDocs = await textSplitter.splitDocuments(docs);
    
    // 3. Prepare Document Context (same chunking logic)
    const contextLimit = 3;
    const documentContext = splitDocs
      .slice(0, contextLimit)
      .map(doc => doc.pageContent)
      .filter(content => content.length > 0)
      .join("\n\n-- NEW CONTEXT CHUNK --\n\n");
    
    if (splitDocs.length > contextLimit) {
      console.warn(`Document was too large (${splitDocs.length} chunks). Using only the first ${contextLimit} chunks for context.`);
    }

    if (documentContext.length < 50) {
      return NextResponse.json(
        { error: "Extracted text is too short to generate a meaningful quiz." },
        { status: 400 }
      );
    }
    
    // --- Gemini Model Call Setup ---
    const prompt =
      "Analyze the text provided below and generate a comprehensive quiz. The quiz must contain 10 to 15 multiple-choice questions. Ensure each question has 4 distinct answers, with *exactly one* marked as correct. Use only the provided text as the source for all questions and answers.";
    
    const fullMessageContent = `${prompt}\n\n--- DOCUMENT CONTEXT START ---\n\n${documentContext}\n\n--- DOCUMENT CONTEXT END ---`;

    // 4. Call the Gemini API for Structured Output
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", // Excellent for structured JSON and speed
        contents: fullMessageContent,
        config: {
            responseMimeType: "application/json",
            responseSchema: quizSchema, // Use the defined schema for forced JSON
            temperature: 0.3, 
        },
    });

    // 5. Parse the JSON result
    // Ensure response.text is defined before parsing
    if (!response.text) {
      throw new Error("Empty response from Gemini: response.text is undefined");
    }
    const result = JSON.parse(response.text);
    
    // CRITICAL: Log the result to confirm structure
    console.log("Successfully generated quiz JSON with Gemini:", JSON.stringify(result, null, 2));

    // 6. Save and return the Quizz ID
    // Note: The structure returned is { quizz: {...} }, so we pass result.quizz
    const { quizzId } = await saveQuizz(result.quizz);

    return NextResponse.json({ quizzId }, { status: 200 });

  } catch (e: any) {
    // CRITICAL: Log the actual AI or database error for server-side debugging
    console.error("Quiz Generation Failed with Gemini:", e.message, e.stack); 
    
    // Return a user-friendly error
    return NextResponse.json(
      { error: `Quiz generation failed with Gemini. Details: ${e.message}` },
      { status: 500 }
    );
  }
}