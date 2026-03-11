"use client"

import { useWizard } from "@/lib/wizard-context"
import {
  SCENARIOS,
  type ScenarioType,
  type ScenarioDefinition,
  type CDPEventType,
} from "@/lib/seeder-types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import {
  Target,
  TrendingUp,
  FileText,
  ArrowUp,
  ArrowDown,
  Zap,
} from "lucide-react"

const SCENARIO_ICONS: Record<ScenarioType, typeof Target> = {
  "high-intent-low-conversion": Target,
  "segment-growing": TrendingUp,
  "lead-gen": FileText,
}

const CDP_EVENT_LABELS: Record<CDPEventType, string> = {
  VIEW: "VIEW",
  IDENTITY: "IDENTITY",
  ADD: "ADD",
  CONFIRM: "CONFIRM",
  ORDER_CHECKOUT: "CHECKOUT",
  FORM_SUBMIT: "FORM_SUBMIT",
  SEARCH: "SEARCH",
}

const MODIFIER_LABELS: Record<string, string> = {
  viewsPerSession: "Views / session",
  returnRate: "Return rate",
  timeOnPage: "Time on page",
  addToCartRate: "Add to cart rate",
  checkoutSuccessRate: "Checkout success",
  formConversionRate: "Form conversion",
}

export function StepScenario() {
  const { scenario, updateScenario } = useWizard()

  const handleSelect = (type: ScenarioType) => {
    const def = SCENARIOS[type]
    updateScenario({
      type,
      modifiers: { ...def.defaultModifiers },
    })
  }

  const selectedDef: ScenarioDefinition = SCENARIOS[scenario.type]

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Scenario Selection
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a predefined analytics narrative. Each scenario configures
          Phase 1 generator multipliers that shape the graph numbers, and
          determines which CDP events Phase 2 will emit.
        </p>
      </div>

      {/* Scenario cards */}
      <div className="flex flex-col gap-3">
        {(
          Object.entries(SCENARIOS) as [ScenarioType, ScenarioDefinition][]
        ).map(([key, data]) => {
          const Icon = SCENARIO_ICONS[key]
          const isSelected = scenario.type === key

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleSelect(key)}
              className={cn(
                "group relative flex flex-col gap-4 rounded border p-5 text-left transition-all",
                isSelected
                  ? "border-primary bg-accent"
                  : "border-border bg-card hover:border-primary/30"
              )}
            >
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">
                    {data.label}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {data.description}
                  </div>

                  {/* Indicator badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {data.indicators.map((ind) => (
                      <Badge
                        key={ind.metric}
                        variant="outline"
                        className={cn(
                          "gap-1 rounded px-2 py-0.5 font-mono text-[11px]",
                          ind.direction === "up"
                            ? "border-success/30 text-success"
                            : "border-destructive/30 text-destructive"
                        )}
                      >
                        {ind.direction === "up" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )}
                        {ind.metric}
                      </Badge>
                    ))}
                  </div>

                  {/* CDP events for this scenario */}
                  <div className="mt-2 flex items-center gap-1.5">
                    <Zap className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[11px] text-muted-foreground">
                      Phase 2 events:
                    </span>
                    {data.cdpEvents.map((evt) => (
                      <Badge
                        key={evt}
                        variant="secondary"
                        className="rounded px-1.5 py-0 font-mono text-[10px]"
                      >
                        {CDP_EVENT_LABELS[evt]}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {isSelected && (
                <div className="absolute -top-px -right-px h-3 w-3 rounded-bl rounded-tr bg-primary" />
              )}
            </button>
          )
        })}
      </div>

      {/* Selected scenario detail: demo story + modifier tuning */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Demo story */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Demo Story
          </h3>
          <p className="text-sm leading-relaxed text-foreground">
            {selectedDef.demoStory}
          </p>
        </div>

        {/* Phase 1 modifier sliders */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Phase 1 Multipliers
          </h3>
          <p className="mb-4 text-[11px] text-muted-foreground">
            Adjust how aggressively this scenario shifts each metric relative to
            your baseline. 1.0x = no change.
          </p>
          <div className="flex flex-col gap-3">
            {(
              Object.entries(scenario.modifiers) as [string, number][]
            ).map(([key, value]) => (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {MODIFIER_LABELS[key] ?? key}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-xs font-medium",
                      value > 1.0 ? "text-success" : value < 1.0 ? "text-destructive" : "text-foreground"
                    )}
                  >
                    {value.toFixed(1)}x
                  </span>
                </div>
                <Slider
                  value={[value * 10]}
                  onValueChange={([v]) =>
                    updateScenario({
                      modifiers: {
                        ...scenario.modifiers,
                        [key]: v / 10,
                      },
                    })
                  }
                  min={1}
                  max={50}
                  step={1}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
