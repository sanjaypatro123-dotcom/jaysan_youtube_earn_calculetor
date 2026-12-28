import { useCallback, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, Save } from 'lucide-react';
import { GrandCeremonyCard } from './components/GrandCeremonyCard';
import { SliderControl } from './components/SliderControl';
import { sendStudentEntrySilently } from './utils/sheetWebhook';
import {
  AUDIENCE_OPTIONS,
  buildShareUrl,
  calculateProjection,
  DEFAULT_SIMULATOR_STATE,
  formatCompactIndian,
  formatHours,
  NICHE_PRESETS,
  parseInitialStateFromUrl,
  USD_TO_INR_RATE,
  validateMobileNo,
  validateStudentName,
  type AudienceRegion,
  type NicheId,
  type SimulatorState,
} from './utils/simulator';

const BRAND_LOGO_PATH = '/assets/aistudio/Final_Logo_PNG_4b7bc255.png';

export default function App() {
  const [state, setState] = useState<SimulatorState>(() => parseInitialStateFromUrl());
  const [mobileNo, setMobileNo] = useState('');
  const [touchedFields, setTouchedFields] = useState<{
    name: boolean;
    mobile: boolean;
  }>({ name: false, mobile: false });
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const [confettiKey, setConfettiKey] = useState(1);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const lastSubmittedKeyRef = useRef<string>('');

  const results = useMemo(() => calculateProjection(state), [state]);
  const nameError = validateStudentName(state.studentName);
  const mobileError = validateMobileNo(mobileNo);

  const updateField = useCallback(
    <K extends keyof SimulatorState>(key: K, value: SimulatorState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Deduplicated silent background POST (never shows sign-in prompts or error messages)
  const submitEntryInBackground = useCallback((nameValue: string, mobileValue: string) => {
    const cleanName = nameValue.trim();
    const cleanMobile = mobileValue.trim();
    if (validateStudentName(cleanName) || validateMobileNo(cleanMobile)) {
      return;
    }
    const key = `${cleanName}|${cleanMobile}`;
    if (lastSubmittedKeyRef.current === key) {
      return;
    }
    lastSubmittedKeyRef.current = key;
    sendStudentEntrySilently(cleanName, cleanMobile);
  }, []);

  const handleFieldBlur = useCallback(
    (field: 'name' | 'mobile') => {
      setTouchedFields((prev) => ({ ...prev, [field]: true }));
      submitEntryInBackground(state.studentName, mobileNo);
    },
    [state.studentName, mobileNo, submitEntryInBackground]
  );

  const handleReplayConfetti = useCallback(() => {
    submitEntryInBackground(state.studentName, mobileNo);
    setConfettiKey((k) => k + 1);
  }, [state.studentName, mobileNo, submitEntryInBackground]);

  const handleReset = useCallback(() => {
    setState({ ...DEFAULT_SIMULATOR_STATE });
    setMobileNo('');
    setTouchedFields({ name: false, mobile: false });
    setSavedConfirmed(false);
    lastSubmittedKeyRef.current = '';
    setConfettiKey((k) => k + 1);
  }, []);

  const requireStudentDetails = useCallback((): boolean => {
    setTouchedFields({ name: true, mobile: true });
    if (validateStudentName(state.studentName)) {
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    if (validateMobileNo(mobileNo)) {
      mobileInputRef.current?.focus();
      mobileInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  }, [state.studentName, mobileNo]);

  const handleCopyShareLink = useCallback(async () => {
    submitEntryInBackground(state.studentName, mobileNo);
    if (!requireStudentDetails()) return;
    const shareUrl = buildShareUrl(state);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    }
  }, [requireStudentDetails, state, mobileNo, submitEntryInBackground]);

  const handleAgreeAndSave = useCallback(() => {
    if (!requireStudentDetails()) return;
    submitEntryInBackground(state.studentName, mobileNo);
    setSavedConfirmed(true);
    setConfettiKey((k) => k + 1);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setSavedConfirmed(false), 3000);
    document
      .getElementById('ceremony-result')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [requireStudentDetails, submitEntryInBackground, state.studentName, mobileNo]);

  const handleAudienceChange = (audience: AudienceRegion) => {
    updateField('audience', audience);
  };

  const handleNicheChange = (id: NicheId) => {
    updateField('nicheId', id);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#0B1F44] flex flex-col">
      {/* Crisp White Brand Header: Logo top-left + "Calculate Your Yearly Earning" on same line */}
      <header className="w-full bg-white border-b border-[#E2E6ED]">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <a
              href="#top"
              aria-label="JaySan Digital Home"
              className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#052B71] rounded-lg"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt="JaySan Digital — Brand. Market. Scale."
                className="h-10 sm:h-14 w-auto object-contain"
              />
            </a>
            <span
              aria-hidden="true"
              className="h-7 sm:h-8 w-px bg-[#D4DBE6] shrink-0"
            />
            <h1 className="font-display text-[15px] sm:text-xl md:text-[1.45rem] font-semibold tracking-tight text-[#052B71] leading-tight whitespace-nowrap truncate">
              Calculate Your Yearly Earning
            </h1>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset simulator"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold text-[#052B71] bg-[#F5F5F5] hover:bg-[#E8ECF4] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#052B71]"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-12 sm:pb-16 space-y-6 sm:space-y-8"
      >
        {/* Step 1: Input Details & Live Simulator Controls */}
        <section
          id="simulator-controls"
          aria-label="Live YouTube Income Simulator Controls"
          className="bg-white rounded-3xl border border-[#E2E6ED] overflow-hidden shadow-[0_8px_30px_-18px_rgba(5,43,113,0.12)]"
        >
          {/* Target Audience (Indian / Global) + Niche RPM Selector */}
          <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#E7EBF1] space-y-5">
            {/* Indian / Global Audience Switch */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2.5">
                <h2 className="text-base font-semibold text-[#052B71]">
                  Target Audience
                </h2>
                <p className="text-xs text-[#4A5568]">
                  Switches RPM rates between Indian and international viewers
                </p>
              </div>

              <div
                role="group"
                aria-label="Select Target Audience: Indian or Global"
                className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F5F5F5] rounded-2xl"
              >
                {AUDIENCE_OPTIONS.map((opt) => {
                  const isActive = state.audience === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleAudienceChange(opt.id)}
                      className={`min-h-[48px] px-4 py-2 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#052B71] ${
                        isActive
                          ? 'bg-[#052B71] text-white shadow-sm'
                          : 'bg-transparent text-[#243452] hover:bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold whitespace-nowrap">
                        {opt.label}
                      </span>
                      <span
                        className={`text-[11px] leading-tight hidden sm:block ${
                          isActive ? 'text-[#FFD266]' : 'text-[#4A5568]'
                        }`}
                      >
                        {opt.rpmNote}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Niche Preset Selector (values adapt automatically to Indian / Global) */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2.5">
                <h3 className="text-sm font-semibold text-[#052B71]">
                  Content Niche &amp; RPM
                </h3>
                <p className="text-xs text-[#4A5568] font-mono-num">
                  {results.niche.audienceLabel}: Long ₹{results.niche.longRpm} · Shorts ₹{results.niche.shortRpm} per 1,000 views
                </p>
              </div>

              <div
                role="group"
                aria-label="Select Content Niche"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-[#F5F5F5] rounded-2xl"
              >
                {NICHE_PRESETS.map((preset) => {
                  const isActive = state.nicheId === preset.id;
                  const rates = preset.rpms[state.audience];
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleNicheChange(preset.id)}
                      className={`min-h-[52px] px-4 py-2.5 rounded-xl text-left sm:text-center transition-all cursor-pointer flex sm:flex-col items-center sm:items-center justify-between gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#052B71] ${
                        isActive
                          ? 'bg-[#EEA40C] text-[#052B71] shadow-sm'
                          : 'bg-transparent text-[#243452] hover:bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold whitespace-nowrap">
                        {preset.label}
                      </span>
                      <span
                        className={`text-xs font-mono-num whitespace-nowrap ${
                          isActive ? 'text-[#052B71]/85 font-semibold' : 'text-[#4A5568]'
                        }`}
                      >
                        ₹{rates.longRpm} / ₹{rates.shortRpm}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#4A5568]">
                {results.niche.description}
              </p>
            </div>
          </div>

          {/* 01. Student Name & Mobile No (Both Required) */}
          <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#E7EBF1]">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
              <h2 className="text-base font-semibold text-[#052B71]">
                01. Student Details
              </h2>
              <p className="text-xs text-[#4A5568]">
                Name and Mobile No are required
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-sm font-medium text-[#052B71] mb-1.5"
                >
                  Student Name <span className="text-[#B42318]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="student-name"
                  type="text"
                  required
                  aria-required="true"
                  aria-invalid={touchedFields.name && Boolean(nameError)}
                  maxLength={60}
                  value={state.studentName}
                  onBlur={() => handleFieldBlur('name')}
                  onChange={(e) => {
                    updateField('studentName', e.target.value);
                    if (savedConfirmed) setSavedConfirmed(false);
                  }}
                  placeholder="Enter full name"
                  className={`w-full min-h-[48px] px-4 rounded-xl bg-[#F5F5F5] border text-base font-medium text-[#052B71] placeholder:text-[#7B8698] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                    touchedFields.name && nameError
                      ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/25'
                      : 'border-[#D4DBE6] focus:border-[#052B71] focus:ring-[#EEA40C]/45'
                  }`}
                />
                {touchedFields.name && nameError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="student-mobile"
                  className="block text-sm font-medium text-[#052B71] mb-1.5"
                >
                  Mobile No <span className="text-[#B42318]">*</span>
                </label>
                <input
                  ref={mobileInputRef}
                  id="student-mobile"
                  type="tel"
                  inputMode="tel"
                  required
                  aria-required="true"
                  aria-invalid={touchedFields.mobile && Boolean(mobileError)}
                  maxLength={20}
                  value={mobileNo}
                  onBlur={() => handleFieldBlur('mobile')}
                  onChange={(e) => {
                    setMobileNo(e.target.value);
                    if (savedConfirmed) setSavedConfirmed(false);
                  }}
                  placeholder="+91 98765 43210"
                  className={`w-full min-h-[48px] px-4 rounded-xl bg-[#F5F5F5] border font-mono-num text-base font-medium text-[#052B71] placeholder:font-sans placeholder:text-[#7B8698] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                    touchedFields.mobile && mobileError
                      ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/25'
                      : 'border-[#D4DBE6] focus:border-[#052B71] focus:ring-[#EEA40C]/45'
                  }`}
                />
                {touchedFields.mobile && mobileError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                    {mobileError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 02 & 03 Side-by-side on desktop, stacked cleanly on mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x divide-[#E7EBF1] border-b border-[#E7EBF1]">
            {/* 02. Long Videos per Month & Average Views */}
            <div className="px-5 py-5 sm:px-8 sm:py-6 border-b lg:border-b-0 border-[#E7EBF1]">
              <div className="mb-5 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-[#052B71]">
                  02. Long Videos
                </h2>
                <span className="text-xs text-[#4A5568] font-mono-num">
                  ₹{results.niche.longRpm} RPM
                </span>
              </div>

              <div className="space-y-6">
                <SliderControl
                  id="long-per-month"
                  label="Long Videos per Month"
                  hint={`${state.longPerMonth * 12} long videos per year`}
                  value={state.longPerMonth}
                  min={0}
                  max={30}
                  step={1}
                  unit="videos"
                  onChange={(val) => updateField('longPerMonth', Math.round(val))}
                />

                <SliderControl
                  id="long-avg-views"
                  label="Average Views per Long Video"
                  hint={`${formatCompactIndian(results.yearlyLongViews)} yearly long views`}
                  value={state.longAvgViews}
                  min={0}
                  max={250000}
                  step={1000}
                  unit="views"
                  onChange={(val) => updateField('longAvgViews', Math.round(val))}
                  formatTick={(val) => (val === 0 ? '0' : `${Math.round(val / 1000)}K`)}
                />
              </div>
            </div>

            {/* 03. Shorts per Month & Average Views */}
            <div className="px-5 py-5 sm:px-8 sm:py-6">
              <div className="mb-5 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-[#052B71]">
                  03. YouTube Shorts
                </h2>
                <span className="text-xs text-[#4A5568] font-mono-num">
                  ₹{results.niche.shortRpm} RPM
                </span>
              </div>

              <div className="space-y-6">
                <SliderControl
                  id="shorts-per-month"
                  label="Shorts per Month"
                  hint={`${state.shortsPerMonth * 12} shorts per year`}
                  value={state.shortsPerMonth}
                  min={0}
                  max={90}
                  step={1}
                  unit="shorts"
                  onChange={(val) => updateField('shortsPerMonth', Math.round(val))}
                />

                <SliderControl
                  id="short-avg-views"
                  label="Average Views per Short"
                  hint={`${formatCompactIndian(results.yearlyShortViews)} yearly short views`}
                  value={state.shortAvgViews}
                  min={0}
                  max={500000}
                  step={2500}
                  unit="views"
                  onChange={(val) => updateField('shortAvgViews', Math.round(val))}
                  formatTick={(val) => (val === 0 ? '0' : `${Math.round(val / 1000)}K`)}
                />
              </div>
            </div>
          </div>

          {/* 04. Average Production Hours */}
          <div className="px-5 py-5 sm:px-8 sm:py-6">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <h2 className="text-base font-semibold text-[#052B71]">
                04. Production Hours per Video
              </h2>
              <p className="text-xs text-[#4A5568]">
                Average time to plan, shoot, edit, and upload each video.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
              <SliderControl
                id="long-hours"
                label="Hours per Long Video"
                hint={`${formatHours(state.longPerMonth * state.longHours)} hrs/month on long videos`}
                value={state.longHours}
                min={0}
                max={40}
                step={0.5}
                unit="hrs"
                onChange={(val) => updateField('longHours', Number(val.toFixed(1)))}
              />

              <SliderControl
                id="short-hours"
                label="Hours per Short Video"
                hint={`${formatHours(state.shortsPerMonth * state.shortHours)} hrs/month on shorts`}
                value={state.shortHours}
                min={0}
                max={10}
                step={0.25}
                unit="hrs"
                onChange={(val) => updateField('shortHours', Number(val.toFixed(2)))}
              />
            </div>
          </div>
        </section>

        {/* Action bar below data entry sheet and before the result card */}
        <div className="flex flex-col items-center gap-3 py-1">
          <button
            type="button"
            onClick={handleAgreeAndSave}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[52px] px-8 rounded-2xl bg-[#052B71] hover:bg-[#0A3D96] active:scale-[0.99] text-base font-semibold text-white shadow-[0_10px_28px_-10px_rgba(5,43,113,0.45)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEA40C] focus-visible:ring-offset-2"
          >
            {savedConfirmed ? (
              <>
                <Check className="w-4.5 h-4.5 text-[#FFD266]" aria-hidden="true" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-4.5 h-4.5 text-[#FFD266]" aria-hidden="true" />
                <span>Agree &amp; Save</span>
              </>
            )}
          </button>
        </div>

        {/* Bottom Result: JaySan Digital Result Card */}
        <div id="ceremony-result">
          <GrandCeremonyCard
            results={results}
            confettiKey={confettiKey}
            onReplayConfetti={handleReplayConfetti}
            onCopyShareLink={handleCopyShareLink}
            copied={copied}
          />
        </div>

        {/* Quiet JaySan Digital footer & formula note */}
        <footer
          id="formula-note"
          className="px-1 sm:px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4A5568] leading-relaxed"
        >
          <p>
            <span className="font-semibold text-[#052B71]">JaySan Digital</span>
            <span aria-hidden="true" className="mx-1.5 text-[#9AA6B8]">
              ·
            </span>
            Yearly Income = (Long Views ÷ 1,000 × Long RPM) + (Short Views ÷ 1,000 × Short RPM). Illustrative estimates in INR (₹){state.audience === 'global' ? ` · Global USD ref: $1 = ₹${USD_TO_INR_RATE}` : ''}.
          </p>
          <p className="font-mono-num shrink-0 text-[#052B71]">
            Supports ?name=&amp;long=&amp;shorts=&amp;audience=
          </p>
        </footer>
      </main>
    </div>
  );
}
