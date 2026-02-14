"use client"

import { useEffect, useRef, useState } from "react"
import { Video, Mail, FileText, CheckSquare, Cloud, Database, BarChart3, Users } from "lucide-react"

const tools = [
  { name: "Google Meet", icon: Video, color: "bg-green-500", category: "Toplantı" },
  { name: "Zoom", icon: Video, color: "bg-blue-500", category: "Toplantı" },
  { name: "Gmail", icon: Mail, color: "bg-red-500", category: "E-posta" },
  { name: "Outlook", icon: Mail, color: "bg-blue-600", category: "E-posta" },
  { name: "Salesforce", icon: Database, color: "bg-blue-400", category: "CRM" },
  { name: "HubSpot", icon: BarChart3, color: "bg-orange-500", category: "CRM" },
  { name: "Jira", icon: CheckSquare, color: "bg-blue-600", category: "Proje" },
  { name: "Notion", icon: FileText, color: "bg-gray-800", category: "Notlar" },
  { name: "Asana", icon: Users, color: "bg-orange-400", category: "Proje" },
  { name: "Google Drive", icon: Cloud, color: "bg-yellow-500", category: "Dosyalar" },
]

export function Integrations() {
  const [isVisible, setIsVisible] = useState(false)
  const [activeConnections, setActiveConnections] = useState<number[]>([])
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.3 }
    )

    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isVisible) {
      const animateConnections = () => {
        const randomIndices = Array.from({ length: 4 }, () =>
          Math.floor(Math.random() * tools.length)
        )
        setActiveConnections(randomIndices)
      }
      animateConnections()
      const interval = setInterval(animateConnections, 2000)
      return () => clearInterval(interval)
    }
  }, [isVisible])

  return (
    <section id="integrations" ref={sectionRef} className="py-32 px-6 bg-secondary/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Tüm Araçlarınızla Entegre
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Toplantı platformlarından CRM sistemlerine, proje yönetiminden dosya depolamaya - 
            Ashera hepsini bağlar ve senkronize eder.
          </p>
        </div>

        {/* Connection Map */}
        <div className="relative">
          {/* Center Hub */}
          <div className="flex justify-center mb-16">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-foreground flex items-center justify-center text-background font-bold text-lg shadow-2xl z-10 relative">
                Ashera
              </div>
              <div className="absolute inset-0 rounded-full border-2 border-foreground/20 animate-ping" style={{ animationDuration: "2s" }} />
            </div>
          </div>

          {/* Tools Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {tools.map((tool, index) => {
              const isActive = activeConnections.includes(index)
              return (
                <div
                  key={tool.name}
                  className={`flex flex-col items-center transition-all duration-500 ${
                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}
                  style={{ transitionDelay: `${index * 50}ms` }}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3 transition-all duration-500 ${
                      isActive
                        ? `${tool.color} text-white shadow-lg scale-110`
                        : "bg-white text-muted-foreground shadow-md"
                    }`}
                  >
                    <tool.icon className="w-7 h-7" />
                  </div>
                  <span className={`text-sm font-medium transition-colors duration-500 text-center ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                    {tool.name}
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">{tool.category}</span>
                </div>
              )
            })}
          </div>

          {/* Connection Lines SVG */}
          <svg
            className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 pointer-events-none opacity-30"
            viewBox="0 0 800 128"
            preserveAspectRatio="xMidYMid meet"
          >
            {tools.map((_, index) => {
              const spreadAngle = Math.PI * 0.8
              const startAngle = Math.PI / 2 - spreadAngle / 2
              const angle = startAngle + (index / (tools.length - 1)) * spreadAngle
              const endX = 400 + Math.cos(angle) * 350
              const isActive = activeConnections.includes(index)
              return (
                <line
                  key={`line-${index}`}
                  x1="400"
                  y1="64"
                  x2={endX}
                  y2="128"
                  stroke={isActive ? "#000" : "#e5e5e5"}
                  strokeWidth={isActive ? 2 : 1}
                  strokeDasharray={isActive ? "none" : "4 4"}
                  className="transition-all duration-500"
                />
              )
            })}
          </svg>
        </div>

        {/* Integration Categories */}
        <div className="grid md:grid-cols-3 gap-6 mt-20">
          <div className="glass-card rounded-2xl p-6 text-center">
            <Video className="w-10 h-10 mx-auto mb-4 text-green-500" />
            <h3 className="font-semibold mb-2">Toplantı Platformları</h3>
            <p className="text-sm text-muted-foreground">Google Meet, Zoom, Teams - tüm toplantılarınız otomatik kaydedilir</p>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <Database className="w-10 h-10 mx-auto mb-4 text-blue-500" />
            <h3 className="font-semibold mb-2">CRM Sistemleri</h3>
            <p className="text-sm text-muted-foreground">Salesforce, HubSpot - müşteri notları otomatik senkronize</p>
          </div>
          <div className="glass-card rounded-2xl p-6 text-center">
            <CheckSquare className="w-10 h-10 mx-auto mb-4 text-blue-600" />
            <h3 className="font-semibold mb-2">Proje Yönetimi</h3>
            <p className="text-sm text-muted-foreground">Jira, Asana, Notion - görevler otomatik oluşturulur</p>
          </div>
        </div>

        {/* Coming Soon */}
        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground mb-4">Yakında eklenecek:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {["Linear", "Monday.com", "Trello", "Confluence", "Microsoft Teams"].map((tool) => (
              <span
                key={tool}
                className="px-4 py-2 bg-white/50 rounded-full text-sm text-muted-foreground border border-border"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
