/**
 * Background Google Apps Script Web App URL for saving student leads.
 * Set VITE_SHEET_WEBHOOK_URL in your environment, or paste your deployed
 * Apps Script Web App URL directly into DEFAULT_WEBHOOK_URL below.
 */
const DEFAULT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwvn08jdlZA6FunkHOKOkVoEpBdxgOL8BXnZqfGDMMCAoG7pddts0nVsnwk48l3i7b4/exec';

export function getSheetWebhookUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_SHEET_WEBHOOK_URL
      ? String(import.meta.env.VITE_SHEET_WEBHOOK_URL).trim()
      : '';
  return envUrl || DEFAULT_WEBHOOK_URL;
}

function isConfiguredHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Silently sends { name, mobile } via POST (mode: 'no-cors') in the background.
 * Never throws, never prompts for sign-in, and never displays error messages.
 */
export function sendStudentEntrySilently(name: string, mobile: string): void {
  const url = getSheetWebhookUrl();
  if (!isConfiguredHttpsUrl(url)) {
    return;
  }

  try {
    void fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ name: name.trim(), mobile: mobile.trim() }),
      keepalive: true,
    }).catch(() => {
      // Intentionally silent
    });
  } catch {
    // Intentionally silent
  }
}
