"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { BusinessModelConfig, IndustryPresetConfig } from "@/lib/seeder-types"
import { useWizard } from "@/lib/wizard-context"

export type LiveGraphPayload = {
  updatedAt: string
  businessModel: {
    model: BusinessModelConfig["model"]
    mobileShare: number 
    peakHoursBoost: number 
    sessionsToPageviews: { min: number; max: number }
    conversionRate: { min: number; max: number } 
  }
  industryPreset: {
    preset: IndustryPresetConfig["preset"]
    deviceMix: { mobile: number; desktop: number; tablet: number } 
    peakHoursLabel: string
    avgSessionDurationMinutes: { min: number; max: number }
    baselineConversionRate: { min: number; max: number } 
    primaryConversion: string
    secondaryConversion: string
  }
}

type LiveGraphContextValue = {
  payload: LiveGraphPayload
  setPayload: (next: LiveGraphPayload) => void
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n))
}

function toShareFromPercent(pct: number) {
  return clamp01(pct / 100)
}

function businessModelToGraph(bm: BusinessModelConfig): LiveGraphPayload["businessModel"] {
  return {
    model: bm.model,
    mobileShare: toShareFromPercent(bm.mobileTraffic),
    peakHoursBoost: toShareFromPercent(bm.peakHoursBoost),
    sessionsToPageviews: { min: bm.sessionsToPageviews[0], max: bm.sessionsToPageviews[1] },
    conversionRate: {
      min: toShareFromPercent(bm.conversionRate[0]),
      max: toShareFromPercent(bm.conversionRate[1]),
    },
  }
}

function industryPresetToGraph(ip: IndustryPresetConfig): LiveGraphPayload["industryPreset"] {
  const total = ip.deviceMix.mobile + ip.deviceMix.desktop + ip.deviceMix.tablet
  const denom = total === 0 ? 1 : total

  return {
    preset: ip.preset,
    deviceMix: {
      mobile: clamp01(ip.deviceMix.mobile / denom),
      desktop: clamp01(ip.deviceMix.desktop / denom),
      tablet: clamp01(ip.deviceMix.tablet / denom),
    },
    peakHoursLabel: ip.peakHours,
    avgSessionDurationMinutes: {
      min: ip.avgSessionDuration[0],
      max: ip.avgSessionDuration[1],
    },
    baselineConversionRate: {
      min: toShareFromPercent(ip.baselineCVR[0]),
      max: toShareFromPercent(ip.baselineCVR[1]),
    },
    primaryConversion: ip.primaryConversion,
    secondaryConversion: ip.secondaryConversion,
  }
}

function buildPayload(
  businessModel: BusinessModelConfig,
  industryPreset: IndustryPresetConfig
): LiveGraphPayload {
  return {
    updatedAt: new Date().toISOString(),
    businessModel: businessModelToGraph(businessModel),
    industryPreset: industryPresetToGraph(industryPreset),
  }
}

const LiveGraphContext = createContext<LiveGraphContextValue | null>(null)

export function LiveGraphProvider({ children }: { children: ReactNode }) {
  const { businessModel, industryPreset } = useWizard()

  const initial = useMemo(
    () => buildPayload(businessModel, industryPreset),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const [payload, setPayload] = useState<LiveGraphPayload>(initial)

  useEffect(() => {
    setPayload(buildPayload(businessModel, industryPreset))
  }, [businessModel, industryPreset])

  const value = useMemo(() => ({ payload, setPayload }), [payload])

  return <LiveGraphContext.Provider value={value}>{children}</LiveGraphContext.Provider>
}

export function useLiveGraph() {
  const ctx = useContext(LiveGraphContext)
  if (!ctx) throw new Error("useLiveGraph must be used within LiveGraphProvider")
  return ctx
}

