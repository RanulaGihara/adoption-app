"use client"

import { useEffect } from "react"
import { useWizard } from "@/lib/wizard-context"

export function WizardDebugPanel() {
  const wizard = useWizard()

  useEffect(() => {
    // Logs whenever any wizard state changes (handy while wiring steps)
    // eslint-disable-next-line no-console
    console.log("[wizard]", wizard)
  }, [wizard])

  return (
    <div className="mt-8 rounded border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">Wizard data</div>
        <div className="font-mono text-xs text-muted-foreground">
          step {wizard.currentStep}
        </div>
      </div>
      <pre className="max-h-80 overflow-auto rounded bg-muted p-3 font-mono text-xs text-foreground">
        {JSON.stringify(
          {
            trafficBaseline: wizard.trafficBaseline,
            businessModel: wizard.businessModel,
            industryPreset: wizard.industryPreset,
            scenario: wizard.scenario,
            review: wizard.review,
            isRunning: wizard.isRunning,
          },
          null,
          2
        )}
      </pre>
    </div>
  )
}

