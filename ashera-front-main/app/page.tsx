import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/sections/hero"
import { ProductStory } from "@/components/sections/product-story"
import { Integrations } from "@/components/sections/integrations"
import { Security } from "@/components/sections/security"
import { Pricing } from "@/components/sections/pricing"
import { FAQ } from "@/components/sections/faq"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <ProductStory />
      <Integrations />
      <Security />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  )
}
