export type AudienceRegion = 'india' | 'global';
export type NicheId = 'edu-tech' | 'vlogs' | 'finance-business';

export const USD_TO_INR_RATE = 84;

export interface AudienceOption {
  id: AudienceRegion;
  label: string;
  shortLabel: string;
  subtitle: string;
  rpmNote: string;
}

export const AUDIENCE_OPTIONS: AudienceOption[] = [
  {
    id: 'india',
    label: 'Indian Audience',
    shortLabel: 'Indian',
    subtitle: 'Primarily viewers in India (Hindi / English / Regional)',
    rpmNote: 'Lower ad rates · high view volume',
  },
  {
    id: 'global',
    label: 'Global Audience',
    shortLabel: 'Global',
    subtitle: 'US, UK, Canada, Europe & international English viewers',
    rpmNote: 'Higher Tier-1 ad rates · USD-equivalent shown',
  },
];

export interface NichePreset {
  id: NicheId;
  label: string;
  shortLabel: string;
  rpms: Record<
    AudienceRegion,
    {
      longRpm: number;
      shortRpm: number;
      description: string;
    }
  >;
}

export const NICHE_PRESETS: NichePreset[] = [
  {
    id: 'edu-tech',
    label: 'Education / Tech',
    shortLabel: 'Edu / Tech',
    rpms: {
      india: {
        longRpm: 120,
        shortRpm: 8,
        description: 'Tutorials, coding, exams, gadgets & explainers for Indian viewers.',
      },
      global: {
        longRpm: 650,
        shortRpm: 25,
        description: 'English software, reviews & tech deep-dives reaching global viewers.',
      },
    },
  },
  {
    id: 'vlogs',
    label: 'Vlogs & Lifestyle',
    shortLabel: 'Vlogs',
    rpms: {
      india: {
        longRpm: 50,
        shortRpm: 4,
        description: 'Lifestyle, travel, campus stories & daily vlogs in India.',
      },
      global: {
        longRpm: 320,
        shortRpm: 15,
        description: 'Travel, lifestyle & creator vlogs targeting international viewers.',
      },
    },
  },
  {
    id: 'finance-business',
    label: 'Finance / Business',
    shortLabel: 'Finance',
    rpms: {
      india: {
        longRpm: 240,
        shortRpm: 12,
        description: 'Personal finance, startups, marketing & career content in India.',
      },
      global: {
        longRpm: 1100,
        shortRpm: 35,
        description: 'High-value business, SaaS & investing content for global audiences.',
      },
    },
  },
];

export interface SimulatorState {
  studentName: string;
  audience: AudienceRegion;
  nicheId: NicheId;
  longPerMonth: number;
  longAvgViews: number;
  shortsPerMonth: number;
  shortAvgViews: number;
  longHours: number;
  shortHours: number;
}

export const DEFAULT_SIMULATOR_STATE: SimulatorState = {
  studentName: '',
  audience: 'india',
  nicheId: 'edu-tech',
  longPerMonth: 4,
  longAvgViews: 15000,
  shortsPerMonth: 16,
  shortAvgViews: 25000,
  longHours: 8,
  shortHours: 1.5,
};

export interface ResolvedNiche {
  id: NicheId;
  audience: AudienceRegion;
  audienceLabel: string;
  label: string;
  shortLabel: string;
  longRpm: number;
  shortRpm: number;
  description: string;
}

export interface ProjectionResults {
  displayName: string;
  niche: ResolvedNiche;
  yearlyLongVideos: number;
  yearlyShortVideos: number;
  yearlyLongViews: number;
  yearlyShortViews: number;
  totalYearlyViews: number;
  yearlyLongIncome: number;
  yearlyShortIncome: number;
  projectedYearlyIncome: number;
  monthlyAverageIncome: number;
  projectedYearlyIncomeUSD: number;
  monthlyAverageIncomeUSD: number;
  totalYearlyHours: number;
  weeklyAverageHours: number;
  effectiveHourlyRate: number;
  longIncomeShare: number;
  shortIncomeShare: number;
}

export function getAudienceById(id: AudienceRegion): AudienceOption {
  return AUDIENCE_OPTIONS.find((a) => a.id === id) ?? AUDIENCE_OPTIONS[0];
}

export function getNicheRpm(nicheId: NicheId, audience: AudienceRegion): ResolvedNiche {
  const preset = NICHE_PRESETS.find((n) => n.id === nicheId) ?? NICHE_PRESETS[0];
  const audienceOpt = getAudienceById(audience);
  const rates = preset.rpms[audience];

  return {
    id: preset.id,
    audience,
    audienceLabel: audienceOpt.shortLabel,
    label: preset.label,
    shortLabel: preset.shortLabel,
    longRpm: rates.longRpm,
    shortRpm: rates.shortRpm,
    description: rates.description,
  };
}

export function calculateProjection(state: SimulatorState): ProjectionResults {
  const niche = getNicheRpm(state.nicheId, state.audience);
  const displayName = state.studentName.trim() || 'Future Creator';

  const longPerMonth = Math.max(0, state.longPerMonth);
  const longAvgViews = Math.max(0, state.longAvgViews);
  const shortsPerMonth = Math.max(0, state.shortsPerMonth);
  const shortAvgViews = Math.max(0, state.shortAvgViews);
  const longHours = Math.max(0, state.longHours);
  const shortHours = Math.max(0, state.shortHours);

  const yearlyLongVideos = longPerMonth * 12;
  const yearlyShortVideos = shortsPerMonth * 12;

  const yearlyLongViews = yearlyLongVideos * longAvgViews;
  const yearlyShortViews = yearlyShortVideos * shortAvgViews;
  const totalYearlyViews = yearlyLongViews + yearlyShortViews;

  const yearlyLongIncome = (yearlyLongViews / 1000) * niche.longRpm;
  const yearlyShortIncome = (yearlyShortViews / 1000) * niche.shortRpm;
  const projectedYearlyIncome = yearlyLongIncome + yearlyShortIncome;
  const monthlyAverageIncome = projectedYearlyIncome / 12;

  const projectedYearlyIncomeUSD = projectedYearlyIncome / USD_TO_INR_RATE;
  const monthlyAverageIncomeUSD = monthlyAverageIncome / USD_TO_INR_RATE;

  const totalYearlyHours = (longPerMonth * longHours + shortsPerMonth * shortHours) * 12;
  const weeklyAverageHours = totalYearlyHours / 52;
  const effectiveHourlyRate = totalYearlyHours > 0 ? projectedYearlyIncome / totalYearlyHours : 0;

  const longIncomeShare =
    projectedYearlyIncome > 0 ? (yearlyLongIncome / projectedYearlyIncome) * 100 : 50;
  const shortIncomeShare = projectedYearlyIncome > 0 ? 100 - longIncomeShare : 50;

  return {
    displayName,
    niche,
    yearlyLongVideos,
    yearlyShortVideos,
    yearlyLongViews,
    yearlyShortViews,
    totalYearlyViews,
    yearlyLongIncome,
    yearlyShortIncome,
    projectedYearlyIncome,
    monthlyAverageIncome,
    projectedYearlyIncomeUSD,
    monthlyAverageIncomeUSD,
    totalYearlyHours,
    weeklyAverageHours,
    effectiveHourlyRate,
    longIncomeShare,
    shortIncomeShare,
  };
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const inNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export function formatUSD(amount: number): string {
  return usdFormatter.format(Math.round(amount));
}

export function formatIndianNumber(value: number): string {
  return inNumberFormatter.format(Math.round(value));
}

export function formatCompactIndian(value: number): string {
  if (value >= 10000000) {
    return `${(value / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (value >= 100000) {
    return `${(value / 100000).toFixed(1).replace(/\.0$/, '')} Lakh`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${Math.round(value)}`;
}

export function formatHours(value: number): string {
  if (Number.isInteger(value)) {
    return `${inNumberFormatter.format(value)}`;
  }
  return value.toFixed(1);
}

export function validateStudentName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Student Name is required.';
  }
  if (trimmed.length < 2) {
    return 'Enter at least 2 characters for the name.';
  }
  return null;
}

export function validateMobileNo(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Mobile Number is required.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (!/^[+\d][\d\s-]*$/.test(trimmed)) {
    return 'Enter digits only (optional +, spaces, or dashes).';
  }
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid mobile number (10 to 15 digits).';
  }
  return null;
}

function clampFinite(raw: string | null, min: number, max: number, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function parseInitialStateFromUrl(): SimulatorState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_SIMULATOR_STATE };
  }

  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('name');
  const rawAudience = params.get('audience')?.toLowerCase();
  const rawNiche = params.get('niche')?.toLowerCase();

  let audience: AudienceRegion = DEFAULT_SIMULATOR_STATE.audience;
  let nicheId: NicheId = DEFAULT_SIMULATOR_STATE.nicheId;

  // Support both new ?audience=india|global&niche=edu-tech|vlogs|finance-business
  // and legacy ?niche=india-edu-tech|india-vlogs|global-tech links
  if (rawAudience === 'global' || rawAudience === 'india') {
    audience = rawAudience;
  }

  if (rawNiche === 'india-edu-tech') {
    audience = rawAudience === 'global' ? 'global' : 'india';
    nicheId = 'edu-tech';
  } else if (rawNiche === 'india-vlogs') {
    audience = rawAudience === 'global' ? 'global' : 'india';
    nicheId = 'vlogs';
  } else if (rawNiche === 'global-tech') {
    audience = rawAudience === 'india' ? 'india' : 'global';
    nicheId = 'edu-tech';
  } else if (
    rawNiche === 'edu-tech' ||
    rawNiche === 'vlogs' ||
    rawNiche === 'finance-business'
  ) {
    nicheId = rawNiche;
  }

  return {
    studentName: rawName ? rawName.trim().slice(0, 60) : DEFAULT_SIMULATOR_STATE.studentName,
    audience,
    nicheId,
    longPerMonth: Math.round(
      clampFinite(params.get('long'), 0, 60, DEFAULT_SIMULATOR_STATE.longPerMonth)
    ),
    longAvgViews: Math.round(
      clampFinite(
        params.get('lviews') ?? params.get('longViews'),
        0,
        1000000,
        DEFAULT_SIMULATOR_STATE.longAvgViews
      )
    ),
    shortsPerMonth: Math.round(
      clampFinite(params.get('shorts'), 0, 180, DEFAULT_SIMULATOR_STATE.shortsPerMonth)
    ),
    shortAvgViews: Math.round(
      clampFinite(
        params.get('sviews') ?? params.get('shortViews'),
        0,
        2000000,
        DEFAULT_SIMULATOR_STATE.shortAvgViews
      )
    ),
    longHours: Number(
      clampFinite(
        params.get('lhrs') ?? params.get('longHrs'),
        0,
        60,
        DEFAULT_SIMULATOR_STATE.longHours
      ).toFixed(1)
    ),
    shortHours: Number(
      clampFinite(
        params.get('shrs') ?? params.get('shortHrs'),
        0,
        20,
        DEFAULT_SIMULATOR_STATE.shortHours
      ).toFixed(2)
    ),
  };
}

export function buildShareUrl(state: SimulatorState): string {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();

  const cleanName = state.studentName.trim();
  if (cleanName) {
    params.set('name', cleanName);
  }
  params.set('long', String(state.longPerMonth));
  params.set('shorts', String(state.shortsPerMonth));
  if (state.longAvgViews !== DEFAULT_SIMULATOR_STATE.longAvgViews) {
    params.set('lviews', String(state.longAvgViews));
  }
  if (state.shortAvgViews !== DEFAULT_SIMULATOR_STATE.shortAvgViews) {
    params.set('sviews', String(state.shortAvgViews));
  }
  if (state.longHours !== DEFAULT_SIMULATOR_STATE.longHours) {
    params.set('lhrs', String(state.longHours));
  }
  if (state.shortHours !== DEFAULT_SIMULATOR_STATE.shortHours) {
    params.set('shrs', String(state.shortHours));
  }
  if (state.audience !== DEFAULT_SIMULATOR_STATE.audience) {
    params.set('audience', state.audience);
  }
  if (state.nicheId !== DEFAULT_SIMULATOR_STATE.nicheId) {
    params.set('niche', state.nicheId);
  }

  url.search = params.toString();
  return url.toString();
}
