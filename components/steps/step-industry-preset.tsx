"use client"

import { useWizard } from "@/lib/wizard-context"
import {
  INDUSTRY_PRESETS,
  SESSION_DISTRIBUTION,
  type IndustryPreset,
} from "@/lib/seeder-types"
import { cn } from "@/lib/utils"
import { ShoppingCart, Plane, Landmark, Heart } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
} from "recharts"

const PRESET_ICONS: Record<IndustryPreset, typeof ShoppingCart> = {
  "retail-cpg": ShoppingCart,
  "travel-leisure": Plane,
  "commercial-banking": Landmark,
  healthcare: Heart,
}

const PRESET_DEFAULTS: Record<
  IndustryPreset,
  {
    deviceMix: { mobile: number; desktop: number; tablet: number }
    peakHours: string
    avgSessionDuration: [number, number]
    primaryConversion: string
    secondaryConversion: string
    baselineCVR: [number, number]
  }
> = {
  "retail-cpg": {
    deviceMix: { mobile: 70, desktop: 28, tablet: 2 },
    peakHours: "6-9pm local",
    avgSessionDuration: [2.5, 4],
    primaryConversion: "Purchase",
    secondaryConversion: "Add to cart, start checkout",
    baselineCVR: [1.8, 2.8],
  },
  "travel-leisure": {
    deviceMix: { mobile: 60, desktop: 38, tablet: 2 },
    peakHours: "7-10pm",
    avgSessionDuration: [4, 7],
    primaryConversion: "Booking",
    secondaryConversion: "Search, quote",
    baselineCVR: [1.2, 2.0],
  },
  "commercial-banking": {
    deviceMix: { mobile: 40, desktop: 55, tablet: 5 },
    peakHours: "9am-4pm",
    avgSessionDuration: [3, 5],
    primaryConversion: "Form submit (MQL)",
    secondaryConversion: "Calculator use, content download",
    baselineCVR: [0.4, 1.0],
  },
  healthcare: {
    deviceMix: { mobile: 65, desktop: 32, tablet: 3 },
    peakHours: "8-11am, 6-9pm",
    avgSessionDuration: [2, 4],
    primaryConversion: "Appointment request",
    secondaryConversion: "Provider search",
    baselineCVR: [0.8, 1.5],
  },
}

export function StepIndustryPreset() {
  const { industryPreset, updateIndustryPreset } = useWizard()

  const handlePresetSelect = (preset: IndustryPreset) => {
    const defaults = PRESET_DEFAULTS[preset]
    updateIndustryPreset({ preset, ...defaults })
  }

  const currentPreset = PRESET_DEFAULTS[industryPreset.preset]

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Industry Preset
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select an industry to apply recommended defaults for device mix, session behavior, and conversions.
        </p>
      </div>

      {/* Preset cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(Object.entries(INDUSTRY_PRESETS) as [IndustryPreset, (typeof INDUSTRY_PRESETS)[IndustryPreset]][]).map(
          ([key, data]) => {
            const Icon = PRESET_ICONS[key]
            const isSelected = industryPreset.preset === key
            const defaults = PRESET_DEFAULTS[key]

            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetSelect(key)}
                className={cn(
                  "group relative flex flex-col gap-3 rounded border p-4 text-left transition-all",
                  isSelected
                    ? "border-primary bg-accent"
                    : "border-border bg-card hover:border-primary/30"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-sm font-medium text-foreground">
                  {data.label}
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  CVR {defaults.baselineCVR[0]}{'--'}{defaults.baselineCVR[1]}%
                </div>
                {isSelected && (
                  <div className="absolute -top-px -right-px h-3 w-3 rounded-bl rounded-tr bg-primary" />
                )}
              </button>
            )
          }
        )}
      </div>

      {/* Preset detail panel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Dimension Table */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recommended Defaults
          </h3>
          <div className="flex flex-col gap-2">
            {[
              { label: "Device Mix", value: `${currentPreset.deviceMix.mobile}% mobile / ${currentPreset.deviceMix.desktop}% desktop / ${currentPreset.deviceMix.tablet}% tablet` },
              { label: "Peak Hours", value: currentPreset.peakHours },
              { label: "Avg Session", value: `${currentPreset.avgSessionDuration[0]}--${currentPreset.avgSessionDuration[1]} min` },
              { label: "Primary Conv.", value: currentPreset.primaryConversion },
              { label: "Secondary", value: currentPreset.secondaryConversion },
              { label: "Baseline CVR", value: `${currentPreset.baselineCVR[0]}--${currentPreset.baselineCVR[1]}%` },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded bg-muted px-3 py-2"
              >
                <span className="text-xs text-muted-foreground">
                  {row.label}
                </span>
                <span className="font-mono text-xs font-medium text-foreground">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Session distribution chart */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Session Distribution (Hourly Multiplier)
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SESSION_DISTRIBUTION}>
                <XAxis
                  dataKey="hour"
                  tick={{ fontSize: 10, fill: "rgba(0,0,0,0.5)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "rgba(0,0,0,0.5)" }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 1.5]}
                />
                <Bar dataKey="multiplier" radius={[3, 3, 0, 0]}>
                  {SESSION_DISTRIBUTION.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        entry.multiplier >= 1.1
                          ? "#5548D9"
                          : "#DDDDDD"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Peak hours
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-border" />
              Off-peak
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
