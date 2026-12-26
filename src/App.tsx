import { useState } from 'react';
import { KeyRound, Settings } from 'lucide-react';
import { PrivacyBanner } from './components/PrivacyBanner';
import { SettingsModal } from './components/SettingsModal';
import {
  getApiKey,
  getSelectedModel,
} from './lib/storage';
import { SemanticHtmlTool } from './tools/semanticHtml/SemanticHtmlTool';

export default function App() {
  const [apiKey, setApiKey] = useState<string>(() => getApiKey());
  const [model, setModel] = useState<string>(() => getSelectedModel());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const hasApiKey = apiKey.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f9] text-slate-900">
      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="text-base font-bold whitespace-nowrap text-[#162d50] no-underline sm:text-lg"
          >
            صفحه‌آرای هوشمند مودل
          </a>

          <span className="hidden text-sm font-medium whitespace-nowrap text-slate-500 md:inline">
            دستیار محتوای معلمان مدرسه نیک‌پرور
          </span>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162d50]"
          >
            <Settings className="h-4 w-4 text-slate-600" aria-hidden="true" />
            تنظیمات کلید API
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-5 space-y-3">
          {/* First-run clear guidance banner when no API key is registered */}
          {!hasApiKey && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
              <div className="flex items-start gap-2.5">
                <KeyRound
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                  aria-hidden="true"
                />
                <p className="m-0 leading-relaxed">
                  برای شروع کار، ابتدا کلید رایگان Google AI Studio خود را ثبت کنید. کلید شما فقط در مرورگر همین دستگاه ذخیره می‌شود.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#162d50] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#1e3c6b]"
              >
                ثبت کلید API
              </button>
            </div>
          )}

          <PrivacyBanner />
        </div>

        {/* Modular tool entry */}
        <SemanticHtmlTool
          apiKey={apiKey}
          model={model}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </main>

      <footer className="mt-6 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>مدرسه نیک‌پرور · ابزار صفحه‌آرایی محتوای آموزشی مودل</span>
          <span>تمامی پردازش‌ها مستقیماً بین مرورگر شما و حساب گوگل شما انجام می‌شود</span>
        </div>
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSaved={({ apiKey: nextKey, model: nextModel }) => {
          setApiKey(nextKey);
          setModel(nextModel);
        }}
      />
    </div>
  );
}
