"use client"

import { useState, useEffect, useMemo } from "react"
import { useWizard } from "@/lib/wizard-context"
import {
  TRAFFIC_TIER_DATA,
  BUSINESS_MODELS,
  INDUSTRY_PRESETS,
  SCENARIOS,
  type CDPEventType,
} from "@/lib/seeder-types"
import { computeVolumeEstimate } from "@/lib/volume-estimator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import {
  Rocket,
  Copy,
  Fingerprint,
  FlaskConical,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  Trash2,
  Clock,
  BarChart3,
  Zap,
  Users,
  Activity,
  Layers,
} from "lucide-react"
import { cn } from "@/lib/utils"

function generateRunId() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let id = "run_"
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return id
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

const TIME_WINDOW_PRESETS = [
  { label: "1h", hours: 1 },
  { label: "3h", hours: 3 },
  { label: "6h", hours: 6 },
  { label: "12h", hours: 12 },
  { label: "24h", hours: 24 },
]

export function StepReview() {
  const {
    trafficBaseline,
    businessModel,
    industryPreset,
    scenario,
    review,
    updateReview,
    resetToStep,
    isRunning,
    setIsRunning,
  } = useWizard()

  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useEffect(() => {
    if (!review.runId) {
      updateReview({ runId: generateRunId() })
    }
  }, [review.runId, updateReview])

  // Compute volume estimate from full config
  const estimate = useMemo(
    () =>
      computeVolumeEstimate({
        trafficBaseline,
        businessModel,
        industryPreset,
        scenario,
        review,
      }),
    [trafficBaseline, businessModel, industryPreset, scenario, review]
  )

  const handleLaunch = () => {
    setIsRunning(true)
    setProgress(0)
    setCompleted(false)

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsRunning(false)
          setCompleted(true)
          return 100
        }
        return prev + Math.random() * 8
      })
    }, 200)
  }

  const handleReseed = () => {
    updateReview({ runId: generateRunId() })
    setCompleted(false)
    setProgress(0)
  }

  const handleSwitchScenario = () => {
    setCompleted(false)
    setProgress(0)
    resetToStep(4)
  }

  const handleClear = () => {
    setShowClearConfirm(false)
    setCompleted(false)
    setProgress(0)
    // In production this would call the CDP clear API scoped by installationId
  }

  const scenarioDef = SCENARIOS[scenario.type]

  // Active CDP events for this scenario
  const activeEvents = scenarioDef.cdpEvents.filter(
    (evt) => (estimate.eventBreakdown[evt] ?? 0) > 0
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Review & Run
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirm your configuration, review the volume estimate, and launch the
          seeding pipeline.
        </p>
      </div>

      {/* Warning banner */}
      {!review.dryRun && (
        <div className="flex items-start gap-3 rounded border border-warning/30 bg-warning/5 p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div className="text-xs text-foreground">
            <span className="font-medium">This will add data to the current instance.</span>{" "}
            All seeded events will be tagged with installation ID{" "}
            <span className="font-mono text-primary">
              {review.installationId || "(not set)"}
            </span>{" "}
            so you can use Clear to remove them later.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Config summary */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Configuration Summary
          </h3>
          <div className="flex flex-col gap-2">
            {[
              {
                label: "Traffic Tier",
                value: TRAFFIC_TIER_DATA[trafficBaseline.tier].label,
              },
              {
                label: "Sessions / Day",
                value: trafficBaseline.sessionsPerDay.toLocaleString(),
              },
              {
                label: "Geo Regions",
                value: trafficBaseline.geoRegions.length.toString(),
              },
              {
                label: "Business Model",
                value: BUSINESS_MODELS[businessModel.model].label,
              },
              {
                label: "Industry",
                value: INDUSTRY_PRESETS[industryPreset.preset].label,
              },
              {
                label: "Scenario",
                value: scenarioDef.label,
              },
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

        {/* Volume estimate -- Phase 1 + Phase 2 breakdown */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Volume Estimate
          </h3>

          {/* Top-line stats */}
          <div className="mb-4 grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center rounded bg-accent p-3">
              <Users className="mb-1 h-4 w-4 text-primary" />
              <span className="font-mono text-lg font-semibold text-primary">
                {estimate.totalVisitors.toLocaleString()}
              </span>
              <span className="text-[10px] text-muted-foreground">
                Visitors
              </span>
            </div>
            <div className="flex flex-col items-center rounded bg-accent p-3">
              <Activity className="mb-1 h-4 w-4 text-primary" />
              <span className="font-mono text-lg font-semibold text-primary">
                {estimate.totalEvents.toLocaleString()}
              </span>
              <span className="text-[10px] text-muted-foreground">
                Events
              </span>
            </div>
            <div className="flex flex-col items-center rounded bg-accent p-3">
              <Layers className="mb-1 h-4 w-4 text-primary" />
              <span className="font-mono text-lg font-semibold text-primary">
                {estimate.segments}
              </span>
              <span className="text-[10px] text-muted-foreground">
                Segments
              </span>
            </div>
          </div>

          {/* Phase 1: graph numbers */}
          <div className="mb-3">
            <div className="mb-2 flex items-center gap-1.5">
              <BarChart3 className="h-3 w-3 text-muted-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">
                Phase 1 -- Graph Numbers
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between rounded bg-muted px-3 py-1.5">
                <span className="text-[11px] text-muted-foreground">
                  Sessions in window
                </span>
                <span className="font-mono text-[11px] font-medium text-foreground">
                  {estimate.totalSessions.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded bg-muted px-3 py-1.5">
                <span className="text-[11px] text-muted-foreground">
                  Time ticks ({review.timeWindow.tickIntervalMinutes}min)
                </span>
                <span className="font-mono text-[11px] font-medium text-foreground">
                  {estimate.tickCount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Phase 2: CDP events */}
          <div>
            <div className="mb-2 flex items-center gap-1.5">
              <Zap className="h-3 w-3 text-muted-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">
                Phase 2 -- CDP Events
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {activeEvents.map((evt) => (
                <div
                  key={evt}
                  className="flex items-center justify-between rounded bg-muted px-3 py-1.5"
                >
                  <Badge
                    variant="secondary"
                    className="rounded px-1.5 py-0 font-mono text-[10px]"
                  >
                    {CDP_EVENT_LABELS[evt]}
                  </Badge>
                  <span className="font-mono text-[11px] font-medium text-foreground">
                    {(estimate.eventBreakdown[evt] ?? 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Time window */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3 w-3" />
            Time Window
          </h3>
          <p className="mb-3 text-[11px] text-muted-foreground">
            How far back to generate data. Phase 1 creates per-tick counts for
            this entire window.
          </p>
          <div className="mb-3 flex gap-2">
            {TIME_WINDOW_PRESETS.map((preset) => (
              <button
                key={preset.hours}
                type="button"
                onClick={() =>
                  updateReview({
                    timeWindow: {
                      ...review.timeWindow,
                      relativeHours: preset.hours,
                    },
                  })
                }
                className={cn(
                  "rounded border px-3 py-1.5 font-mono text-xs transition-colors",
                  review.timeWindow.relativeHours === preset.hours
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/30"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">
                Tick interval
              </span>
              <span className="font-mono text-xs font-medium text-foreground">
                {review.timeWindow.tickIntervalMinutes} min
              </span>
            </div>
            <Slider
              value={[review.timeWindow.tickIntervalMinutes]}
              onValueChange={([v]) =>
                updateReview({
                  timeWindow: { ...review.timeWindow, tickIntervalMinutes: v },
                })
              }
              min={1}
              max={10}
              step={1}
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>1 min</span>
              <span>10 min</span>
            </div>
          </div>
        </div>

        {/* Run identification */}
        <div className="rounded border border-border bg-card p-5">
          <h3 className="mb-4 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <Fingerprint className="h-3 w-3" />
            Run Identification
          </h3>

          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">
                Run ID
              </label>
              <div className="flex gap-2">
                <Input
                  value={review.runId}
                  onChange={(e) => updateReview({ runId: e.target.value })}
                  className="font-mono text-xs"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateReview({ runId: generateRunId() })}
                  title="Generate new ID"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">
                Installation ID
              </label>
              <Input
                value={review.installationId}
                onChange={(e) =>
                  updateReview({ installationId: e.target.value })
                }
                className="font-mono text-xs"
                placeholder="From application.context"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Scopes all seeded data so Clear only removes this
                {"app's"} data
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">
                Synthetic ID Prefix
              </label>
              <Input
                value={review.syntheticIdPrefix}
                onChange={(e) =>
                  updateReview({ syntheticIdPrefix: e.target.value })
                }
                className="font-mono text-xs"
                placeholder="seed_"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Prepended to all guest emails for wildcard purge
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Dry run toggle */}
      <div className="flex items-center justify-between rounded border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-warning/15 text-warning">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-medium text-foreground">
              Dry Run Mode
            </div>
            <div className="text-xs text-muted-foreground">
              Phase 1 generates graph numbers but Phase 2 does not dispatch to
              CDP
            </div>
          </div>
        </div>
        <Switch
          checked={review.dryRun}
          onCheckedChange={(v) => updateReview({ dryRun: v })}
        />
      </div>

      {/* Launch / progress / completed area */}
      <div className="rounded border border-border bg-card p-6">
        {!isRunning && !completed && (
          <div className="flex flex-col items-center gap-4">
            <Button size="lg" onClick={handleLaunch} className="gap-2 px-8">
              <Rocket className="h-4 w-4" />
              {review.dryRun ? "Preview Run (Dry)" : "Launch Seeding Run"}
            </Button>
            {review.dryRun && (
              <Badge
                variant="outline"
                className="rounded border-warning/30 text-warning"
              >
                Dry Run: Phase 2 will not dispatch events
              </Badge>
            )}
          </div>
        )}

        {isRunning && (
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              {Math.min(progress, 100) < 50
                ? "Phase 1: Generating graph numbers..."
                : "Phase 2: Expanding to CDP events..."}
            </div>
            <Progress
              value={Math.min(progress, 100)}
              className="h-2 w-full max-w-md"
            />
            <span className="font-mono text-xs text-muted-foreground">
              {Math.round(Math.min(progress, 100))}% complete
            </span>
          </div>
        )}

        {completed && (
          <div className="flex flex-col items-center gap-5">
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="h-5 w-5" />
              Run completed successfully
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-xs text-muted-foreground">
              <span>
                Run:{" "}
                <span className="font-medium text-foreground">
                  {review.runId}
                </span>
              </span>
              <span className="text-border">|</span>
              <span>
                Events:{" "}
                <span className="font-medium text-foreground">
                  {estimate.totalEvents.toLocaleString()}
                </span>
              </span>
              <span className="text-border">|</span>
              <span>
                Visitors:{" "}
                <span className="font-medium text-foreground">
                  {estimate.totalVisitors.toLocaleString()}
                </span>
              </span>
            </div>

            {/* Lifecycle actions */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={handleReseed}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Re-seed (same config)
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={handleSwitchScenario}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Switch Scenario
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/5"
                onClick={() => setShowClearConfirm(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Seeded Data
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Clear confirmation modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20">
          <div className="mx-4 w-full max-w-sm rounded border border-border bg-card p-6 shadow-lg">
            <h3 className="text-sm font-semibold text-foreground">
              Clear seeded data?
            </h3>
            <p className="mt-2 text-xs text-muted-foreground">
              This will delete all data created by this app for installation{" "}
              <span className="font-mono text-primary">
                {review.installationId || "(not set)"}
              </span>
              . This action cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowClearConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleClear}
                className="gap-1.5"
              >
                <Trash2 className="h-3 w-3" />
                Clear All
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
