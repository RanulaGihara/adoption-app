"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import type {
  TrafficBaseline,
  BusinessModelConfig,
  IndustryPresetConfig,
  ScenarioConfig,
  ReviewConfig,
} from "@/lib/seeder-types"
import { SCENARIOS } from "@/lib/seeder-types"

interface WizardState {
  currentStep: number
  trafficBaseline: TrafficBaseline
  businessModel: BusinessModelConfig
  industryPreset: IndustryPresetConfig
  scenario: ScenarioConfig
  review: ReviewConfig
}

interface WizardContextValue extends WizardState {
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  updateTrafficBaseline: (data: Partial<TrafficBaseline>) => void
  updateBusinessModel: (data: Partial<BusinessModelConfig>) => void
  updateIndustryPreset: (data: Partial<IndustryPresetConfig>) => void
  updateScenario: (data: Partial<ScenarioConfig>) => void
  updateReview: (data: Partial<ReviewConfig>) => void
  resetToStep: (step: number) => void
  isRunning: boolean
  setIsRunning: (v: boolean) => void
}

const defaultState: WizardState = {
  currentStep: 1,
  trafficBaseline: {
    tier: "medium",
    sessionsPerDay: 30000,
    geoRegions: ["north-america"],
  },
  businessModel: {
    model: "b2c-ecom",
    mobileTraffic: 70,
    peakHoursBoost: 25,
    sessionsToPageviews: [3, 6],
    conversionRate: [1.5, 3],
  },
  industryPreset: {
    preset: "retail-cpg",
    deviceMix: { mobile: 70, desktop: 28, tablet: 2 },
    peakHours: "6-9pm",
    avgSessionDuration: [2.5, 4],
    primaryConversion: "Purchase",
    secondaryConversion: "Add to cart, start checkout",
    baselineCVR: [1.8, 2.8],
  },
  scenario: {
    type: "high-intent-low-conversion",
    modifiers: SCENARIOS["high-intent-low-conversion"].defaultModifiers,
  },
  review: {
    runId: "",
    syntheticIdPrefix: "seed_",
    installationId: "",
    dryRun: false,
    timeWindow: {
      mode: "relative",
      relativeHours: 6,
      tickIntervalMinutes: 1,
    },
  },
}

const WizardContext = createContext<WizardContextValue | null>(null)

export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WizardState>(defaultState)
  const [isRunning, setIsRunning] = useState(false)

  const setStep = useCallback((step: number) => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(1, Math.min(5, step)),
    }))
  }, [])

  const nextStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.min(5, prev.currentStep + 1),
    }))
  }, [])

  const prevStep = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(1, prev.currentStep - 1),
    }))
  }, [])

  const resetToStep = useCallback((step: number) => {
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(1, Math.min(5, step)),
    }))
  }, [])

  const updateTrafficBaseline = useCallback(
    (data: Partial<TrafficBaseline>) => {
      setState((prev) => ({
        ...prev,
        trafficBaseline: { ...prev.trafficBaseline, ...data },
      }))
    },
    []
  )

  const updateBusinessModel = useCallback(
    (data: Partial<BusinessModelConfig>) => {
      setState((prev) => ({
        ...prev,
        businessModel: { ...prev.businessModel, ...data },
      }))
    },
    []
  )

  const updateIndustryPreset = useCallback(
    (data: Partial<IndustryPresetConfig>) => {
      setState((prev) => ({
        ...prev,
        industryPreset: { ...prev.industryPreset, ...data },
      }))
    },
    []
  )

  const updateScenario = useCallback((data: Partial<ScenarioConfig>) => {
    setState((prev) => ({
      ...prev,
      scenario: { ...prev.scenario, ...data },
    }))
  }, [])

  const updateReview = useCallback((data: Partial<ReviewConfig>) => {
    setState((prev) => ({
      ...prev,
      review: { ...prev.review, ...data },
    }))
  }, [])

  return (
    <WizardContext.Provider
      value={{
        ...state,
        setStep,
        nextStep,
        prevStep,
        resetToStep,
        updateTrafficBaseline,
        updateBusinessModel,
        updateIndustryPreset,
        updateScenario,
        updateReview,
        isRunning,
        setIsRunning,
      }}
    >
      {children}
    </WizardContext.Provider>
  )
}

export function useWizard() {
  const ctx = useContext(WizardContext)
  if (!ctx) throw new Error("useWizard must be used within WizardProvider")
  return ctx
}
