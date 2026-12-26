import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  clearApiKey,
  DEFAULT_GEMINI_MODEL,
  getApiKey,
  getSelectedModel,
  isSharedComputerMode,
  normalizeModelName,
  saveApiKey,
  saveSelectedModel,
} from '../lib/storage';
import {
  fetchAvailableModels,
  testConnection,
  type GeminiModelInfo,
} from '../lib/geminiClient';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (state: { apiKey: string; model: string; sharedComputer: boolean }) => void;
}

export function SettingsModal({ isOpen, onClose, onSaved }: SettingsModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [sharedComputer, setSharedComputer] = useState(false);
  const [modelInput, setModelInput] = useState(DEFAULT_GEMINI_MODEL);
  const [availableModels, setAvailableModels] = useState<GeminiModelInfo[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setApiKeyInput(getApiKey());
      setSharedComputer(isSharedComputerMode());
      setModelInput(getSelectedModel());
      setShowKey(false);
      setFeedback(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleFetchModels = async () => {
    const trimmedKey = apiKeyInput.trim();
    if (!trimmedKey) {
      setFeedback({ type: 'error', text: 'ابتدا کلید API را در کادر بالا وارد کنید.' });
      return;
    }

    setIsLoadingModels(true);
    setFeedback(null);
    try {
      const models = await fetchAvailableModels(trimmedKey);
      setAvailableModels(models);
      if (models.length === 0) {
        setFeedback({
          type: 'error',
          text: 'هیچ مدل فعالی برای تولید محتوا در این حساب یافت نشد.',
        });
      } else {
        const currentNormalized = normalizeModelName(modelInput);
        if (!models.some((m) => m.id === currentNormalized)) {
          setModelInput(models[0].id);
        }
        setFeedback({
          type: 'success',
          text: `${models.length} مدل فعال دریافت شد و در فهرست زیر قابل انتخاب است.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'خطا در دریافت فهرست مدل‌ها.',
      });
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleTestConnection = async () => {
    const trimmedKey = apiKeyInput.trim();
    const cleanedModel = normalizeModelName(modelInput);
    if (!trimmedKey) {
      setFeedback({ type: 'error', text: 'ابتدا کلید API خود را وارد کنید.' });
      return;
    }
    if (!cleanedModel) {
      setFeedback({ type: 'error', text: 'لطفاً نام یک مدل معتبر را وارد کنید.' });
      return;
    }

    setIsTesting(true);
    setFeedback(null);
    try {
      await testConnection(trimmedKey, cleanedModel);
      setFeedback({
        type: 'success',
        text: `اتصال با مدل «${cleanedModel}» برقرار است و آماده تولید محتوا می‌باشد.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'آزمایش اتصال ناموفق بود.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClearKey = () => {
    clearApiKey();
    setApiKeyInput('');
    setAvailableModels([]);
    setFeedback({ type: 'info', text: 'کلید API از حافظه مرورگر پاک شد.' });
    onSaved({
      apiKey: '',
      model: normalizeModelName(modelInput) || DEFAULT_GEMINI_MODEL,
      sharedComputer,
    });
  };

  const handleSave = () => {
    const cleanedKey = apiKeyInput.trim();
    const cleanedModel = normalizeModelName(modelInput) || DEFAULT_GEMINI_MODEL;

    saveApiKey(cleanedKey, sharedComputer);
    saveSelectedModel(cleanedModel);
    onSaved({
      apiKey: cleanedKey,
      model: cleanedModel,
      sharedComputer,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-sky-700" aria-hidden="true" />
            <h2 id="settings-modal-title" className="m-0 text-lg font-bold text-slate-900">
              تنظیمات اتصال هوش مصنوعی
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره تنظیمات"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          {/* 3-step quick guide */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p className="m-0 mb-2 font-semibold text-slate-900">
              راهنمای ۳ مرحله‌ای دریافت کلید رایگان از Google AI Studio:
            </p>
            <ol className="m-0 list-inside list-decimal space-y-1.5 leading-relaxed">
              <li>
                وارد صفحه{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-900"
                >
                  Google AI Studio
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>{' '}
                شوید (با حساب گوگل وارد شوید).
              </li>
              <li>دکمه «Create API key» را بزنید و کلید ساخته‌شده را کپی کنید.</li>
              <li>کلید را در کادر زیر بچسبانید و دکمه «ذخیره تنظیمات» را بزنید.</li>
            </ol>
          </div>

          {/* API Key Input */}
          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              کلید API جمنای
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="gemini-api-key-input"
                  type={showKey ? 'text' : 'password'}
                  dir="ltr"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="AIza..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pl-10 font-mono text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'مخفی کردن کلید' : 'نمایش کلید'}
                  className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {apiKeyInput && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  title="پاک کردن کلید از مرورگر"
                  aria-label="پاک کردن کلید"
                  className="flex h-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-slate-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Shared School Computer Checkbox */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-50">
            <input
              type="checkbox"
              checked={sharedComputer}
              onChange={(e) => setSharedComputer(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 accent-sky-700"
            />
            <span className="text-sm leading-relaxed text-slate-800">
              <strong className="block font-semibold text-slate-900">
                رایانه مشترک مدرسه (حذف خودکار با بستن تب)
              </strong>
              <span className="text-xs text-slate-600">
                با فعال‌بودن این گزینه، کلید فقط در حافظه موقت همین تب ذخیره می‌شود و پس از بستن تب به‌صورت خودکار پاک خواهد شد.
              </span>
            </span>
          </label>

          {/* Model Selection */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="gemini-model-input"
                className="text-sm font-semibold text-slate-800"
              >
                نام مدل
              </label>
              <button
                type="button"
                onClick={handleFetchModels}
                disabled={isLoadingModels}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoadingModels ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                دریافت لیست مدل‌های فعال
              </button>
            </div>

            <input
              id="gemini-model-input"
              type="text"
              dir="ltr"
              value={modelInput}
              onChange={(e) => setModelInput(e.target.value)}
              placeholder={DEFAULT_GEMINI_MODEL}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 transition-colors focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
            />

            {availableModels.length > 0 && (
              <div>
                <label
                  htmlFor="gemini-model-select"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  انتخاب سریع از مدل‌های فعال حساب شما:
                </label>
                <select
                  id="gemini-model-select"
                  dir="ltr"
                  value={availableModels.some((m) => m.id === normalizeModelName(modelInput)) ? normalizeModelName(modelInput) : ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      setModelInput(e.target.value);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-800 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
                >
                  <option value="">-- انتخاب از لیست --</option>
                  {availableModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} {m.displayName && m.displayName !== m.id ? `(${m.displayName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Feedback message */}
          {feedback && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : feedback.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-sky-200 bg-sky-50 text-sky-900'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    feedback.type === 'error' ? 'text-red-700' : 'text-sky-700'
                  }`}
                />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={isTesting}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isTesting && <Loader2 className="h-4 w-4 animate-spin" />}
            تست اتصال
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-[#162d50] px-5 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#1e3c6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162d50]"
            >
              ذخیره تنظیمات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
