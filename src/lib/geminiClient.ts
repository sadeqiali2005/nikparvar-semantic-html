/**
 * Direct browser-to-Gemini REST API client.
 * Communicates with Google Generative Language API using the user's own API key.
 */

import { normalizeModelName } from './storage';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

export interface GeminiModelInfo {
  id: string;
  displayName: string;
  description?: string;
}

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export interface GenerateContentOptions {
  apiKey: string;
  model: string;
  systemInstruction?: string;
  parts: GeminiPart[];
  temperature?: number;
}

export class GeminiClientError extends Error {
  status?: number;
  kind: 'auth' | 'rate_limit' | 'network' | 'model' | 'empty' | 'unknown';

  constructor(
    message: string,
    kind: GeminiClientError['kind'] = 'unknown',
    status?: number,
  ) {
    super(message);
    this.name = 'GeminiClientError';
    this.kind = kind;
    this.status = status;
  }
}

export function translateGeminiError(status?: number, detail?: string): GeminiClientError {
  if (status === 401 || status === 403) {
    return new GeminiClientError(
      'کلید API نامعتبر است یا دسترسی به سرویس در موقعیت فعلی محدود شده است (لطفاً کلید و روشن بودن VPN را بررسی کنید).',
      'auth',
      status,
    );
  }

  if (status === 429) {
    return new GeminiClientError(
      'سقف درخواست موقت حساب شما پر شده است. لطفاً حدود یک دقیقه صبر کنید و دوباره تلاش کنید.',
      'rate_limit',
      status,
    );
  }

  if (status === 404) {
    return new GeminiClientError(
      'مدل انتخاب‌شده در دسترس حساب شما نیست. در بخش تنظیمات روی «دریافت لیست مدل‌های فعال» بزنید و مدل دیگری انتخاب کنید.',
      'model',
      status,
    );
  }

  if (status === 400) {
    const cleanDetail = detail?.toLowerCase() ?? '';
    if (cleanDetail.includes('api key')) {
      return new GeminiClientError(
        'کلید API واردشده معتبر نیست. لطفاً کلید را دوباره از Google AI Studio کپی و ثبت کنید.',
        'auth',
        status,
      );
    }
    return new GeminiClientError(
      'ساختار درخواست توسط سرویس پذیرفته نشد. لطفاً متن یا تصویر ورودی را بررسی کنید و دوباره تلاش کنید.',
      'unknown',
      status,
    );
  }

  if (status && status >= 500) {
    return new GeminiClientError(
      'سرور هوش مصنوعی موقتاً پاسخ‌گو نیست. لطفاً چند لحظه بعد دوباره امتحان کنید.',
      'unknown',
      status,
    );
  }

  return new GeminiClientError(
    detail
      ? `خطا در ارتباط با سرویس: ${detail}`
      : 'خطای نامشخص در ارتباط با سرویس رخ داد. لطفاً دوباره تلاش کنید.',
    'unknown',
    status,
  );
}

function handleNetworkError(err: unknown): GeminiClientError {
  if (err instanceof GeminiClientError) {
    return err;
  }
  return new GeminiClientError(
    'امکان برقراری ارتباط با سرویس وجود ندارد. لطفاً اتصال اینترنت یا روشن بودن VPN را بررسی کنید.',
    'network',
  );
}

export async function fetchAvailableModels(apiKey: string): Promise<GeminiModelInfo[]> {
  const cleanedKey = apiKey.trim();
  if (!cleanedKey) {
    throw new GeminiClientError('ابتدا کلید API خود را وارد کنید.', 'auth');
  }

  try {
    const response = await fetch(`${BASE_URL}/models`, {
      method: 'GET',
      headers: {
        'x-goog-api-key': cleanedKey,
      },
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = await response.json();
        detail = errJson?.error?.message ?? '';
      } catch {
        // ignore JSON parse failure
      }
      throw translateGeminiError(response.status, detail);
    }

    const data = await response.json();
    const rawModels: Array<{
      name?: string;
      displayName?: string;
      description?: string;
      supportedGenerationMethods?: string[];
    }> = Array.isArray(data?.models) ? data.models : [];

    const filtered: GeminiModelInfo[] = rawModels
      .filter(
        (item) =>
          typeof item?.name === 'string' &&
          Array.isArray(item?.supportedGenerationMethods) &&
          item.supportedGenerationMethods.includes('generateContent'),
      )
      .map((item) => {
        const id = normalizeModelName(item.name || '');
        return {
          id,
          displayName: item.displayName || id,
          description: item.description,
        };
      })
      .filter((item) => item.id.length > 0);

    // Prioritize standard Gemini Flash & Pro text/multimodal models at top
    filtered.sort((a, b) => {
      const score = (id: string) => {
        if (/^gemini-2\.5-flash$/i.test(id)) return 0;
        if (/^gemini-2\.5-flash-lite/i.test(id)) return 1;
        if (/^gemini-2\.5-pro/i.test(id)) return 2;
        if (/^gemini-2\.0-flash$/i.test(id)) return 3;
        if (/^gemini-.*flash/i.test(id) && !/image|tts|audio/i.test(id)) return 4;
        if (/^gemini-.*pro/i.test(id)) return 5;
        if (/^gemini-/i.test(id)) return 6;
        return 10;
      };
      const diff = score(a.id) - score(b.id);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });

    return filtered;
  } catch (err) {
    throw handleNetworkError(err);
  }
}

export async function generateContent(options: GenerateContentOptions): Promise<string> {
  const cleanedKey = options.apiKey.trim();
  if (!cleanedKey) {
    throw new GeminiClientError(
      'کلید API ثبت نشده است. لطفاً ابتدا از بخش تنظیمات کلید خود را وارد کنید.',
      'auth',
    );
  }

  const model = normalizeModelName(options.model);
  if (!model) {
    throw new GeminiClientError(
      'نام مدل مشخص نشده است. لطفاً از بخش تنظیمات یک مدل فعال انتخاب کنید.',
      'model',
    );
  }

  const body: Record<string, unknown> = {
    contents: [
      {
        role: 'user',
        parts: options.parts,
      },
    ],
    generationConfig: {
      temperature: options.temperature ?? 0.35,
    },
  };

  if (options.systemInstruction?.trim()) {
    body.systemInstruction = {
      parts: [{ text: options.systemInstruction.trim() }],
    };
  }

  try {
    const response = await fetch(
      `${BASE_URL}/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cleanedKey,
        },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = await response.json();
        detail = errJson?.error?.message ?? '';
      } catch {
        // ignore parse error
      }
      throw translateGeminiError(response.status, detail);
    }

    const data = await response.json();
    const candidates = Array.isArray(data?.candidates) ? data.candidates : [];
    const firstParts = candidates[0]?.content?.parts;

    if (!Array.isArray(firstParts) || firstParts.length === 0) {
      const finishReason = candidates[0]?.finishReason;
      if (finishReason === 'SAFETY') {
        throw new GeminiClientError(
          'محتوای ورودی به دلیل فیلترهای ایمنی پردازش نشد. لطفاً متن را بازنگری و دوباره ارسال کنید.',
          'empty',
        );
      }
      throw new GeminiClientError(
        'پاسخ معتبری از هوش مصنوعی دریافت نشد. لطفاً دوباره امتحان کنید.',
        'empty',
      );
    }

    const combinedText = firstParts
      .map((p: { text?: string }) => (typeof p?.text === 'string' ? p.text : ''))
      .join('\n')
      .trim();

    if (!combinedText) {
      throw new GeminiClientError(
        'پاسخ دریافتی خالی بود. لطفاً جزئیات بیشتری وارد کنید و دوباره تلاش کنید.',
        'empty',
      );
    }

    return combinedText;
  } catch (err) {
    throw handleNetworkError(err);
  }
}

export async function testConnection(apiKey: string, model: string): Promise<string> {
  const result = await generateContent({
    apiKey,
    model,
    parts: [{ text: 'فقط یک کلمه بنویس: متصل' }],
    temperature: 0,
  });
  return result;
}
