const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const TEXT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
const EMBEDDING_DIMENSIONS = 768;

async function geminiRequest(path, payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Gemini API key is not configured (set GEMINI_API_KEY).');

  const response = await fetch(`${API_BASE}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini API request failed: ${detail}`);
  }
  return data;
}

async function generateText({ systemInstruction, prompt, maxOutputTokens = 700, temperature = 0.2 }) {
  const result = await geminiRequest(`models/${TEXT_MODEL}:generateContent`, {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens, temperature }
  });
  const text = result.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini returned an empty response.');
  return text;
}

async function generateEmbedding(text, taskType = 'RETRIEVAL_QUERY') {
  const result = await geminiRequest(`models/${EMBEDDING_MODEL}:embedContent`, {
    model: `models/${EMBEDDING_MODEL}`,
    content: { parts: [{ text }] },
    taskType,
    outputDimensionality: EMBEDDING_DIMENSIONS
  });
  const values = result.embedding?.values;
  if (!Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS) {
    throw new Error('Gemini returned an invalid embedding.');
  }
  return values;
}

async function generateEmbeddingsBatch(texts, taskType = 'RETRIEVAL_DOCUMENT') {
  if (!texts.length) return [];
  const requests = texts.map(text => ({
    model: `models/${EMBEDDING_MODEL}`,
    content: { parts: [{ text }] },
    taskType,
    outputDimensionality: EMBEDDING_DIMENSIONS
  }));
  const result = await geminiRequest(`models/${EMBEDDING_MODEL}:batchEmbedContents`, { requests });
  const embeddings = result.embeddings?.map(item => item.values);
  if (!Array.isArray(embeddings) || embeddings.length !== texts.length ||
      embeddings.some(values => !Array.isArray(values) || values.length !== EMBEDDING_DIMENSIONS)) {
    throw new Error('Gemini returned an incomplete embedding batch.');
  }
  return embeddings;
}

module.exports = { TEXT_MODEL, EMBEDDING_MODEL, EMBEDDING_DIMENSIONS, generateText, generateEmbedding, generateEmbeddingsBatch };
