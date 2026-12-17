// server/utils/geminiClient.js

const { GoogleGenerativeAI } = require('@google/generative-ai');

const DEFAULT_MODEL = 'gemini-flash-lite-latest';
const MODELS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const NON_TEXT_MODEL_RE = /(tts|image|lyria|transcribe|robotics|computer-use|nano-banana|omni)/i;

// Ordered from most cost-efficient to general fallback among compatible text models.
const PREFERRED_MODEL_ORDER = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
  'gemini-pro-latest',
  'gemini-3.1-pro-preview',
  'gemma-4-26b-a4b-it',
  'gemma-4-31b-it',
];

const workingModelCache = new Map();

const isModelUnavailableError = (error) => {
  const status = error?.status ?? error?.response?.status;
  if (status === 404 || status === 503 || status === 429) {
    return true;
  }
  const msg = (error?.message || '').toLowerCase();
  return (
    msg.includes('404') ||
    msg.includes('not found') ||
    msg.includes('not supported') ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded')
  );
};

/**
 * Fetch compatible generateContent text models for the given API key,
 * ranked with cost-efficient Flash-Lite / Flash models first.
 */
const fetchCompatibleModels = async (apiKey) => {
  const response = await fetch(MODELS_ENDPOINT, {
    headers: { 'x-goog-api-key': apiKey },
  });

  if (!response.ok) {
    throw new Error(`Failed to list Gemini models (HTTP ${response.status})`);
  }

  const data = await response.json();
  const compatible = (data.models || [])
    .filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent')
    )
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((name) => !NON_TEXT_MODEL_RE.test(name));

  const rank = (name) => {
    const idx = PREFERRED_MODEL_ORDER.indexOf(name);
    if (idx !== -1) return idx;
    if (name.includes('flash-lite')) return PREFERRED_MODEL_ORDER.length;
    if (name.includes('flash')) return PREFERRED_MODEL_ORDER.length + 1;
    return PREFERRED_MODEL_ORDER.length + 2;
  };

  return compatible.sort((a, b) => rank(a) - rank(b));
};

/**
 * Generate text using the cached/default cost-efficient model first to avoid
 * unnecessary API calls, falling back to compatible models from ListModels if unavailable.
 */
const generateText = async (rawApiKey, prompt) => {
  const apiKey = rawApiKey?.trim();
  if (!apiKey) {
    throw new Error('Gemini API key is not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const initialModel = workingModelCache.get(apiKey) || DEFAULT_MODEL;

  try {
    const model = genAI.getGenerativeModel({ model: initialModel });
    const result = await model.generateContent(prompt);
    workingModelCache.set(apiKey, initialModel);
    return result.response.text();
  } catch (initialError) {
    if (!isModelUnavailableError(initialError)) {
      throw initialError;
    }

    const availableModels = await fetchCompatibleModels(apiKey);
    const fallbacks = availableModels.filter((name) => name !== initialModel);

    let lastError = initialError;
    for (const candidate of fallbacks) {
      try {
        const model = genAI.getGenerativeModel({ model: candidate });
        const result = await model.generateContent(prompt);
        workingModelCache.set(apiKey, candidate);
        return result.response.text();
      } catch (err) {
        lastError = err;
        if (!isModelUnavailableError(err)) {
          throw err;
        }
      }
    }

    throw lastError;
  }
};

module.exports = {
  generateText,
};
