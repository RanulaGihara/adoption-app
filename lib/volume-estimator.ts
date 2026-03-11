import type {
  SeederConfig,
  VolumeEstimate,
  CDPEventType,
  ScenarioModifiers,
} from "@/lib/seeder-types"

/**
 * Computes a volume estimate that mirrors the two-phase generator model:
 *
 *   Phase 1 (graph numbers):
 *     TimeGridGenerator -> MetricSeriesGenerator -> SegmentSplitGenerator
 *     Output: per-tick counts (views, adds, checkouts, formSubmits)
 *
 *   Phase 2 (CDP events):
 *     EventFactory -> Batcher/Dispatcher
 *     Output: concrete CDP events (VIEW, IDENTITY, ADD, ORDER_CHECKOUT, FORM_SUBMIT)
 *
 * The estimate is deterministic given the config so the user sees stable
 * numbers in the Review step before launching.
 */
export function computeVolumeEstimate(config: SeederConfig): VolumeEstimate {
  const { trafficBaseline, businessModel, scenario, review } = config
  const tw = review.timeWindow
  const hours = tw.relativeHours
  const tickCount = hours * (60 / tw.tickIntervalMinutes)

  // --- Phase 1: graph numbers ---

  // Scale sessions from daily rate to the time window
  const sessionsInWindow = Math.round(
    (trafficBaseline.sessionsPerDay / 24) * hours
  )

  // Average pageviews per session (midpoint of range)
  const avgPagesPerSession =
    (businessModel.sessionsToPageviews[0] + businessModel.sessionsToPageviews[1]) / 2

  const mods: ScenarioModifiers = scenario.modifiers

  // Total views = sessions * pages/session * views multiplier
  const totalViews = Math.round(
    sessionsInWindow * avgPagesPerSession * mods.viewsPerSession
  )

  // Conversion rates from business model (midpoint) scaled by scenario
  const baseCVR =
    (businessModel.conversionRate[0] + businessModel.conversionRate[1]) / 2 / 100

  const totalAdds = Math.round(
    sessionsInWindow * baseCVR * 3 * mods.addToCartRate
  ) // ~3x checkout rate for add-to-cart
  const totalCheckouts = Math.round(
    sessionsInWindow * baseCVR * mods.checkoutSuccessRate
  )
  const totalFormSubmits = Math.round(
    sessionsInWindow * baseCVR * mods.formConversionRate
  )

  // --- Phase 2: CDP event expansion ---

  // Unique visitors = sessions / avg sessions per visitor (accounting for returns)
  const avgSessionsPerVisitor = 1 + (mods.returnRate - 1) * 0.5 // rough heuristic
  const totalVisitors = Math.round(sessionsInWindow / avgSessionsPerVisitor)

  // IDENTITY events: one per unique customer browser at start of window
  const customerShare = 0.35 // ~35% customers, 65% guests
  const identityEvents = Math.round(totalVisitors * customerShare)

  const eventBreakdown: Record<CDPEventType, number> = {
    VIEW: totalViews,
    IDENTITY: identityEvents,
    ADD: totalAdds,
    CONFIRM: 0, // future
    ORDER_CHECKOUT: totalCheckouts,
    FORM_SUBMIT: totalFormSubmits,
    SEARCH: 0, // future
  }

  const totalEvents = Object.values(eventBreakdown).reduce((a, b) => a + b, 0)

  // Segments: base 2 (customer / guest) + 1 per geo region
  const segments = 2 + trafficBaseline.geoRegions.length

  return {
    totalSessions: sessionsInWindow,
    totalVisitors,
    totalEvents,
    eventBreakdown,
    segments,
    timeWindowHours: hours,
    tickCount,
  }
}
