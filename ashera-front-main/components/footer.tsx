"use client"

import Image from "next/image"
import Link from "next/link"

const links = {
  product: [
    { label: "Nasıl Çalışır", href: "#product" },
    { label: "Entegrasyonlar", href: "#integrations" },
    { label: "Fiyatlar", href: "#pricing" },
    { label: "Kurumsal", href: "/enterprise" },
  ],
  company: [
    { label: "Hakkımızda", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Kariyer", href: "#" },
    { label: "İletişim", href: "#" },
  ],
  legal: [
    { label: "Gizlilik", href: "#" },
    { label: "Kullanım Şartları", href: "#" },
    { label: "Güvenlik", href: "#security" },
    { label: "KVKK", href: "#" },
  ],
}

export function Footer() {
  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
    }
  }

  return (
    <footer className="bg-secondary/50 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <Image
                src="/images/asheralogoblack.png"
                alt="Ashera Logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <span className="text-xl font-semibold tracking-tight">
                Ashera
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Günlük işleriniz, AI ile otomatik. Kişisel AI asistanınız.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold mb-4">Ürün</h4>
            <ul className="space-y-3">
              {links.product.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith("#") ? (
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold mb-4">Şirket</h4>
            <ul className="space-y-3">
              {links.company.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold mb-4">Yasal</h4>
            <ul className="space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Ashera. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-sm text-muted-foreground">
              Kişisel üretkenliğiniz için tasarlandı
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
