// ---------------------------------------------------------------------------
// Traffic tier
// ---------------------------------------------------------------------------
export type TrafficTier = "small" | "medium" | "large"

export type GeoRegion =
  | "north-america"
  | "europe"
  | "asia-pacific"
  | "latin-america"
  | "middle-east-africa"

// ---------------------------------------------------------------------------
// Business model
// ---------------------------------------------------------------------------
export type BusinessModel = "b2c-ecom" | "b2b-leadgen" | "hybrid"

// ---------------------------------------------------------------------------
// Industry
// ---------------------------------------------------------------------------
export type IndustryPreset =
  | "retail-cpg"
  | "travel-leisure"
  | "commercial-banking"
  | "healthcare"

// ---------------------------------------------------------------------------
// CDP Event types (Phase 2 output)
// ---------------------------------------------------------------------------
export type CDPEventType =
  | "VIEW"
  | "IDENTITY"
  | "ADD"
  | "CONFIRM"
  | "ORDER_CHECKOUT"
  | "FORM_SUBMIT"
  | "SEARCH"

// ---------------------------------------------------------------------------
// Scenario -- drives Phase 1 graph number generation
// ---------------------------------------------------------------------------
export type ScenarioType =
  | "high-intent-low-conversion"
  | "segment-growing"
  | "lead-gen"

/** Numeric multipliers relative to baseline that Phase 1 generators consume */
export interface ScenarioModifiers {
  viewsPerSession: number     // multiplier vs baseline (1.0 = baseline)
  returnRate: number           // multiplier vs baseline
  timeOnPage: number           // multiplier vs baseline
  addToCartRate: number        // multiplier vs baseline  (N/A scenarios use 1.0)
  checkoutSuccessRate: number  // multiplier vs baseline
  formConversionRate: number   // multiplier vs baseline  (N/A scenarios use 1.0)
}

// ---------------------------------------------------------------------------
// Configs for each wizard step
// ---------------------------------------------------------------------------
export interface TrafficBaseline {
  tier: TrafficTier
  sessionsPerDay: number
  geoRegions: GeoRegion[]
}

export interface BusinessModelConfig {
  model: BusinessModel
  mobileTraffic: number
  peakHoursBoost: number
  sessionsToPageviews: [number, number]
  conversionRate: [number, number]
}

export interface IndustryPresetConfig {
  preset: IndustryPreset
  deviceMix: { mobile: number; desktop: number; tablet: number }
  peakHours: string
  avgSessionDuration: [number, number]
  primaryConversion: string
  secondaryConversion: string
  baselineCVR: [number, number]
}

export interface ScenarioConfig {
  type: ScenarioType
  modifiers: ScenarioModifiers
}

/** Time window for the seeding run (Phase 1 input) */
export interface TimeWindow {
  mode: "relative" | "absolute"
  relativeHours: number        // e.g. 6 = "last 6 hours"
  tickIntervalMinutes: number  // e.g. 1 = per-minute counts
}

export interface ReviewConfig {
  runId: string
  syntheticIdPrefix: string
  installationId: string       // scopes all seeded data for later clear
  dryRun: boolean
  timeWindow: TimeWindow
}

// ---------------------------------------------------------------------------
// Aggregate config
// ---------------------------------------------------------------------------
export interface SeederConfig {
  trafficBaseline: TrafficBaseline
  businessModel: BusinessModelConfig
  industryPreset: IndustryPresetConfig
  scenario: ScenarioConfig
  review: ReviewConfig
}

// ---------------------------------------------------------------------------
// Phase 1 output — per-tick graph numbers
// ---------------------------------------------------------------------------
export interface TickCounts {
  tick: number               // minute offset from start
  timestamp: string          // ISO string
  views: number
  adds: number
  checkouts: number
  formSubmits: number
  viewsBySegment: { customer: number; guest: number }
  checkoutsBySegment: { customer: number; guest: number }
}

// ---------------------------------------------------------------------------
// Volume estimate shown in Review step
// ---------------------------------------------------------------------------
export interface VolumeEstimate {
  totalSessions: number
  totalVisitors: number
  totalEvents: number
  eventBreakdown: Record<CDPEventType, number>
  segments: number
  timeWindowHours: number
  tickCount: number
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------
export const TRAFFIC_TIER_DATA: Record<
  TrafficTier,
  {
    label: string
    sessionsPerDay: [number, number]
    sessionsPerHour: [number, number]
    description: string
  }
> = {
  small: {
    label: "Small - Tier 1-3",
    sessionsPerDay: [3000, 7500],
    sessionsPerHour: [125, 300],
    description: "SMB, pilot, regional brand",
  },
  medium: {
    label: "Medium - Tier 4-5",
    sessionsPerDay: [20000, 50000],
    sessionsPerHour: [850, 2100],
    description: "Mid-market, strong digital presence",
  },
  large: {
    label: "Large - Tier 6+",
    sessionsPerDay: [120000, 300000],
    sessionsPerHour: [5000, 12500],
    description: "Enterprise, global brand",
  },
}

export const GEO_REGIONS: Record<GeoRegion, string> = {
  "north-america": "North America",
  europe: "Europe",
  "asia-pacific": "Asia Pacific",
  "latin-america": "Latin America",
  "middle-east-africa": "Middle East & Africa",
}

export const BUSINESS_MODELS: Record<
  BusinessModel,
  { label: string; description: string }
> = {
  "b2c-ecom": {
    label: "B2C / E-Commerce",
    description: "Consumer-facing online retail",
  },
  "b2b-leadgen": {
    label: "B2B / Lead Gen",
    description: "Business-to-business lead generation",
  },
  hybrid: {
    label: "Hybrid",
    description: "Combined B2C and B2B model",
  },
}

export const INDUSTRY_PRESETS: Record<
  IndustryPreset,
  { label: string; icon: string }
> = {
  "retail-cpg": { label: "Retail / CPG", icon: "ShoppingCart" },
  "travel-leisure": { label: "Travel & Leisure", icon: "Plane" },
  "commercial-banking": { label: "Commercial Banking", icon: "Landmark" },
  healthcare: { label: "Healthcare", icon: "Heart" },
}

// ---------------------------------------------------------------------------
// Scenarios with structured Phase 1 modifiers + Phase 2 event mapping
// ---------------------------------------------------------------------------
export interface ScenarioDefinition {
  label: string
  description: string
  /** Short narrative shown to the user */
  demoStory: string
  /** Which Phase 1 multipliers this scenario applies */
  defaultModifiers: ScenarioModifiers
  /** Which CDP event types Phase 2 will emit for this scenario */
  cdpEvents: CDPEventType[]
  /** Human-readable indicator badges (direction + metric) */
  indicators: { metric: string; direction: "up" | "down" }[]
}

export const SCENARIOS: Record<ScenarioType, ScenarioDefinition> = {
  "high-intent-low-conversion": {
    label: "High Intent / Low Conversion",
    description:
      "Users show strong engagement and intent but drop off before completing checkout.",
    demoStory:
      "Users are highly engaged -- viewing products, returning frequently, adding to cart -- but they are not completing checkout.",
    defaultModifiers: {
      viewsPerSession: 2.5,   // ~3.8 PDP views vs 1.5 baseline
      returnRate: 1.7,        // 42% vs 25% baseline
      timeOnPage: 2.0,        // 2:30 vs 1:00 baseline
      addToCartRate: 2.0,     // 32% vs 16% baseline
      checkoutSuccessRate: 0.4, // 8% vs 22% baseline
      formConversionRate: 1.0,
    },
    cdpEvents: ["VIEW", "IDENTITY", "ADD", "ORDER_CHECKOUT"],
    indicators: [
      { metric: "PDP views/session", direction: "up" },
      { metric: "Return rate", direction: "up" },
      { metric: "Time-on-page", direction: "up" },
      { metric: "Add to cart", direction: "up" },
      { metric: "Checkout success", direction: "down" },
    ],
  },
  "segment-growing": {
    label: "Segment is Growing / Missed Opportunities",
    description:
      "Emerging audience with growing traffic and healthy engagement, but low conversion.",
    demoStory:
      "We are successfully reaching a new region and traffic is growing, but we are not converting -- we are missing the opportunity.",
    defaultModifiers: {
      viewsPerSession: 1.1,
      returnRate: 0.8,
      timeOnPage: 1.1,
      addToCartRate: 0.6,
      checkoutSuccessRate: 0.4,  // 1.4% vs 3.2% site-wide
      formConversionRate: 0.5,
    },
    cdpEvents: ["VIEW", "IDENTITY", "ADD", "ORDER_CHECKOUT"],
    indicators: [
      { metric: "Campaign reach (new region)", direction: "up" },
      { metric: "Engagement", direction: "up" },
      { metric: "Conversion rate", direction: "down" },
    ],
  },
  "lead-gen": {
    label: "Lead Generation",
    description:
      "Strong engagement on lead-gen content with solid form conversions.",
    demoStory:
      "We are seeing strong engagement on lead-generation content, and form conversions are solid -- this is working and we should invest more.",
    defaultModifiers: {
      viewsPerSession: 1.3,
      returnRate: 1.2,
      timeOnPage: 2.0,         // 3:20 vs 1:40 baseline
      addToCartRate: 1.0,
      checkoutSuccessRate: 1.0,
      formConversionRate: 3.0, // 18% vs 6% baseline
    },
    cdpEvents: ["VIEW", "IDENTITY", "FORM_SUBMIT"],
    indicators: [
      { metric: "Time-on-page", direction: "up" },
      { metric: "Form conversion", direction: "up" },
      { metric: "Funnel completion", direction: "up" },
    ],
  },
}

export const SESSION_DISTRIBUTION = [
  { hour: "00-05", multiplier: 0.3, label: "Night" },
  { hour: "06-08", multiplier: 0.6, label: "Early AM" },
  { hour: "09-11", multiplier: 1.1, label: "Morning Peak" },
  { hour: "12-14", multiplier: 1.0, label: "Midday" },
  { hour: "15-17", multiplier: 1.1, label: "Afternoon" },
  { hour: "18-21", multiplier: 1.3, label: "Evening Peak" },
  { hour: "22-23", multiplier: 0.7, label: "Late Night" },
]

export const WIZARD_STEPS = [
  { id: 1, title: "Traffic Baseline", description: "Set volume & geography" },
  { id: 2, title: "Business Model", description: "Choose audience type" },
  { id: 3, title: "Industry Preset", description: "Apply industry defaults" },
  { id: 4, title: "Scenario", description: "Select analytics narrative" },
  { id: 5, title: "Review & Run", description: "Confirm and execute" },
] as const
