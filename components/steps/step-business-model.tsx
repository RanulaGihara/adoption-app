"use client"

import { useWizard } from "@/lib/wizard-context"
import {
  BUSINESS_MODELS,
  type BusinessModel,
} from "@/lib/seeder-types"
import { cn } from "@/lib/utils"
import { Slider } from "@/components/ui/slider"
import {
  ShoppingBag,
  Briefcase,
  Layers,
} from "lucide-react"

const MODEL_ICONS: Record<BusinessModel, typeof ShoppingBag> = {
  "b2c-ecom": ShoppingBag,
  "b2b-leadgen": Briefcase,
  hybrid: Layers,
}

const MODEL_DEFAULTS: Record<
  BusinessModel,
  { mobile: number; peak: number; pages: [number, number]; cvr: [number, number] }
> = {
  "b2c-ecom": { mobile: 70, peak: 25, pages: [3, 6], cvr: [1.5, 3] },
  "b2b-leadgen": { mobile: 42, peak: 35, pages: [2, 4], cvr: [0.3, 1.2] },
  hybrid: { mobile: 55, peak: 20, pages: [3, 5], cvr: [0.8, 2] },
}

export function StepBusinessModel() {
  const { businessModel, updateBusinessModel } = useWizard()

  const handleModelSelect = (model: BusinessModel) => {
    const defaults = MODEL_DEFAULTS[model]
    updateBusinessModel({
      model,
      mobileTraffic: defaults.mobile,
      peakHoursBoost: defaults.peak,
      sessionsToPageviews: defaults.pages,
      conversionRate: defaults.cvr,
    })
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Business Model
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose the audience model to shape traffic patterns and conversion behaviors.
        </p>
      </div>

      {/* Model selection */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(Object.entries(BUSINESS_MODELS) as [BusinessModel, (typeof BUSINESS_MODELS)[BusinessModel]][]).map(
          ([key, data]) => {
            const Icon = MODEL_ICONS[key]
            const isSelected = businessModel.model === key
            const defaults = MODEL_DEFAULTS[key]

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleModelSelect(key)}
                className={cn(
                  "group relative flex flex-col gap-4 rounded border p-5 text-left transition-all",
                  isSelected
                    ? "border-primary bg-accent"
                    : "border-border bg-card hover:border-primary/30"
                )}
              >
                <div className="flex items-center gap-3">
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
                  <div>
                    <div className="text-sm font-medium text-foreground">{data.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {data.description}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded bg-muted px-2 py-1.5">
                    <span className="text-muted-foreground">Mobile: </span>
                    <span className="font-mono font-medium text-foreground">{defaults.mobile}%</span>
                  </div>
                  <div className="rounded bg-muted px-2 py-1.5">
                    <span className="text-muted-foreground">CVR: </span>
                    <span className="font-mono font-medium text-foreground">
                      {defaults.cvr[0]}{'--'}{defaults.cvr[1]}%
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <div className="absolute -top-px -right-px h-3 w-3 rounded-bl rounded-tr bg-primary" />
                )}
              </button>
            )
          }
        )}
      </div>

      {/* Fine-tune sliders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Mobile traffic */}
        <div className="rounded border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Mobile Traffic %
            </label>
            <span className="font-mono text-lg font-semibold text-primary">
              {businessModel.mobileTraffic}%
            </span>
          </div>
          <Slider
            value={[businessModel.mobileTraffic]}
            onValueChange={([v]) => updateBusinessModel({ mobileTraffic: v })}
            min={10}
            max={95}
            step={1}
          />
          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            <span>10%</span>
            <span>95%</span>
          </div>
        </div>

        {/* Peak hours boost */}
        <div className="rounded border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Peak Hours Boost
            </label>
            <span className="font-mono text-lg font-semibold text-primary">
              +{businessModel.peakHoursBoost}%
            </span>
          </div>
          <Slider
            value={[businessModel.peakHoursBoost]}
            onValueChange={([v]) => updateBusinessModel({ peakHoursBoost: v })}
            min={0}
            max={50}
            step={1}
          />
          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            <span>0%</span>
            <span>50%</span>
          </div>
        </div>

        {/* Sessions to pageviews range */}
        <div className="rounded border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {'Sessions -> Pageviews'}
            </label>
            <span className="font-mono text-lg font-semibold text-primary">
              {businessModel.sessionsToPageviews[0]}{'--'}{businessModel.sessionsToPageviews[1]}
            </span>
          </div>
          <Slider
            value={businessModel.sessionsToPageviews}
            onValueChange={([a, b]) =>
              updateBusinessModel({ sessionsToPageviews: [a, b] })
            }
            min={1}
            max={15}
            step={1}
          />
          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            <span>1</span>
            <span>15</span>
          </div>
        </div>

        {/* Conversion rate range */}
        <div className="rounded border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Conversion Rate Range
            </label>
            <span className="font-mono text-lg font-semibold text-primary">
              {businessModel.conversionRate[0]}{'--'}{businessModel.conversionRate[1]}%
            </span>
          </div>
          <Slider
            value={businessModel.conversionRate.map((v) => v * 10)}
            onValueChange={([a, b]) =>
              updateBusinessModel({
                conversionRate: [a / 10, b / 10],
              })
            }
            min={1}
            max={50}
            step={1}
          />
          <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
            <span>0.1%</span>
            <span>5.0%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
