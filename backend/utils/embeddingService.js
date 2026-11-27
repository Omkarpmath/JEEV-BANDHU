const {
  EMBEDDING_MODEL, EMBEDDING_DIMENSIONS,
  generateEmbedding: embedWithGemini,
  generateEmbeddingsBatch: embedBatchWithGemini
} = require('./geminiService');

/**
 * Generate a Gemini embedding for a single text
 * @param {string} text - Text to generate embedding for
 * @returns {Promise<Array<number>>} Embedding vector (768 dimensions)
 */
async function generateEmbedding(text, taskType = 'RETRIEVAL_QUERY') {
  return embedWithGemini(text, taskType);
}

/**
 * Generate embeddings for multiple texts in batch
 * @param {Array<string>} texts - Array of texts to generate embeddings for
 * @param {number|string} batchDelayOrTask - Legacy batch delay or Gemini task type
 * @returns {Promise<Array<Array<number>>>} Array of embedding vectors
 */
async function generateEmbeddingsBatch(texts, batchDelayOrTask = 'RETRIEVAL_DOCUMENT', explicitTaskType) {
  // Keep compatibility with older callers that passed a delay as the second argument.
  const taskType = typeof batchDelayOrTask === 'string' ? batchDelayOrTask : (explicitTaskType || 'RETRIEVAL_DOCUMENT');
  const embeddings = [];
  for (let offset = 0; offset < texts.length; offset += 100) {
    embeddings.push(...await embedBatchWithGemini(texts.slice(offset, offset + 100), taskType));
  }
  return embeddings;
}

async function ensureGeminiEmbeddings(chunks) {
  const outdated = chunks.filter(chunk => chunk.embeddingModel !== EMBEDDING_MODEL ||
    !Array.isArray(chunk.embedding) || chunk.embedding.length !== EMBEDDING_DIMENSIONS);
  if (!outdated.length) return;

  console.log(`🔄 Migrating ${outdated.length} existing chunks to Gemini embeddings...`);
  const { updateChunk } = require('../models/Chunk');
  for (let offset = 0; offset < outdated.length; offset += 100) {
    const batch = outdated.slice(offset, offset + 100);
    const embeddings = await generateEmbeddingsBatch(batch.map(chunk => chunk.text), 'RETRIEVAL_DOCUMENT');
    await Promise.all(batch.map((chunk, index) => updateChunk(chunk._id, {
      embedding: embeddings[index], embeddingModel: EMBEDDING_MODEL
    })));
    batch.forEach((chunk, index) => {
      chunk.embedding = embeddings[index];
      chunk.embeddingModel = EMBEDDING_MODEL;
    });
  }
}

/**
 * Calculate cosine similarity between two vectors
 * @param {Array<number>} vecA - First vector
 * @param {Array<number>} vecB - Second vector
 * @returns {number} Cosine similarity score (0 to 1)
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (normA * normB);
}

/**
 * Find most similar chunks to a query using cosine similarity
 * @param {Array<number>} queryEmbedding - Embedding vector of the query
 * @param {Array<{embedding: Array<number>, text: string, _id: any}>} chunks - Chunks with embeddings
 * @param {number} topK - Number of top results to return
 * @returns {Array<{chunk: object, similarity: number}>} Top K most similar chunks
 */
function findSimilarChunks(queryEmbedding, chunks, topK = 5) {
  const similarities = chunks
    .filter(chunk => chunk.embedding && chunk.embedding.length > 0)
    .map(chunk => ({
      chunk,
      similarity: cosineSimilarity(queryEmbedding, chunk.embedding)
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return similarities;
}

module.exports = {
  generateEmbedding,
  generateEmbeddingsBatch,
  ensureGeminiEmbeddings,
  cosineSimilarity,
  findSimilarChunks
};
