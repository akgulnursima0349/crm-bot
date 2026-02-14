import { EnterpriseNavbar } from "@/components/enterprise/navbar"
import { EnterpriseHero } from "@/components/enterprise/hero"
import { GoogleMeetDemo } from "@/components/enterprise/google-meet-demo"
import { GTMWorkflow } from "@/components/enterprise/gtm-workflow"
import { EnterpriseIntegrations } from "@/components/enterprise/integrations"
import { EnterpriseSecurity } from "@/components/enterprise/security"
import { EnterpriseFeatures } from "@/components/enterprise/features"
import { EnterpriseContact } from "@/components/enterprise/contact"
import { EnterpriseFooter } from "@/components/enterprise/footer"

export const metadata = {
  title: "Ashera Enterprise | GTM Operations, Run by AI",
  description: "Kurumsal satış ekipleri için AI destekli GTM operasyonları. Toplantı öncesi, sırası ve sonrası tam otomasyon.",
}

export default function EnterprisePage() {
  return (
    <main className="min-h-screen bg-background">
      <EnterpriseNavbar />
      <EnterpriseHero />
      <GoogleMeetDemo />
      <GTMWorkflow />
      <EnterpriseIntegrations />
      <EnterpriseSecurity />
      <EnterpriseFeatures />
      <EnterpriseContact />
      <EnterpriseFooter />
    </main>
  )
}
