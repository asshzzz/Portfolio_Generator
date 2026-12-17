const { llmApiKey } = require('../config/env');
const extractionPrompt = require('../prompts/extractResume.prompt');

async function extractWithLlm(text) {
  if (!llmApiKey) {
    throw new Error('LLM_API_KEY is not configured');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${llmApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: extractionPrompt },
        { role: 'user', content: text.slice(0, 30000) },
      ],
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    let errorPayload;
    try {
      errorPayload = JSON.parse(responseText);
    } catch {
      errorPayload = null;
    }

    const apiError = errorPayload && errorPayload.error;
    const code = apiError && typeof apiError.code === 'string' ? ` (${apiError.code})` : '';
    const message = apiError && typeof apiError.message === 'string'
      ? apiError.message
      : responseText.trim().slice(0, 400) || 'No error details were provided.';
    throw new Error(`LLM service returned HTTP ${response.status}${code}: ${message}`);
  }

  const payload = await response.json();
  const content = payload.choices && payload.choices[0] && payload.choices[0].message.content;
  if (!content) {
    throw new Error('LLM service returned an empty response');
  }
  return JSON.parse(content);
}

module.exports = extractWithLlm;
