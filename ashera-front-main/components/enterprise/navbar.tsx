"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

const navLinks = [
  { label: "Demo", href: "#demo" },
  { label: "Nasıl Çalışır", href: "#workflow" },
  { label: "Entegrasyonlar", href: "#integrations" },
  { label: "Güvenlik", href: "#security" },
  { label: "Özellikler", href: "#features" },
]

export function EnterpriseNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (href: string) => {
    setMobileMenuOpen(false)
    const element = document.querySelector(href)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "glass py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/asheralogoblack.png"
            alt="Ashera Logo"
            width={32}
            height={32}
            className="w-8 h-8"
          />
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Ashera
          </span>
          <span className="px-2 py-1 bg-foreground text-background text-xs font-medium rounded">
            Enterprise
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => scrollToSection(link.href)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <Button
            asChild
            variant="outline"
            className="px-6 py-2 rounded-full font-medium bg-transparent"
          >
            <Link href="/">Bireysel Kullanım</Link>
          </Button>
          <Button
            onClick={() => scrollToSection("#contact")}
            className="bg-foreground text-background hover:bg-foreground/90 px-6 py-2 rounded-full font-medium"
          >
            Demo Talep Et
          </Button>
        </div>

        <button
          className="lg:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden glass mt-2 mx-4 rounded-2xl p-6 animate-fade-in">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollToSection(link.href)}
                className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors text-left"
              >
                {link.label}
              </button>
            ))}
            <div className="flex flex-col gap-2 mt-4">
              <Button asChild variant="outline" className="rounded-full bg-transparent">
                <Link href="/">Bireysel Kullanım</Link>
              </Button>
              <Button
                onClick={() => scrollToSection("#contact")}
                className="bg-foreground text-background rounded-full"
              >
                Demo Talep Et
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
