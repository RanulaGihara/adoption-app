"use client"

import { cn } from "@/lib/utils"
import { useWizard } from "@/lib/wizard-context"
import { WIZARD_STEPS } from "@/lib/seeder-types"
import { Check } from "lucide-react"

export function WizardStepper() {
  const { currentStep, setStep } = useWizard()

  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center gap-1">
        {WIZARD_STEPS.map((step, index) => {
          const isCompleted = currentStep > step.id
          const isCurrent = currentStep === step.id
          const isClickable = step.id <= currentStep

          return (
            <li key={step.id} className="flex flex-1 items-center gap-1">
              <button
                type="button"
                onClick={() => isClickable && setStep(step.id)}
                disabled={!isClickable}
                className={cn(
                  "group flex flex-1 flex-col items-center gap-1.5 rounded px-2 py-2.5 transition-colors",
                  isClickable && "cursor-pointer hover:bg-muted",
                  !isClickable && "cursor-not-allowed opacity-40",
                  isCurrent && "bg-accent"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors",
                    isCompleted &&
                      "border-primary bg-primary text-primary-foreground",
                    isCurrent &&
                      "border-primary bg-primary/10 text-primary",
                    !isCompleted &&
                      !isCurrent &&
                      "border-border text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    step.id
                  )}
                </div>
                <div className="flex flex-col items-center gap-0.5">
                  <span
                    className={cn(
                      "text-xs font-medium leading-none",
                      isCurrent && "text-primary",
                      isCompleted && "text-foreground",
                      !isCurrent && !isCompleted && "text-muted-foreground"
                    )}
                  >
                    {step.title}
                  </span>
                  <span className="hidden text-[10px] text-muted-foreground lg:block">
                    {step.description}
                  </span>
                </div>
              </button>
              {index < WIZARD_STEPS.length - 1 && (
                <div
                  className={cn(
                    "hidden h-px w-6 shrink-0 sm:block",
                    isCompleted ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
