const { geminiApiKey } = require('../config/env');
const extractionPrompt = require('../prompts/extractResume.prompt');

const MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

async function extractWithModel(model, text) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
    method: 'POST',
    headers: {
      'x-goog-api-key': geminiApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: extractionPrompt }],
      },
      contents: [{
        role: 'user',
        parts: [{ text: text.slice(0, 30000) }],
      }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    }),
    },
  );

  if (!response.ok) {
    const responseText = await response.text();
    let errorPayload;
    try {
      errorPayload = JSON.parse(responseText);
    } catch {
      errorPayload = null;
    }

    const apiError = errorPayload && errorPayload.error;
    const code = apiError && typeof apiError.status === 'string'
      ? ` (${apiError.status})`
      : '';
    const message = apiError && typeof apiError.message === 'string'
      ? apiError.message
      : responseText.trim().slice(0, 400) || 'No error details were provided.';
    const error = new Error(`Gemini API returned HTTP ${response.status}${code}: ${message}`);
    error.statusCode = response.status;
    throw error;
  }

  const payload = await response.json();
  const content = payload.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .map((part) => part.text || '')
    .join('')
    .trim();

  if (!content) {
    throw new Error('Gemini API returned an empty response');
  }
  return JSON.parse(content);
}

async function extractWithLlm(text) {
  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  for (let index = 0; index < MODELS.length; index += 1) {
    try {
      return await extractWithModel(MODELS[index], text);
    } catch (error) {
      if (error.statusCode !== 503 || index === MODELS.length - 1) {
        throw error;
      }
    }
  }

  throw new Error('Gemini extraction failed for all configured models');
}

module.exports = extractWithLlm;
