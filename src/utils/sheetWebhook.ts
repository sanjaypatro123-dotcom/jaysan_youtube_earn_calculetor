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

const LAST_SUBMITTED_STORAGE_KEY = 'jaysan_last_submitted_entry';
let lastSubmittedEntryKey: string | null = null;

function getLastSubmittedKey(): string | null {
  if (lastSubmittedEntryKey !== null) {
    return lastSubmittedEntryKey;
  }
  try {
    const stored =
      typeof window !== 'undefined'
        ? window.sessionStorage.getItem(LAST_SUBMITTED_STORAGE_KEY)
        : null;
    if (stored) {
      lastSubmittedEntryKey = stored;
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return null;
}

function setLastSubmittedKey(key: string): void {
  lastSubmittedEntryKey = key;
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(LAST_SUBMITTED_STORAGE_KEY, key);
    }
  } catch {
    // Ignore storage access errors in restricted frames
  }
}

/**
 * Silently sends { name, mobile } via POST (mode: 'no-cors') in the background.
 * Only sends when Name is non-empty and Mobile No has at least 10 digits,
 * and skips duplicate submissions matching the last submitted name|mobile key.
 * Never throws, never prompts for sign-in, and never displays error messages.
 */
export function sendStudentEntrySilently(name: string, mobile: string): void {
  const cleanName = name.trim();
  const cleanMobile = mobile.trim();
  const digits = cleanMobile.replace(/\D/g, '');

  if (!cleanName || digits.length < 10) {
    return;
  }

  const entryKey = `${cleanName}|${cleanMobile}`;
  if (getLastSubmittedKey() === entryKey) {
    return;
  }

  const url = getSheetWebhookUrl();
  if (!isConfiguredHttpsUrl(url)) {
    return;
  }

  setLastSubmittedKey(entryKey);

  try {
    void fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ name: cleanName, mobile: cleanMobile }),
      keepalive: true,
    }).catch(() => {
      // Intentionally silent
    });
  } catch {
    // Intentionally silent
  }
}
