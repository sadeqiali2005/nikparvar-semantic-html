import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Loader2,
  Monitor,
  Moon,
  RotateCcw,
  Send,
  Settings,
  Smartphone,
  Sun,
  Wand2,
  X,
} from 'lucide-react';
import { copyText } from '../../lib/clipboard';
import {
  generateContent,
  GeminiClientError,
  type GeminiPart,
} from '../../lib/geminiClient';
import { SafeHtmlPreview } from '../../components/SafeHtmlPreview';
import { cleanGeneratedHtml } from './htmlSanitizer';
import {
  getTemplatePreviewHtml,
  PRESET_OPTIONS,
  QUICK_SAMPLES,
  REFINEMENT_SUGGESTIONS,
} from './presets';
import {
  buildGeneratePrompt,
  buildRefinePrompt,
  buildSystemPrompt,
} from './prompts';
import type {
  ImageAttachment,
  OutputTab,
  PresetId,
  PreviewViewport,
  ThemeMode,
} from './types';

interface SemanticHtmlToolProps {
  apiKey: string;
  model: string;
  onOpenSettings: () => void;
}

const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} بایت`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} کیلوبایت`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} مگابایت`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('خواندن فایل تصویر ناموفق بود.'));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => reject(new Error('خطا در خواندن فایل تصویر.'));
    reader.readAsDataURL(file);
  });
}

export function SemanticHtmlTool({
  apiKey,
  model,
  onOpenSettings,
}: SemanticHtmlToolProps) {
  const [rawText, setRawText] = useState('');
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [preset, setPreset] = useState<PresetId>('auto');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [previewSamplePreset, setPreviewSamplePreset] =
    useState<Exclude<PresetId, 'auto'>>('assignment');

  const [generatedHtml, setGeneratedHtml] = useState('');
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [refineInstruction, setRefineInstruction] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [errorState, setErrorState] = useState<{
    message: string;
    needsSettings: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!attachment) return;
    return () => {
      URL.revokeObjectURL(attachment.previewUrl);
    };
  }, [attachment]);

  const handleSelectImage = useCallback(async (file: File | null | undefined) => {
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorState({
        message: 'فرمت تصویر پشتیبانی نمی‌شود. لطفاً از فایل‌های PNG، JPG، WEBP یا GIF استفاده کنید.',
        needsSettings: false,
      });
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrorState({
        message: 'حجم تصویر بیشتر از ۶ مگابایت است. لطفاً تصویر سبک‌تری انتخاب کنید.',
        needsSettings: false,
      });
      return;
    }

    try {
      const base64Data = await readFileAsBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setAttachment({
        id: `${Date.now()}`,
        name: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        base64Data,
        previewUrl,
      });
      setErrorState(null);
    } catch (err) {
      setErrorState({
        message: err instanceof Error ? err.message : 'خطا در بارگذاری تصویر.',
        needsSettings: false,
      });
    }
  }, []);

  const handlePresetChange = (nextPreset: PresetId) => {
    setPreset(nextPreset);
    if (nextPreset !== 'auto') {
      setPreviewSamplePreset(nextPreset);
      const opt = PRESET_OPTIONS.find((item) => item.id === nextPreset);
      if (opt && !generatedHtml) {
        setTheme(opt.recommendedTheme);
      }
    }
  };

  const handleLoadSample = (sampleId: string) => {
    const sample = QUICK_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setRawText(sample.text);
    setPreset(sample.preset);
    setTheme(sample.recommendedTheme);
    if (sample.preset !== 'auto') {
      setPreviewSamplePreset(sample.preset);
    }
    setErrorState(null);
  };

  const handleGenerate = async () => {
    if (!apiKey.trim()) {
      setErrorState({
        message: 'برای تولید خروجی، ابتدا کلید API رایگان خود را در پنجره تنظیمات وارد کنید.',
        needsSettings: true,
      });
      onOpenSettings();
      return;
    }

    if (!rawText.trim() && !attachment) {
      setErrorState({
        message: 'لطفاً متن آموزشی خود را بنویسید یا تصویری از برگه یا برنامه بارگذاری کنید.',
        needsSettings: false,
      });
      return;
    }

    setIsGenerating(true);
    setErrorState(null);

    try {
      const parts: GeminiPart[] = [
        {
          text: buildGeneratePrompt({
            rawText,
            hasImage: Boolean(attachment),
            preset,
            theme,
          }),
        },
      ];

      if (attachment) {
        parts.push({
          inlineData: {
            mimeType: attachment.mimeType,
            data: attachment.base64Data,
          },
        });
      }

      const rawResponse = await generateContent({
        apiKey,
        model,
        systemInstruction: buildSystemPrompt(preset, theme),
        parts,
        temperature: 0.35,
      });

      const cleaned = cleanGeneratedHtml(rawResponse);
      if (!cleaned) {
        setErrorState({
          message: 'کد HTML معتبری تولید نشد. لطفاً متن ورودی را دقیق‌تر وارد کنید و دوباره تلاش کنید.',
          needsSettings: false,
        });
        return;
      }

      setGeneratedHtml(cleaned);
      setOutputTab('preview');
    } catch (err) {
      const needsSettings =
        err instanceof GeminiClientError &&
        (err.kind === 'auth' || err.kind === 'model');
      setErrorState({
        message:
          err instanceof Error
            ? err.message
            : 'خطا در تولید خروجی. لطفاً دوباره امتحان کنید.',
        needsSettings,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (customInstruction?: string) => {
    const instruction = (customInstruction ?? refineInstruction).trim();
    if (!generatedHtml) return;

    if (!apiKey.trim()) {
      setErrorState({
        message: 'کلید API ثبت نشده است. لطفاً ابتدا تنظیمات اتصال را کامل کنید.',
        needsSettings: true,
      });
      onOpenSettings();
      return;
    }

    if (!instruction) {
      setErrorState({
        message: 'لطفاً دستور اصلاح دلخواه خود را در کادر اصلاح سریع بنویسید.',
        needsSettings: false,
      });
      return;
    }

    setIsRefining(true);
    setErrorState(null);

    try {
      const rawResponse = await generateContent({
        apiKey,
        model,
        systemInstruction: buildSystemPrompt(preset, theme),
        parts: [
          {
            text: buildRefinePrompt({
              currentHtml: generatedHtml,
              instruction,
              theme,
            }),
          },
        ],
        temperature: 0.3,
      });

      const cleaned = cleanGeneratedHtml(rawResponse);
      if (!cleaned) {
        setErrorState({
          message: 'اعمال اصلاح ناموفق بود. لطفاً دستور را ساده‌تر بنویسید و دوباره امتحان کنید.',
          needsSettings: false,
        });
        return;
      }

      setGeneratedHtml(cleaned);
      setRefineInstruction('');
      setOutputTab('preview');
    } catch (err) {
      const needsSettings =
        err instanceof GeminiClientError &&
        (err.kind === 'auth' || err.kind === 'model');
      setErrorState({
        message:
          err instanceof Error
            ? err.message
            : 'خطا در اعمال اصلاح سریع. لطفاً دوباره امتحان کنید.',
        needsSettings,
      });
    } finally {
      setIsRefining(false);
    }
  };

  const handleCopyHtml = async () => {
    const htmlToCopy = generatedHtml;
    if (!htmlToCopy) return;

    const ok = await copyText(htmlToCopy);
    setCopyFeedback(ok ? 'copied' : 'failed');
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyFeedback('idle');
    }, 2400);
  };

  const handleDownloadHtml = () => {
    if (!generatedHtml) return;
    const blob = new Blob([generatedHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nikparvar-moodle-${preset === 'auto' ? 'content' : preset}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setRawText('');
    setAttachment(null);
    setGeneratedHtml('');
    setRefineInstruction('');
    setErrorState(null);
    setOutputTab('preview');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isBusy = isGenerating || isRefining;
  const activePreviewHtml =
    generatedHtml || getTemplatePreviewHtml(previewSamplePreset, theme);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Input & Controls Column (Right side in RTL) */}
      <section
        aria-label="ورودی محتوا و انتخاب ظاهر"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="m-0 text-base font-bold text-slate-900">محتوای خام شما</h2>
          {(rawText || attachment || generatedHtml) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              شروع مجدد
            </button>
          )}
        </div>

        {/* Quick sample buttons */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">آزمایش سریع:</span>
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample.id)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {/* Textarea input */}
        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isBusy) {
              e.preventDefault();
              void handleGenerate();
            }
          }}
          rows={8}
          placeholder="متن تکلیف، برنامه هفتگی، اطلاعیه یا راهنمای پروژه را اینجا بنویسید یا از جای دیگر بچسبانید..."
          className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-7 text-slate-900 transition-colors placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 focus:outline-none"
        />

        {/* Optional Image Upload / Drag & Drop */}
        <div className="mt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              void handleSelectImage(file);
            }}
          />

          {!attachment ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                const droppedFile = e.dataTransfer.files?.[0];
                void handleSelectImage(droppedFile);
              }}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                isDraggingOver
                  ? 'border-sky-500 bg-sky-50 text-sky-900'
                  : 'border-slate-300 bg-slate-50/60 text-slate-600 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              <ImagePlus className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="m-0 font-medium text-slate-800">
                  پیوست تصویر برگه یا برنامه (اختیاری)
                </p>
                <p className="m-0 text-xs text-slate-500">
                  کلیک کنید یا عکس را اینجا رها کنید تا متن آن استخراج شود
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <img
                src={attachment.previewUrl}
                alt={attachment.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-sm font-medium text-slate-900">
                  {attachment.name}
                </p>
                <p className="m-0 text-xs text-slate-500">
                  تصویر آماده پردازش · {formatFileSize(attachment.sizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAttachment(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                aria-label="حذف تصویر پیوست"
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <hr className="my-5 border-slate-200" />

        {/* Simple non-technical controls */}
        <div className="space-y-4">
          {/* Content Type */}
          <div>
            <p className="m-0 mb-2 text-xs font-semibold text-slate-700">نوع محتوا</p>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_OPTIONS.map((option) => {
                const isActive = preset === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handlePresetChange(option.id)}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-2.5 text-right transition-colors ${
                      isActive
                        ? 'border-[#162d50] bg-[#162d50] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="block text-sm font-semibold whitespace-nowrap">
                      {option.label}
                    </span>
                    <span
                      className={`mt-0.5 block text-[11px] leading-snug ${
                        isActive ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Switch + Primary Generate Button */}
          <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
            <div>
              <p className="m-0 mb-2 text-xs font-semibold text-slate-700">رنگ‌بندی خروجی</p>
              <div
                role="group"
                aria-label="انتخاب رنگ‌بندی خروجی"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1"
              >
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    theme === 'dark'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  تیره
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    theme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  روشن
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={isBusy}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-700 px-6 py-3 text-sm font-bold whitespace-nowrap text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-65 sm:min-w-[170px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  در حال صفحه‌آرایی...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                  تولید HTML
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Display */}
        {errorState && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="m-0">{errorState.message}</p>
              {errorState.needsSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-red-800 transition-colors hover:bg-red-100"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  باز کردن تنظیمات کلید API
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Output & Live Preview Column (Left side in RTL) */}
      <section
        aria-label="پیش‌نمایش زنده و دریافت خروجی مودل"
        className="flex flex-col gap-4 lg:col-span-7"
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Output Header Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
            {/* Primary & Secondary View Tabs */}
            <div
              role="tablist"
              aria-label="نحوه نمایش خروجی"
              className="inline-flex items-center rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={outputTab === 'preview'}
                onClick={() => setOutputTab('preview')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  outputTab === 'preview'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                پیش‌نمایش زنده
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={outputTab === 'code'}
                onClick={() => setOutputTab('code')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  outputTab === 'code'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                مشاهده کد (پیشرفته)
              </button>
            </div>

            {/* Viewport Toggle + Primary Copy for Moodle CTA */}
            <div className="flex flex-wrap items-center gap-2">
              {outputTab === 'preview' && (
                <div
                  role="group"
                  aria-label="عرض پیش‌نمایش"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1"
                >
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    aria-pressed={viewport === 'desktop'}
                    aria-label="نمایش دسکتاپ"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      viewport === 'desktop'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    دسکتاپ
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    aria-pressed={viewport === 'mobile'}
                    aria-label="نمایش موبایل"
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      viewport === 'mobile'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    موبایل
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleCopyHtml()}
                disabled={!generatedHtml}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162d50] disabled:cursor-not-allowed disabled:opacity-45 ${
                  copyFeedback === 'copied'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#162d50] text-white hover:bg-[#1e3c6b]'
                }`}
              >
                {copyFeedback === 'copied' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    کپی شد!
                  </>
                ) : copyFeedback === 'failed' ? (
                  <>
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    خطا در کپی
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    کپی برای مودل
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Unboxed sample notice before first generation */}
          {!generatedHtml && outputTab === 'preview' && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-600">
              <span>
                پیش‌نمایش نمونه قالب آماده (پس از زدن «تولید HTML»، نتیجه اختصاصی شما اینجا نمایش داده می‌شود)
              </span>
              <div className="flex items-center gap-2">
                {PRESET_OPTIONS.filter((o) => o.id !== 'auto').map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setPreviewSamplePreset(opt.id as Exclude<PresetId, 'auto'>)
                    }
                    className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      previewSamplePreset === opt.id
                        ? 'bg-slate-200 text-slate-900'
                        : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Output Body */}
          {outputTab === 'preview' ? (
            <div className="relative">
              {isBusy && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/75 backdrop-blur-[2px]">
                  <Loader2 className="h-7 w-7 animate-spin text-[#162d50]" />
                  <p className="m-0 text-sm font-semibold text-slate-800">
                    {isRefining
                      ? 'در حال اعمال اصلاحات درخواستی...'
                      : 'در حال طراحی و ساخت کد سازگار با مودل...'}
                  </p>
                </div>
              )}
              <SafeHtmlPreview
                html={activePreviewHtml}
                theme={theme}
                viewport={viewport}
                minHeight={460}
              />
            </div>
          ) : (
            <div className="p-4 sm:p-5">
              {generatedHtml ? (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      این کد بدون تگ‌های اضافی و آماده چسباندن در نمای HTML ویرایشگر مودل است.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyHtml()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        کپی کد
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadHtml}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        دانلود فایل .html
                      </button>
                    </div>
                  </div>
                  <pre
                    dir="ltr"
                    className="m-0 max-h-[500px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-left font-mono text-xs leading-6 text-slate-100"
                  >
                    <code>{generatedHtml}</code>
                  </pre>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center text-sm text-slate-500">
                  هنوز کدی تولید نشده است. متن خود را وارد کرده و دکمه «تولید HTML» را بزنید.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Refinement Bar (appears once HTML is generated) */}
        {generatedHtml && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label
                htmlFor="quick-refine-input"
                className="text-sm font-bold text-slate-900"
              >
                اصلاح سریع خروجی
              </label>
              <span className="text-xs text-slate-500">
                تغییرات دلخواهتان را به زبان ساده بنویسید
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleRefine();
              }}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                id="quick-refine-input"
                type="text"
                value={refineInstruction}
                onChange={(e) => setRefineInstruction(e.target.value)}
                placeholder="مثلاً: رنگ‌ها را ملایم‌تر کن، تاریخ مهلت را پررنگ‌تر کن، پایه نهم باز باشد..."
                disabled={isBusy}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isBusy || !refineInstruction.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRefining ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                اعمال اصلاح
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {REFINEMENT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleRefine(suggestion)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
