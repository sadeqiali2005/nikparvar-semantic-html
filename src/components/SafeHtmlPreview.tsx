import { useMemo } from 'react';
import type { PreviewViewport, ThemeMode } from '../tools/semanticHtml/types';

interface SafeHtmlPreviewProps {
  html: string;
  theme: ThemeMode;
  viewport: PreviewViewport;
  minHeight?: number;
}

/**
 * Renders untrusted/AI-generated HTML strictly inside a sandboxed iframe
 * (`sandbox=""` blocks all scripts, forms, popups, and same-origin access).
 * Lightweight Bootstrap 5 utility classes are defined inside `wrappedDoc`
 * purely for accurate offline previewing — never included in copied HTML.
 */
function buildWrappedPreviewDoc(html: string, theme: ThemeMode): string {
  const isDark = theme === 'dark';
  const canvasBg = isDark ? '#0b1626' : '#f1f5f9';
  const baseText = isDark ? '#e2e8f0' : '#1e293b';
  const tableBorder = isDark ? '#334155' : '#dee2e6';
  const tableStripe = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.03)';

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: ${canvasBg};
      color: ${baseText};
      font-family: "Vazirmatn", Tahoma, system-ui, -apple-system, "Segoe UI", sans-serif;
      font-size: 15px;
      line-height: 1.75;
      direction: rtl;
      text-align: right;
    }
    body {
      padding: 16px;
    }
    img { max-width: 100%; height: auto; }
    details > summary {
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      user-select: none;
    }
    details > summary::-webkit-details-marker { display: none; }
    details > summary::after {
      content: "▾";
      font-size: 14px;
      opacity: 0.85;
      transition: transform 0.15s ease;
    }
    details:not([open]) > summary::after {
      transform: rotate(90deg);
    }

    /* Lightweight Bootstrap 5 compatible utility classes for offline Moodle preview */
    .text-white { color: #ffffff !important; }
    .text-dark { color: #212529 !important; }
    .text-muted { color: ${isDark ? '#94a3b8' : '#6c757d'} !important; }
    .text-primary { color: #0d6efd !important; }
    .text-success { color: #198754 !important; }
    .text-warning { color: #b45309 !important; }
    .text-danger { color: #dc3545 !important; }
    .text-center { text-align: center !important; }
    .text-end { text-align: left !important; }
    .text-start { text-align: right !important; }
    .fw-bold { font-weight: 700 !important; }
    .fw-semibold { font-weight: 600 !important; }
    .small { font-size: 0.875em !important; }

    .bg-white { background-color: #ffffff !important; }
    .bg-light { background-color: #f8f9fa !important; }
    .bg-dark { background-color: #212529 !important; }
    .bg-primary { background-color: #0d6efd !important; }
    .bg-success { background-color: #198754 !important; }
    .bg-warning { background-color: #ffc107 !important; }
    .bg-danger { background-color: #dc3545 !important; }
    .bg-info { background-color: #0dcaf0 !important; }
    .bg-primary-subtle { background-color: #cfe2ff !important; color: #084298 !important; }
    .bg-success-subtle { background-color: #d1e7dd !important; color: #0f5132 !important; }
    .bg-warning-subtle { background-color: #fff3cd !important; color: #664d03 !important; }
    .bg-danger-subtle { background-color: #f8d7da !important; color: #842029 !important; }
    .bg-info-subtle { background-color: #cff4fc !important; color: #055160 !important; }

    .rounded { border-radius: 0.375rem !important; }
    .rounded-2 { border-radius: 0.375rem !important; }
    .rounded-3 { border-radius: 0.5rem !important; }
    .rounded-4 { border-radius: 1rem !important; }
    .rounded-pill { border-radius: 50rem !important; }

    .border { border: 1px solid ${tableBorder} !important; }
    .shadow-sm { box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.08) !important; }
    .shadow { box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.12) !important; }

    .p-1 { padding: 0.25rem !important; }
    .p-2 { padding: 0.5rem !important; }
    .p-3 { padding: 1rem !important; }
    .p-4 { padding: 1.5rem !important; }
    .px-2 { padding-left: 0.5rem !important; padding-right: 0.5rem !important; }
    .px-3 { padding-left: 1rem !important; padding-right: 1rem !important; }
    .py-1 { padding-top: 0.25rem !important; padding-bottom: 0.25rem !important; }
    .py-2 { padding-top: 0.5rem !important; padding-bottom: 0.5rem !important; }
    .m-0 { margin: 0 !important; }
    .mb-1 { margin-bottom: 0.25rem !important; }
    .mb-2 { margin-bottom: 0.5rem !important; }
    .mb-3 { margin-bottom: 1rem !important; }
    .mb-4 { margin-bottom: 1.5rem !important; }
    .mt-1 { margin-top: 0.25rem !important; }
    .mt-2 { margin-top: 0.5rem !important; }
    .mt-3 { margin-top: 1rem !important; }

    .d-flex { display: flex !important; }
    .flex-wrap { flex-wrap: wrap !important; }
    .justify-content-between { justify-content: space-between !important; }
    .justify-content-center { justify-content: center !important; }
    .align-items-center { align-items: center !important; }
    .gap-1 { gap: 0.25rem !important; }
    .gap-2 { gap: 0.5rem !important; }
    .gap-3 { gap: 1rem !important; }

    .badge {
      display: inline-block;
      padding: 0.32em 0.68em;
      font-size: 0.78em;
      font-weight: 700;
      line-height: 1.2;
      text-align: center;
      white-space: nowrap;
      vertical-align: baseline;
      border-radius: 0.375rem;
    }

    .table-responsive {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      width: 100%;
    }
    .table {
      width: 100%;
      margin-bottom: 1rem;
      border-collapse: collapse;
      border-color: ${tableBorder};
    }
    .table th, .table td {
      padding: 0.55rem 0.65rem;
      border-bottom: 1px solid ${tableBorder};
      text-align: right;
    }
    .table-bordered th, .table-bordered td {
      border: 1px solid ${tableBorder};
    }
    .table-striped > tbody > tr:nth-of-type(odd) > * {
      background-color: ${tableStripe};
    }

    .alert {
      position: relative;
      padding: 0.85rem 1rem;
      margin-bottom: 1rem;
      border: 1px solid transparent;
      border-radius: 0.5rem;
    }
    .alert-info { background-color: #cff4fc; color: #055160; border-color: #9eeaf9; }
    .alert-warning { background-color: #fff3cd; color: #664d03; border-color: #ffe69c; }
    .alert-success { background-color: #d1e7dd; color: #0f5132; border-color: #a3cfbb; }
    .alert-danger { background-color: #f8d7da; color: #842029; border-color: #f1aeb5; }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;
}

export function SafeHtmlPreview({
  html,
  theme,
  viewport,
  minHeight = 460,
}: SafeHtmlPreviewProps) {
  const wrappedDoc = useMemo(() => buildWrappedPreviewDoc(html, theme), [html, theme]);

  return (
    <div
      className={`flex w-full justify-center overflow-auto rounded-b-xl p-3 sm:p-4 ${
        theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'
      }`}
    >
      <div
        className={`w-full transition-all duration-200 ${
          viewport === 'mobile'
            ? 'max-w-[385px] overflow-hidden rounded-2xl border border-slate-300 shadow-sm'
            : 'max-w-full'
        }`}
      >
        <iframe
          sandbox=""
          srcDoc={wrappedDoc}
          title="پیش‌نمایش خروجی مودل"
          style={{ minHeight: `${minHeight}px` }}
          className={`block w-full border-0 ${
            theme === 'dark' ? 'bg-[#0b1626]' : 'bg-[#f1f5f9]'
          } ${viewport === 'mobile' ? 'rounded-2xl' : 'rounded-lg'}`}
        />
      </div>
    </div>
  );
}
