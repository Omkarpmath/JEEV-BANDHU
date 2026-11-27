const { generateEmbedding, findSimilarChunks } = require('./embeddingService');
const { generateText } = require('./geminiService');

/**
 * Build a context-aware prompt for RAG
 * @param {string} question - User's question
 * @param {Array<{text: string}>} relevantChunks - Most relevant text chunks
 * @returns {string} Formatted prompt
 */
function buildRAGPrompt(question, relevantChunks) {
  const context = relevantChunks
    .map((chunk, idx) => `[Context ${idx + 1}]\n${chunk.text}`)
    .join('\n\n');

  const prompt = `You are a helpful AI assistant specialized in livestock health and veterinary care. Use the provided context to answer the user's question accurately and concisely.

Context from documents:
${context}

User Question: ${question}

Instructions:
- Answer based ONLY on the information provided in the context above
- If the context doesn't contain enough information to answer the question, say so clearly
- Be specific and cite relevant details from the context
- Keep your answer clear and practical for farmers
- If discussing medications or treatments, emphasize consulting a veterinarian for specific cases

Answer:`;

  return prompt;
}

/**
 * Generate answer using RAG (Retrieval Augmented Generation)
 * @param {string} question - User's question
 * @param {Array<object>} allChunks - All available chunks with embeddings
 * @param {number} topK - Number of chunks to retrieve
 * @returns {Promise<{answer: string, sources: Array}>} Generated answer and source chunks
 */
async function generateRAGAnswer(question, allChunks, topK = 3) {
  try {
    console.log('🔍 Processing question:', question);

    // Step 1: Generate embedding for the question
    console.log('🔢 Generating question embedding...');
    const questionEmbedding = await generateEmbedding(question);

    // Step 2: Find most relevant chunks
    console.log('🎯 Finding relevant context...');
    const similarChunks = findSimilarChunks(questionEmbedding, allChunks, topK);

    if (similarChunks.length === 0) {
      return {
        answer: "I don't have enough information in the uploaded documents to answer this question. Please make sure you've uploaded relevant documents.",
        sources: []
      };
    }

    console.log(`✅ Found ${similarChunks.length} relevant chunks (similarity scores: ${similarChunks.map(s => s.similarity.toFixed(3)).join(', ')})`);

    // Step 3: Build prompt with context
    const contextText = similarChunks.map((item, index) => `[Context ${index + 1}]\n${item.chunk.text}`).join('\n\n');
    console.log('🤖 Generating answer with Gemini...');
    const answer = await generateText({
      systemInstruction: 'You are a helpful AI assistant specialized in livestock health and veterinary care. Base medical guidance on the supplied context. State clearly when it is insufficient. Keep advice practical and recommend a veterinarian for individual diagnosis or treatment.',
      prompt: `Context from documents:\n${contextText}\n\nUser question: ${question}\n\nAnswer specifically using the relevant facts in this context.`,
      maxOutputTokens: 650
    });

    console.log('✅ Answer generated successfully');

    // Return answer with source information
    return {
      answer,
      sources: similarChunks.map(s => ({
        text: s.chunk.text.substring(0, 200) + '...',
        similarity: s.similarity,
        chunkId: s.chunk._id
      }))
    };

  } catch (error) {
    console.error('❌ Error generating RAG answer:', error);
    throw new Error('Failed to generate answer: ' + error.message);
  }
}

/**
 * Stream answer generation (for real-time responses)
 * Note: This is a simplified version - actual streaming requires more complex setup
 * @param {string} question - User's question
 * @param {Array<object>} allChunks - All available chunks with embeddings
 * @param {number} topK - Number of chunks to retrieve
 * @returns {Promise<AsyncGenerator>} Stream of answer tokens
 */
async function* streamRAGAnswer(question, allChunks, topK = 3) {
  try {
    // Generate embedding and find relevant chunks
    const questionEmbedding = await generateEmbedding(question);
    const similarChunks = findSimilarChunks(questionEmbedding, allChunks, topK);

    if (similarChunks.length === 0) {
      yield "I don't have enough information to answer this question.";
      return;
    }

    // Yield the complete Gemini response; the browser consumes this helper as a single result.
    const result = await generateRAGAnswer(question, allChunks, topK);
    yield result.answer;

  } catch (error) {
    yield `Error: ${error.message}`;
  }
}

/**
 * Diagnose disease based on symptoms using RAG
 * @param {Array<string>} symptoms - Array of symptom descriptions
 * @param {Array<object>} allChunks - All available chunks with embeddings
 * @returns {Promise<{disease: string, confidence: string, explanation: string, treatment: string}>}
 */
async function diagnoseDiseaseFromSymptoms(symptoms, allChunks) {
  try {
    if (!Array.isArray(symptoms) || symptoms.length === 0) throw new Error('At least one symptom is required');
    console.log('🔍 Diagnosing disease from symptoms:', symptoms);

    // Build diagnostic question
    const symptomList = symptoms.map(s => `- ${s}`).join('\n');
    const diagnosticQuery = `A cattle is showing these symptoms:\n${symptomList}\n\nWhat disease does it likely have?`;

    // Step 1: Generate embedding for the diagnostic query
    console.log('🔢 Generating query embedding...');
    const queryEmbedding = await generateEmbedding(diagnosticQuery);

    // Step 2: Find most relevant chunks
    console.log('🎯 Finding relevant medical knowledge...');
    const similarChunks = findSimilarChunks(queryEmbedding, allChunks, 5); // Get top 5 chunks

    if (similarChunks.length === 0) {
      throw new Error('No relevant veterinary references were found for these symptoms.');
    }

    console.log(`✅ Found ${similarChunks.length} relevant knowledge chunks`);

    // Step 3: Build specialized diagnostic prompt
    const context = similarChunks
      .map((chunk, idx) => `[Medical Reference ${idx + 1}]\n${chunk.chunk.text}`)
      .join('\n\n');

    // Send this case and retrieved evidence to Gemini.
    const response = await generateText({
      systemInstruction: 'You are a cautious veterinary decision-support assistant. Analyze only the reported symptoms and supplied reference material. Do not invent findings or present a definitive diagnosis. Return exactly four labeled lines: DISEASE, CONFIDENCE (High/Medium/Low), EXPLANATION, TREATMENT. Explain uncertainty and recommend veterinary examination. Treatment must be safe, non-prescriptive guidance; do not give drug doses.',
      prompt: `Reference material:\n${context}\n\nAnimal: cattle\nReported symptoms:\n${symptomList}\n\nAssess this case. Connect the reported symptoms to the assessment, state important alternatives or missing information, and keep treatment specific to this presentation.`,
      maxOutputTokens: 650
    });

    console.log('✅ Diagnosis generated');

    // Step 5: Parse the structured response
    const diseaseMatch = response.match(/DISEASE:\s*(.+?)(?:\n|$)/i);
    const confidenceMatch = response.match(/CONFIDENCE:\s*(.+?)(?:\n|$)/i);
    const explanationMatch = response.match(/EXPLANATION:\s*(.+?)(?:\n|TREATMENT|$)/is);
    const treatmentMatch = response.match(/TREATMENT:\s*(.+?)$/is);

    const diagnosis = {
      disease: diseaseMatch ? diseaseMatch[1].trim() : 'Unable to diagnose',
      confidence: confidenceMatch ? confidenceMatch[1].trim() : 'Low',
      explanation: explanationMatch ? explanationMatch[1].trim() : response,
      treatment: treatmentMatch ? treatmentMatch[1].trim() : 'Consult veterinarian',
      rawResponse: response
    };

    if (!diseaseMatch || !confidenceMatch || !explanationMatch || !treatmentMatch) {
      throw new Error('The AI provider returned a diagnosis in an unreadable format. Please retry.');
    }

    console.log('📋 Diagnosis:', diagnosis.disease, `(${diagnosis.confidence} confidence)`);

    return diagnosis;

  } catch (error) {
    console.error('❌ Error diagnosing disease:', error);
    throw new Error('Failed to diagnose disease: ' + error.message);
  }
}

module.exports = {
  buildRAGPrompt,
  generateRAGAnswer,
  streamRAGAnswer,
  diagnoseDiseaseFromSymptoms
};
