import { Check, Link2, Sparkles } from 'lucide-react';
import { ConfettiCanvas } from './ConfettiCanvas';
import {
  formatCompactIndian,
  formatHours,
  formatIndianNumber,
  formatINR,
  formatUSD,
  type ProjectionResults,
} from '../utils/simulator';

const BRAND_LOGO_PATH = '/assets/aistudio/Final_Logo_PNG_4b7bc255.png';

interface GrandCeremonyCardProps {
  results: ProjectionResults;
  confettiKey: number;
  onReplayConfetti: () => void;
  onCopyShareLink: () => void;
  copied: boolean;
}

export function GrandCeremonyCard({
  results,
  confettiKey,
  onReplayConfetti,
  onCopyShareLink,
  copied,
}: GrandCeremonyCardProps) {
  return (
    <section
      aria-label="JaySan Digital Projected Yearly Income Result"
      className="ceremony-card ceremony-enter relative overflow-hidden rounded-3xl text-white shadow-[0_24px_56px_-18px_rgba(5,43,113,0.42)]"
    >
      {/* Crisp golden-yellow hairline inset */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-[#EEA40C]/35"
      />

      {/* Celebratory confetti burst layer */}
      <ConfettiCanvas burstKey={confettiKey} />

      <div className="relative z-10 px-5 py-7 sm:px-9 sm:py-9 md:px-11 md:py-10">
        {/* Top Row: Brand Logo + Tagline + subtle actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src={BRAND_LOGO_PATH}
                alt="JaySan Digital"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg sm:text-xl font-semibold text-white leading-tight">
                JaySan <span className="text-[#FFD266]">Digital</span>
              </p>
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#FFD266] mt-0.5">
                BRAND. MARKET. SCALE.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReplayConfetti}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[38px] px-3.5 rounded-full bg-white/10 hover:bg-white/18 active:scale-[0.98] text-xs font-medium text-white transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EEA40C]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFD266]" aria-hidden="true" />
              <span>Celebrate</span>
            </button>

            <button
              type="button"
              onClick={onCopyShareLink}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[38px] px-4 rounded-full bg-[#EEA40C] hover:bg-[#F5B52B] active:scale-[0.98] text-xs font-semibold text-[#052B71] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Centerpiece Projected Yearly Income Result (no trophy image, no "Presented to Future Creator") */}
        <div className="mt-7 sm:mt-8 pt-6 sm:pt-7 border-t border-white/15 text-center">
          <p className="text-xs sm:text-sm text-[#DCE6F7] mb-2">
            Projected Yearly Income
          </p>
          <div className="font-mono-num text-[2.5rem] leading-[1.08] sm:text-5xl md:text-[3.75rem] font-semibold tracking-tight text-[#FFD266] break-all sm:break-normal">
            {formatINR(results.projectedYearlyIncome)}
          </div>
          {results.niche.audience === 'global' && (
            <p className="mt-2 font-mono-num text-xs sm:text-sm font-medium text-[#FFD266]/85">
              ≈ {formatUSD(results.projectedYearlyIncomeUSD)} USD / yr
              <span aria-hidden="true" className="mx-1.5 text-white/30">
                ·
              </span>
              {formatUSD(results.monthlyAverageIncomeUSD)} / mo
            </p>
          )}
          <p className="mt-2.5 text-xs sm:text-sm text-[#C7D6F0]">
            {results.niche.audienceLabel}
            <span aria-hidden="true" className="mx-1.5 text-white/35">
              ·
            </span>
            {results.niche.shortLabel}
            <span aria-hidden="true" className="mx-1.5 text-white/35">
              ·
            </span>
            {formatIndianNumber(results.yearlyLongVideos)} long &amp; {formatIndianNumber(results.yearlyShortVideos)} shorts/yr
          </p>
        </div>

        {/* Clean 3-column metrics strip separated by subtle hairlines */}
        <div className="mt-7 sm:mt-8 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-white/15">
          <div className="sm:pr-6 flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
            <span className="text-xs text-[#C7D6F0]">Monthly Average</span>
            <div>
              <p className="font-mono-num text-xl sm:text-2xl font-semibold text-white text-right sm:text-left">
                {formatINR(results.monthlyAverageIncome)}
              </p>
              <p className="text-[11px] text-[#B3C6E7] mt-0.5 text-right sm:text-left font-mono-num">
                {results.niche.audience === 'global'
                  ? `≈ ${formatUSD(results.monthlyAverageIncomeUSD)} USD/mo`
                  : 'per month average'}
              </p>
            </div>
          </div>

          <div className="sm:px-6 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/12 flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
            <span className="text-xs text-[#C7D6F0]">Total Yearly Views</span>
            <div>
              <p className="font-mono-num text-xl sm:text-2xl font-semibold text-white text-right sm:text-left">
                {formatIndianNumber(results.totalYearlyViews)}
              </p>
              <p className="text-[11px] text-[#B3C6E7] mt-0.5 text-right sm:text-left font-mono-num">
                {formatCompactIndian(results.yearlyLongViews)} long
                <span aria-hidden="true" className="mx-1 text-white/35">
                  ·
                </span>
                {formatCompactIndian(results.yearlyShortViews)} shorts
              </p>
            </div>
          </div>

          <div className="sm:pl-6 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/12 flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
            <span className="text-xs text-[#C7D6F0]">Production Hours</span>
            <div>
              <p className="font-mono-num text-xl sm:text-2xl font-semibold text-white text-right sm:text-left">
                {formatHours(results.totalYearlyHours)}{' '}
                <span className="text-sm font-normal text-[#C7D6F0]">hrs/yr</span>
              </p>
              <p className="text-[11px] text-[#B3C6E7] mt-0.5 text-right sm:text-left font-mono-num">
                {formatHours(results.weeklyAverageHours)} hrs/wk
                {results.totalYearlyHours > 0 && (
                  <>
                    <span aria-hidden="true" className="mx-1 text-white/35">
                      ·
                    </span>
                    {formatINR(results.effectiveHourlyRate)}/hr
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Income source breakdown bar */}
        <div className="mt-6 pt-5 border-t border-white/12">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs mb-2.5">
            <span className="text-[#FFD266] font-mono-num">
              Long Videos: {formatINR(results.yearlyLongIncome)} ({Math.round(results.longIncomeShare)}%)
            </span>
            <span className="text-[#B8D4FF] font-mono-num">
              Shorts: {formatINR(results.yearlyShortIncome)} ({Math.round(results.shortIncomeShare)}%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full overflow-hidden bg-white/15 flex">
            <div
              className="h-full bg-[#EEA40C] transition-[width] duration-200 ease-out"
              style={{
                width: `${
                  results.projectedYearlyIncome > 0 ? results.longIncomeShare : 50
                }%`,
              }}
            />
            <div
              className="h-full bg-[#8BB8FF] transition-[width] duration-200 ease-out"
              style={{
                width: `${
                  results.projectedYearlyIncome > 0 ? results.shortIncomeShare : 50
                }%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
