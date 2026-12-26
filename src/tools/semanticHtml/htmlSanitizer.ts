/**
 * Cleans and hardens AI-generated HTML fragments so they are safe and clean
 * to paste directly into the Moodle rich-text editor.
 */

const FORBIDDEN_TAG_BLOCKS = [
  /<script\b[^>]*>[\s\S]*?<\/script>/gi,
  /<style\b[^>]*>[\s\S]*?<\/style>/gi,
  /<head\b[^>]*>[\s\S]*?<\/head>/gi,
  /<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi,
  /<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi,
  /<object\b[^>]*>[\s\S]*?<\/object>/gi,
  /<embed\b[^>]*>[\s\S]*?<\/embed>/gi,
];

const FORBIDDEN_VOID_OR_WRAPPER_TAGS = [
  /<!doctype[^>]*>/gi,
  /<\/?html\b[^>]*>/gi,
  /<\/?body\b[^>]*>/gi,
  /<link\b[^>]*\/?>/gi,
  /<meta\b[^>]*\/?>/gi,
  /<title\b[^>]*>[\s\S]*?<\/title>/gi,
  /<base\b[^>]*\/?>/gi,
];

function stripMarkdownFences(raw: string): string {
  let text = raw.trim();

  // If the entire output is wrapped in ```html ... ``` or ``` ... ```
  const fullFenceMatch = text.match(/^```(?:html|htm|xml)?\s*\r?\n([\s\S]*?)\r?\n?```$/i);
  if (fullFenceMatch && fullFenceMatch[1]) {
    text = fullFenceMatch[1].trim();
  } else {
    // Strip leading/trailing fences if present with minor extra text
    text = text.replace(/^```(?:html|htm|xml)?\s*/i, '');
    text = text.replace(/\s*```\s*$/i, '');
  }

  return text.trim();
}

function stripFontFamilyDeclarations(html: string): string {
  return html.replace(/style\s*=\s*(["'])([\s\S]*?)\1/gi, (_match, quote: string, styleBody: string) => {
    const cleanedDeclarations = styleBody
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part.length > 0 && !/^font-family\s*:/i.test(part));

    if (cleanedDeclarations.length === 0) {
      return '';
    }

    return `style=${quote}${cleanedDeclarations.join('; ')}${quote}`;
  });
}

function stripEventHandlersAndUnsafeUrls(html: string): string {
  // Remove inline event handlers (onclick, onload, onerror, etc.)
  let cleaned = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Neutralize javascript: or vbscript: links
  cleaned = cleaned.replace(
    /(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript):[^"']*\2/gi,
    '$1=$2#$2',
  );

  return cleaned;
}

export function cleanGeneratedHtml(raw: string): string {
  let html = stripMarkdownFences(raw);

  // If the model wrote intro text before the first HTML tag, slice from the first opening tag
  const firstTagIdx = html.search(/<(?:div|section|article|table|details|header|h[1-6]|p|ul|ol)\b/i);
  if (firstTagIdx > 0) {
    html = html.slice(firstTagIdx);
  }

  // Remove any trailing prose after the last closing tag
  const lastTagCloseIdx = html.lastIndexOf('>');
  if (lastTagCloseIdx !== -1 && lastTagCloseIdx < html.length - 1) {
    html = html.slice(0, lastTagCloseIdx + 1);
  }

  for (const pattern of FORBIDDEN_TAG_BLOCKS) {
    html = html.replace(pattern, '');
  }

  for (const pattern of FORBIDDEN_VOID_OR_WRAPPER_TAGS) {
    html = html.replace(pattern, '');
  }

  html = stripEventHandlersAndUnsafeUrls(html);
  html = stripFontFamilyDeclarations(html);

  // Ensure empty style="" remnants are tidied
  html = html.replace(/\s{2,}(?=style=|>)/g, ' ');

  return html.trim();
}
