"use client"

import { useWizard } from "@/lib/wizard-context"
import { WizardStepper } from "@/components/wizard-stepper"
import { WizardNavigation } from "@/components/wizard-navigation"
import { StepTrafficBaseline } from "@/components/steps/step-traffic-baseline"
import { StepBusinessModel } from "@/components/steps/step-business-model"
import { StepIndustryPreset } from "@/components/steps/step-industry-preset"
import { StepScenario } from "@/components/steps/step-scenario"
import { StepReview } from "@/components/steps/step-review"
import { WizardDebugPanel } from "@/components/debug/wizard-debug-panel"
import { LiveGraphDebugPanel } from "@/components/debug/live-graph-debug-panel"
import { Database } from "lucide-react"

function CurrentStep() {
  const { currentStep } = useWizard()

  switch (currentStep) {
    case 1:
      return <StepTrafficBaseline />
    case 2:
      return <StepBusinessModel />
    case 3:
      return <StepIndustryPreset />
    case 4:
      return <StepScenario />
    case 5:
      return <StepReview />
    default:
      return null
  }
}

export function SeederWizard() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">
              Analytics Data Seeder
            </h1>
            <p className="text-xs text-muted-foreground">
              Sitecore AI
            </p>
          </div>
        </div>
        <span className="hidden rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground sm:inline-block">
          v1.0.0
        </span>
      </header>

      {/* Stepper */}
      <div className="border-b border-border bg-card px-6 py-3">
        <WizardStepper />
      </div>

      {/* Content area */}
      <main className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto max-w-4xl">
          <CurrentStep />
          <WizardDebugPanel />
          <LiveGraphDebugPanel />
        </div>
      </main>

      {/* Navigation */}
      <footer className="border-t border-border bg-card px-6 py-4">
        <div className="mx-auto max-w-4xl">
          <WizardNavigation />
        </div>
      </footer>
    </div>
  )
}
