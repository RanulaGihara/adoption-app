"use client"

import { useWizard } from "@/lib/wizard-context"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Rocket } from "lucide-react"

export function WizardNavigation() {
  const { currentStep, prevStep, nextStep } = useWizard()

  return (
    <div className="flex items-center justify-between">
      <Button
        variant="outline"
        onClick={prevStep}
        disabled={currentStep === 1}
        className="gap-2"
      >
        <ChevronLeft className="h-4 w-4" />
        Back
      </Button>

      <span className="text-xs text-muted-foreground">
        Step {currentStep} of 5
      </span>

      {currentStep < 5 ? (
        <Button onClick={nextStep} className="gap-2">
          Continue
          <ChevronRight className="h-4 w-4" />
        </Button>
      ) : (
        <Button onClick={nextStep} className="gap-2">
          <Rocket className="h-4 w-4" />
          Launch Run
        </Button>
      )}
    </div>
  )
}
