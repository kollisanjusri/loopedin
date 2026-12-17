// server/utils/geminiClient.js

const { GoogleGenerativeAI } = require('@google/generative-ai');

const DEFAULT_MODEL = 'gemini-flash-lite-latest';
const MODELS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const NON_TEXT_MODEL_RE = /(tts|image|lyria|transcribe|robotics|computer-use|nano-banana|omni)/i;

const DEFAULT_TIMEOUT_MS = 15000;
const MAX_FALLBACK_ATTEMPTS = 2;
const MODELS_CACHE_TTL_MS = 5 * 60 * 1000;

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
const availableModelsCache = new Map();

class AiServiceError extends Error {
  constructor(statusCode, publicMessage, code = 'AI_ERROR') {
    super(publicMessage);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
    this.publicMessage = publicMessage;
    this.code = code;
  }
}

const getErrorStatus = (error) =>
  error?.statusCode ?? error?.status ?? error?.response?.status ?? null;

const isQuotaError = (error) => {
  const status = getErrorStatus(error);
  if (status === 429) return true;
  const msg = (error?.message || '').toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted') ||
    msg.includes('resource exhausted')
  );
};

const isTimeoutError = (error) => {
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError' || error?.code === 'AI_TIMEOUT') {
    return true;
  }
  const status = getErrorStatus(error);
  if (status === 504 || status === 408) return true;
  const msg = (error?.message || '').toLowerCase();
  return msg.includes('timed out') || msg.includes('timeout') || msg.includes('etimedout');
};

const isModelUnavailableError = (error) => {
  if (isQuotaError(error) || isTimeoutError(error)) {
    return false;
  }
  const status = getErrorStatus(error);
  if (status === 404 || status === 503) {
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

const toPublicAiError = (error) => {
  if (error instanceof AiServiceError) {
    return error;
  }
  if (isTimeoutError(error)) {
    return new AiServiceError(504, 'AI request timed out. Please try again.', 'AI_TIMEOUT');
  }
  if (isQuotaError(error)) {
    return new AiServiceError(
      429,
      'AI service rate limit or quota reached. Please try again shortly.',
      'AI_QUOTA_EXCEEDED'
    );
  }
  if (isModelUnavailableError(error)) {
    return new AiServiceError(
      503,
      'AI service is temporarily unavailable. Please try again later.',
      'AI_UNAVAILABLE'
    );
  }
  return new AiServiceError(
    502,
    'Unable to process AI request right now. Please try again.',
    'AI_UPSTREAM_ERROR'
  );
};

const withTimeout = (promise, timeoutMs) => {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new AiServiceError(504, 'AI request timed out. Please try again.', 'AI_TIMEOUT'));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timerId);
  });
};

/**
 * Fetch compatible generateContent text models for the given API key,
 * cached briefly to avoid redundant ListModels calls.
 */
const fetchCompatibleModels = async (apiKey, timeoutMs = DEFAULT_TIMEOUT_MS) => {
  const cached = availableModelsCache.get(apiKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.models;
  }

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(MODELS_ENDPOINT, {
      headers: { 'x-goog-api-key': apiKey },
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new AiServiceError(504, 'AI request timed out. Please try again.', 'AI_TIMEOUT');
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new AiServiceError(
        429,
        'AI service rate limit or quota reached. Please try again shortly.',
        'AI_QUOTA_EXCEEDED'
      );
    }
    throw new AiServiceError(
      503,
      'AI service is temporarily unavailable. Please try again later.',
      'AI_LIST_MODELS_FAILED'
    );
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

  const sorted = compatible.sort((a, b) => rank(a) - rank(b));
  availableModelsCache.set(apiKey, {
    models: sorted,
    expiresAt: Date.now() + MODELS_CACHE_TTL_MS,
  });
  return sorted;
};

const invokeModel = async ({ genAI, modelName, prompt, systemInstruction, timeoutMs }) => {
  const modelConfig = { model: modelName };
  if (systemInstruction) {
    modelConfig.systemInstruction = systemInstruction;
  }
  const model = genAI.getGenerativeModel(modelConfig);
  const result = await withTimeout(
    model.generateContent(prompt, { timeout: timeoutMs }),
    timeoutMs
  );
  return result.response.text();
};

/**
 * Generate text using the cached/default cost-efficient model first.
 * Fails fast on timeouts and quota (429) errors; performs bounded fallback
 * retries only when a model is unavailable (404 / 503).
 */
const generateText = async (rawApiKey, input, options = {}) => {
  const apiKey = rawApiKey?.trim();
  if (!apiKey) {
    throw new AiServiceError(503, 'AI service is not configured.', 'AI_NOT_CONFIGURED');
  }

  const { prompt, systemInstruction } =
    typeof input === 'string' ? { prompt: input, systemInstruction: undefined } : input || {};

  const timeoutMs =
    Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_TIMEOUT_MS;
  const maxFallbacks =
    Number.isInteger(options.maxFallbacks) && options.maxFallbacks >= 0
      ? options.maxFallbacks
      : MAX_FALLBACK_ATTEMPTS;

  const genAI = options.client || new GoogleGenerativeAI(apiKey);
  const listModelsFn = options.listModelsFn || fetchCompatibleModels;
  const cacheMap = options.cacheMap || workingModelCache;
  const initialModel = cacheMap.get(apiKey) || DEFAULT_MODEL;

  try {
    const text = await invokeModel({
      genAI,
      modelName: initialModel,
      prompt,
      systemInstruction,
      timeoutMs,
    });
    cacheMap.set(apiKey, initialModel);
    return text;
  } catch (initialError) {
    if (!isModelUnavailableError(initialError) || maxFallbacks === 0) {
      throw toPublicAiError(initialError);
    }

    cacheMap.delete(apiKey);

    let availableModels;
    try {
      availableModels = await listModelsFn(apiKey, timeoutMs);
    } catch (listErr) {
      throw toPublicAiError(listErr);
    }

    const fallbacks = availableModels
      .filter((name) => name !== initialModel)
      .slice(0, maxFallbacks);

    let lastError = initialError;
    for (const candidate of fallbacks) {
      try {
        const text = await invokeModel({
          genAI,
          modelName: candidate,
          prompt,
          systemInstruction,
          timeoutMs,
        });
        cacheMap.set(apiKey, candidate);
        return text;
      } catch (err) {
        lastError = err;
        if (!isModelUnavailableError(err)) {
          throw toPublicAiError(err);
        }
      }
    }

    throw toPublicAiError(lastError);
  }
};

const sanitizePromptInput = (value, maxChars) => {
  const cleaned = String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();

  if (!maxChars || cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars)}...`;
};

module.exports = {
  AiServiceError,
  generateText,
  sanitizePromptInput,
  isQuotaError,
  isTimeoutError,
  isModelUnavailableError,
  toPublicAiError,
};
