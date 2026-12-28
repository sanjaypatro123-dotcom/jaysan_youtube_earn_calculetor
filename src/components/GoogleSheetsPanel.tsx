import { useState } from 'react';
import {
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Unlink,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  extractSpreadsheetId,
  type ConnectedSheet,
  type SheetEntry,
} from '../lib/googleSheets';

interface GoogleSheetsPanelProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  user: User | null;
  isSigningIn: boolean;
  authNotice: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  connectedSheet: ConnectedSheet | null;
  entries: SheetEntry[];
  isLoadingSheet: boolean;
  sheetError: string | null;
  onConnectExisting: (spreadsheetId: string) => void;
  onRequestCreateSheet: () => void;
  onRefreshEntries: () => void;
  onDisconnectSheet: () => void;
}

function GoogleIcon() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function GoogleSheetsPanel({
  isCheckingAuth,
  needsAuth,
  user,
  isSigningIn,
  authNotice,
  onSignIn,
  onSignOut,
  connectedSheet,
  entries,
  isLoadingSheet,
  sheetError,
  onConnectExisting,
  onRequestCreateSheet,
  onRefreshEntries,
  onDisconnectSheet,
}: GoogleSheetsPanelProps) {
  const [sheetUrlInput, setSheetUrlInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractSpreadsheetId(sheetUrlInput);
    if (!id) {
      setInputError('Paste a valid Google Sheets URL or Spreadsheet ID.');
      return;
    }
    setInputError(null);
    onConnectExisting(id);
  };

  return (
    <section
      id="google-sheet-sync"
      aria-label="Google Sheets Student Records"
      className="bg-white rounded-3xl border border-[#E2E6ED] overflow-hidden shadow-[0_8px_30px_-18px_rgba(5,43,113,0.12)]"
    >
      <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#E7EBF1] flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#052B71] flex items-center gap-2">
            <FileSpreadsheet className="w-4.5 h-4.5 text-[#EEA40C]" aria-hidden="true" />
            <span>Google Sheet Records</span>
          </h2>
          <p className="text-xs text-[#4A5568] mt-1">
            Columns saved: <span className="font-mono-num text-[#052B71]">Date</span>
            <span aria-hidden="true" className="mx-1.5 text-[#9AA6B8]">·</span>
            <span className="font-mono-num text-[#052B71]">Name of student</span>
            <span aria-hidden="true" className="mx-1.5 text-[#9AA6B8]">·</span>
            <span className="font-mono-num text-[#052B71]">Mobile No</span>
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#4A5568] truncate max-w-[180px] sm:max-w-[240px]">
              {user.email || user.displayName}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg font-medium text-[#4A5568] hover:text-[#052B71] hover:bg-[#F5F5F5] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>

      <div className="px-5 py-6 sm:px-8 sm:py-7">
        {isCheckingAuth ? (
          <div className="flex items-center gap-2.5 text-sm text-[#4A5568]">
            <Loader2 className="w-4 h-4 animate-spin text-[#052B71]" />
            <span>Checking Google Sheets connection…</span>
          </div>
        ) : needsAuth ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#052B71]">
                Connect your Google account to save entries to Google Sheets
              </p>
              <p className="text-xs text-[#4A5568] mt-1 leading-relaxed">
                Sign in with Google to link your existing spreadsheet (with headers Date, Name of student, Mobile No) or create a new Google Sheet automatically.
              </p>
              {authNotice && (
                <p
                  role="alert"
                  className="mt-2.5 text-xs font-medium text-[#B42318]"
                >
                  {authNotice}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="gsi-material-button shrink-0"
            >
              <span className="gsi-material-button-state" />
              <span className="gsi-material-button-content-wrapper">
                <span className="gsi-material-button-icon">
                  {isSigningIn ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#052B71]" />
                  ) : (
                    <GoogleIcon />
                  )}
                </span>
                <span className="gsi-material-button-contents">
                  {isSigningIn ? 'Signing in…' : 'Sign in with Google'}
                </span>
              </span>
            </button>
          </div>
        ) : !connectedSheet ? (
          <div className="space-y-5">
            <form onSubmit={handleConnectSubmit} className="space-y-2.5">
              <label
                htmlFor="sheet-url-input"
                className="block text-sm font-semibold text-[#052B71]"
              >
                Paste your existing Google Sheet URL or ID
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="sheet-url-input"
                  type="text"
                  value={sheetUrlInput}
                  onChange={(e) => {
                    setSheetUrlInput(e.target.value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#F5F5F5] border border-[#D4DBE6] text-sm text-[#052B71] placeholder:text-[#7B8698] focus:bg-white focus:outline-none focus:border-[#052B71] focus:ring-2 focus:ring-[#EEA40C]/45 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoadingSheet}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#052B71] hover:bg-[#0A3D96] text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {isLoadingSheet && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Connect Sheet</span>
                </button>
              </div>
              {inputError && (
                <p role="alert" className="text-xs font-medium text-[#B42318]">
                  {inputError}
                </p>
              )}
            </form>

            <div className="pt-4 border-t border-[#E7EBF1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#4A5568]">
                Don&apos;t have a sheet yet? Create a fresh spreadsheet with exact columns <span className="font-mono-num text-[#052B71]">Date, Name of student, Mobile No</span>.
              </p>
              <button
                type="button"
                disabled={isLoadingSheet}
                onClick={onRequestCreateSheet}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#EEA40C] hover:bg-[#F5B52B] text-xs sm:text-sm font-semibold text-[#052B71] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create New Sheet</span>
              </button>
            </div>

            {sheetError && (
              <div
                role="alert"
                className="text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-4 py-3"
              >
                {sheetError}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Connected Sheet header bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7EBF1]">
              <div className="min-w-0">
                <a
                  href={connectedSheet.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#052B71] hover:underline break-all"
                >
                  <span>{connectedSheet.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#4A5568]" aria-hidden="true" />
                </a>
                <p className="text-xs text-[#4A5568] mt-0.5">
                  Tab: <span className="font-mono-num text-[#052B71]">{connectedSheet.sheetTitle}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#9AA6B8]">·</span>
                  {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isLoadingSheet}
                  onClick={onRefreshEntries}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#F5F5F5] hover:bg-[#E8ECF4] text-xs font-semibold text-[#052B71] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingSheet ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={onDisconnectSheet}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#4A5568] hover:text-[#052B71] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Sheet</span>
                </button>
              </div>
            </div>

            {sheetError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-4 py-3"
              >
                <span>{sheetError}</span>
                <button
                  type="button"
                  onClick={onRefreshEntries}
                  className="underline font-semibold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Live Entries Table (zero mocked rows) */}
            {isLoadingSheet && entries.length === 0 ? (
              <div className="space-y-2.5 animate-pulse" aria-label="Loading sheet entries">
                <div className="h-9 bg-[#F5F5F5] rounded-lg" />
                <div className="h-9 bg-[#F5F5F5] rounded-lg" />
                <div className="h-9 bg-[#F5F5F5] rounded-lg" />
              </div>
            ) : entries.length === 0 ? (
              <p className="text-sm text-[#4A5568] py-4 text-center">
                No student entries saved yet. Enter a required Name and Mobile No above, then click <span className="font-semibold text-[#052B71]">Agree &amp; Save</span>.
              </p>
            ) : (
              <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
                <table className="w-full text-left border-collapse min-w-[440px]">
                  <thead>
                    <tr className="border-b border-[#E2E6ED] text-xs font-semibold text-[#4A5568]">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 px-4">Name of student</th>
                      <th className="py-2.5 pl-4 text-right">Mobile No</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF1F6] text-sm">
                    {entries.slice(0, 20).map((row, idx) => (
                      <tr key={`${row.date}-${row.mobileNo}-${idx}`}>
                        <td className="py-3 pr-4 font-mono-num text-xs text-[#4A5568] whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#052B71]">
                          {row.studentName}
                        </td>
                        <td className="py-3 pl-4 font-mono-num text-[#0B1F44] text-right whitespace-nowrap">
                          {row.mobileNo}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
