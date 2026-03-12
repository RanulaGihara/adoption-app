import { WizardProvider } from "@/lib/wizard-context"
import { LiveGraphProvider } from "@/lib/live-graph-context"
import { SeederWizard } from "@/components/seeder-wizard"

export default function Page() {
  return (
    <main>
      <WizardProvider>
        <LiveGraphProvider>
          <SeederWizard />
        </LiveGraphProvider>
      </WizardProvider>
    </main>
  )
}
