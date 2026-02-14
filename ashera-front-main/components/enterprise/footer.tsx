"use client"

import Image from "next/image"
import Link from "next/link"

const links = {
  product: [
    { label: "Bireysel", href: "/" },
    { label: "Kurumsal", href: "/enterprise" },
    { label: "Entegrasyonlar", href: "#integrations" },
    { label: "Güvenlik", href: "#security" },
  ],
  company: [
    { label: "Hakkımızda", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Kariyer", href: "#" },
    { label: "İletişim", href: "#contact" },
  ],
  legal: [
    { label: "Gizlilik", href: "#" },
    { label: "Kullanım Şartları", href: "#" },
    { label: "Güvenlik", href: "#security" },
    { label: "KVKK", href: "#" },
  ],
}

export function EnterpriseFooter() {
  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
    }
  }

  return (
    <footer className="bg-foreground text-background py-20 px-6">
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
                className="w-8 h-8 invert"
              />
              <span className="text-xl font-semibold tracking-tight">
                Ashera
              </span>
            </Link>
            <p className="text-sm text-background/70 leading-relaxed">
              GTM operasyonları, AI ile yönetilsin. Kurumsal çözümler.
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
                      className="text-sm text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-background/70 hover:text-background transition-colors"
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
                  {link.href.startsWith("#") ? (
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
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
                  {link.href.startsWith("#") ? (
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-background/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-background/70">
            © {new Date().getFullYear()} Ashera. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-sm text-background/70">
              Kurumsal GTM ekipleri için tasarlandı
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
