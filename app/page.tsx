import { WizardProvider } from "@/lib/wizard-context"
import { SeederWizard } from "@/components/seeder-wizard"

export default function Page() {
  return (
    <main>
      <WizardProvider>
        <SeederWizard />
      </WizardProvider>
    </main>
  )
}
