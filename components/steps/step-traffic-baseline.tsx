"use client"

import { useWizard } from "@/lib/wizard-context"
import {
  TRAFFIC_TIER_DATA,
  GEO_REGIONS,
  type TrafficTier,
  type GeoRegion,
} from "@/lib/seeder-types"
import { cn } from "@/lib/utils"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import {
  Server,
  Building2,
  Globe2,
  MapPin,
} from "lucide-react"

const TIER_ICONS: Record<TrafficTier, typeof Server> = {
  small: Building2,
  medium: Server,
  large: Globe2,
}

export function StepTrafficBaseline() {
  const { trafficBaseline, updateTrafficBaseline } = useWizard()

  const tierData = TRAFFIC_TIER_DATA[trafficBaseline.tier]
  const [minSessions, maxSessions] = tierData.sessionsPerDay

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Traffic Baseline
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Set the traffic volume and geographic regions for your seeded data.
        </p>
      </div>

      {/* Traffic tier cards */}
      <div>
        <label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Traffic Tier
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(Object.entries(TRAFFIC_TIER_DATA) as [TrafficTier, typeof tierData][]).map(
            ([key, data]) => {
              const Icon = TIER_ICONS[key]
              const isSelected = trafficBaseline.tier === key

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    updateTrafficBaseline({
                      tier: key,
                      sessionsPerDay: Math.round(
                        (data.sessionsPerDay[0] + data.sessionsPerDay[1]) / 2
                      ),
                    })
                  }
                  className={cn(
                    "group relative flex flex-col gap-3 rounded border p-4 text-left transition-all",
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
                      <div className="text-sm font-medium text-foreground">
                        {data.label}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {data.description}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2 font-mono text-sm">
                    <span className={cn(isSelected ? "text-primary" : "text-muted-foreground")}>
                      {data.sessionsPerDay[0].toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">{'--'}</span>
                    <span className={cn(isSelected ? "text-primary" : "text-muted-foreground")}>
                      {data.sessionsPerDay[1].toLocaleString()}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      sessions/day
                    </span>
                  </div>

                  {isSelected && (
                    <div className="absolute -top-px -right-px h-3 w-3 rounded-bl rounded-tr bg-primary" />
                  )}
                </button>
              )
            }
          )}
        </div>
      </div>

      {/* Sessions per day slider */}
      <div className="rounded border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Sessions / Day
          </label>
          <span className="font-mono text-lg font-semibold text-primary">
            {trafficBaseline.sessionsPerDay.toLocaleString()}
          </span>
        </div>
        <Slider
          value={[trafficBaseline.sessionsPerDay]}
          onValueChange={([v]) => updateTrafficBaseline({ sessionsPerDay: v })}
          min={minSessions}
          max={maxSessions}
          step={Math.round((maxSessions - minSessions) / 100)}
          className="w-full"
        />
        <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground">
          <span>{minSessions.toLocaleString()}</span>
          <span>{maxSessions.toLocaleString()}</span>
        </div>
      </div>

      {/* Geo Regions */}
      <div>
        <label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <MapPin className="mr-1 inline h-3 w-3" />
          Geographic Regions
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.entries(GEO_REGIONS) as [GeoRegion, string][]).map(
            ([key, label]) => {
              const isSelected = trafficBaseline.geoRegions.includes(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    const regions = isSelected
                      ? trafficBaseline.geoRegions.filter((r) => r !== key)
                      : [...trafficBaseline.geoRegions, key]
                    if (regions.length > 0) {
                      updateTrafficBaseline({ geoRegions: regions })
                    }
                  }}
                  className="transition-transform active:scale-95"
                >
                  <Badge
                    variant={isSelected ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer rounded px-3 py-1.5 text-xs",
                      isSelected && "bg-primary text-primary-foreground"
                    )}
                  >
                    {label}
                  </Badge>
                </button>
              )
            }
          )}
        </div>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-4 rounded border border-border bg-muted p-4 text-xs text-muted-foreground">
        <span>
          Tier:{" "}
          <span className="font-medium text-foreground">{TRAFFIC_TIER_DATA[trafficBaseline.tier].label}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          Sessions/hr (avg):{" "}
          <span className="font-medium text-foreground">
            {Math.round(trafficBaseline.sessionsPerDay / 24).toLocaleString()}
          </span>
        </span>
        <span className="text-border">|</span>
        <span>
          Regions:{" "}
          <span className="font-medium text-foreground">{trafficBaseline.geoRegions.length}</span>
        </span>
      </div>
    </div>
  )
}
