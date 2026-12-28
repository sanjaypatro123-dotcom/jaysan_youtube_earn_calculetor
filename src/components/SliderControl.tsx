import { useEffect, useState, type CSSProperties } from 'react';

interface SliderControlProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  prefix?: string;
  onChange: (nextValue: number) => void;
  formatTick?: (val: number) => string;
}

export function SliderControl({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  unit,
  prefix,
  onChange,
  formatTick,
}: SliderControlProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  const progress = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;
  const sliderStyle = { '--slider-progress': `${progress}%` } as CSSProperties;

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onChange(Math.min(max, Math.max(min, parsed)));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (draft.trim() === '' || !Number.isFinite(Number(draft))) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, Number(draft)));
    const stepStr = String(step);
    const decimals = stepStr.includes('.') ? stepStr.split('.')[1].length : 0;
    const normalized = decimals > 0 ? Number(clamped.toFixed(decimals)) : Math.round(clamped);
    onChange(normalized);
    setDraft(String(normalized));
  };

  const displayMin = formatTick ? formatTick(min) : String(min);
  const displayMax = formatTick ? formatTick(max) : String(max);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="block text-sm font-semibold text-[#052B71] leading-snug"
          >
            {label}
          </label>
          {hint && (
            <p className="text-xs text-[#4A5568] mt-0.5 leading-snug">{hint}</p>
          )}
        </div>

        <div className="flex items-center shrink-0 border border-[#D4DBE6] focus-within:border-[#052B71] focus-within:ring-2 focus-within:ring-[#EEA40C]/45 rounded-lg bg-[#F5F5F5] px-2.5 min-h-[44px] transition-colors">
          {prefix && (
            <span className="text-xs text-[#4A5568] mr-1 select-none">{prefix}</span>
          )}
          <input
            id={id}
            type="number"
            inputMode={step < 1 ? 'decimal' : 'numeric'}
            min={min}
            max={max}
            step={step}
            value={isFocused ? draft : String(value)}
            onFocus={() => {
              setIsFocused(true);
              setDraft(String(value));
            }}
            onChange={(e) => handleTextChange(e.target.value)}
            onBlur={handleBlur}
            className="w-[74px] sm:w-[84px] bg-transparent text-right font-mono-num text-sm font-semibold text-[#052B71] focus:outline-none"
          />
          {unit && (
            <span className="text-xs text-[#4A5568] ml-1.5 whitespace-nowrap select-none">
              {unit}
            </span>
          )}
        </div>
      </div>

      <div className="pt-0.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const next = Number(e.target.value);
            onChange(next);
            if (!isFocused) setDraft(String(next));
          }}
          aria-label={`${label} slider`}
          style={sliderStyle}
          className="sim-slider"
        />
        <div className="flex items-center justify-between -mt-2 text-[11px] font-mono-num text-[#68707D] select-none">
          <span>
            {displayMin}
            {unit ? ` ${unit}` : ''}
          </span>
          <span>
            {displayMax}
            {unit ? ` ${unit}` : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
