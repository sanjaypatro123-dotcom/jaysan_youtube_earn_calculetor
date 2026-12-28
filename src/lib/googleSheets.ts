export const SHEET_HEADERS = ['Date', 'Name of student', 'Mobile No'] as const;

export interface ConnectedSheet {
  spreadsheetId: string;
  title: string;
  sheetTitle: string;
  url: string;
}

export interface SheetEntry {
  date: string;
  studentName: string;
  mobileNo: string;
}

export class SheetsApiError extends Error {
  status: number;
  reason?: string;
  constructor(message: string, status: number, reason?: string) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
    this.reason = reason;
  }
}

export function isInsufficientScopeError(err: unknown): boolean {
  if (!(err instanceof SheetsApiError)) return false;
  const msg = err.message.toLowerCase();
  const reason = (err.reason ?? '').toUpperCase();
  return (
    err.status === 401 ||
    reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' ||
    msg.includes('insufficient authentication scopes') ||
    msg.includes('insufficient permission') ||
    msg.includes('invalid_scope')
  );
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Full Google Sheets URL
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }

  // Raw spreadsheet ID
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function quoteSheetName(name: string): string {
  return `'${name.replace(/'/g, "''")}'`;
}

async function parseError(res: Response, fallback: string): Promise<SheetsApiError> {
  let detail = fallback;
  let reason: string | undefined;
  try {
    const json = await res.json();
    if (json?.error?.message) {
      detail = String(json.error.message);
    }
    const details = Array.isArray(json?.error?.details) ? json.error.details : [];
    const withReason = details.find((d: { reason?: string }) => typeof d?.reason === 'string');
    if (withReason?.reason) {
      reason = String(withReason.reason);
    } else if (Array.isArray(json?.error?.errors) && json.error.errors[0]?.reason) {
      reason = String(json.error.errors[0].reason);
    }
  } catch {
    // Keep fallback message
  }
  return new SheetsApiError(detail, res.status, reason);
}

export async function fetchSheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<ConnectedSheet> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,properties.title,spreadsheetUrl,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Could not access that Google Sheet.');
  }

  const data = await res.json();
  const firstSheetTitle = data?.sheets?.[0]?.properties?.title;
  if (!firstSheetTitle) {
    throw new SheetsApiError('The spreadsheet has no worksheet tabs.', 400);
  }

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    title: data?.properties?.title || 'Connected Sheet',
    sheetTitle: firstSheetTitle,
    url:
      data?.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`,
  };
}

export async function createStudentSheet(
  accessToken: string,
  title = 'JaySan Digital - Student Entries'
): Promise<ConnectedSheet> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'Entries',
            gridProperties: {
              rowCount: 1000,
              columnCount: 10,
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    throw await parseError(createRes, 'Failed to create a new Google Sheet.');
  }

  const created = await createRes.json();
  const spreadsheetId: string = created.spreadsheetId;
  const sheetTitle: string = created?.sheets?.[0]?.properties?.title || 'Entries';
  const url: string =
    created?.spreadsheetUrl ||
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`;

  // Write the exact header row requested by the user: Date, Name of student, Mobile No
  const range = `${quoteSheetName(sheetTitle)}!A1:C1`;
  const headerRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [[...SHEET_HEADERS]],
      }),
    }
  );

  if (!headerRes.ok) {
    throw await parseError(headerRes, 'Sheet created, but headers could not be written.');
  }

  return { spreadsheetId, title, sheetTitle, url };
}

export async function readSheetEntries(
  accessToken: string,
  sheet: ConnectedSheet
): Promise<{ entries: SheetEntry[]; hasHeaders: boolean }> {
  const range = `${quoteSheetName(sheet.sheetTitle)}!A1:C200`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      sheet.spreadsheetId
    )}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Could not read entries from the Google Sheet.');
  }

  const data = await res.json();
  const rows: string[][] = Array.isArray(data?.values) ? data.values : [];

  if (rows.length === 0) {
    return { entries: [], hasHeaders: false };
  }

  const firstRow = rows[0].map((cell) => String(cell ?? '').trim().toLowerCase());
  const looksLikeHeader =
    firstRow.includes('date') ||
    firstRow.some((c) => c.includes('name')) ||
    firstRow.some((c) => c.includes('mobile'));

  const dataRows = looksLikeHeader ? rows.slice(1) : rows;
  const entries: SheetEntry[] = dataRows
    .map((r) => ({
      date: String(r[0] ?? '').trim(),
      studentName: String(r[1] ?? '').trim(),
      mobileNo: String(r[2] ?? '').trim(),
    }))
    .filter((entry) => entry.date || entry.studentName || entry.mobileNo)
    .reverse(); // Newest entries at top

  return { entries, hasHeaders: looksLikeHeader };
}

export async function ensureHeaderRow(
  accessToken: string,
  sheet: ConnectedSheet
): Promise<void> {
  const range = `${quoteSheetName(sheet.sheetTitle)}!A1:C1`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      sheet.spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [[...SHEET_HEADERS]],
      }),
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Failed to add column headers to the sheet.');
  }
}

export async function appendSheetEntry(
  accessToken: string,
  sheet: ConnectedSheet,
  entry: SheetEntry,
  shouldWriteHeadersFirst: boolean
): Promise<void> {
  if (shouldWriteHeadersFirst) {
    await ensureHeaderRow(accessToken, sheet);
  }

  const range = `${quoteSheetName(sheet.sheetTitle)}!A:C`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      sheet.spreadsheetId
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [[entry.date, entry.studentName, entry.mobileNo]],
      }),
    }
  );

  if (!res.ok) {
    throw await parseError(res, 'Failed to save student entry to Google Sheets.');
  }
}

export function formatEntryDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}
