import React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ToolProvider } from "@/lib/tool-context"

const geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Ashera | GTM Operations, Run by AI",
  description:
    "Ashera joins your live meetings, briefs the rep in real time, generates post-call reports, and syncs structured outputs to your tools.",
  generator: "v0.app",
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={geist.className} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ToolProvider>
          {children}
        </ToolProvider>
      </body>
    </html>
  )
}
