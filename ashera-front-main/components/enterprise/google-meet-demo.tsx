"use client"

import { useEffect, useState, useRef } from "react"
import { 
  Mic, MicOff, Video, VideoOff, PhoneOff, MoreVertical,
  MessageSquare, Users, Presentation, Settings,
  AlertTriangle, User, TrendingUp, Zap, Clock
} from "lucide-react"

const meetingStages = [
  {
    id: "intro",
    speaker: "John (ACME)",
    avatar: "JD",
    avatarColor: "bg-blue-500",
    transcript: "Öncelikle teşekkür ederim bu görüşme için zaman ayırdığınız için...",
    copilotBriefs: [
      { icon: User, color: "text-blue-500", label: "Katılımcı:", value: "John Davis - VP of Sales" },
    ],
    duration: 3000,
  },
  {
    id: "pain",
    speaker: "John (ACME)",
    avatar: "JD",
    avatarColor: "bg-blue-500",
    transcript: "Şu an en büyük sorunumuz CRM güncellemeleri. Ekip toplantılardan sonra veri girişi yapamıyor...",
    copilotBriefs: [
      { icon: AlertTriangle, color: "text-amber-500", label: "Pain Point:", value: "CRM güncelleme gecikmesi" },
      { icon: Zap, color: "text-green-500", label: "Önerilen Soru:", value: "Haftalık kaç saat kayıp?" },
    ],
    duration: 4000,
  },
  {
    id: "objection",
    speaker: "John (ACME)",
    avatar: "JD",
    avatarColor: "bg-blue-500",
    transcript: "Tabii güvenlik konusunda endişelerimiz var. Verilerimiz nerede saklanıyor, şifreleme nasıl?",
    copilotBriefs: [
      { icon: AlertTriangle, color: "text-red-500", label: "Objection:", value: "Güvenlik endişesi" },
      { icon: Zap, color: "text-blue-500", label: "Yanıt Önerisi:", value: "SOC 2 Type II sertifikası, Avrupa DC" },
    ],
    duration: 4000,
  },
  {
    id: "decision",
    speaker: "John (ACME)",
    avatar: "JD",
    avatarColor: "bg-blue-500",
    transcript: "Bu kararı tek başıma veremiyorum, RevOps müdürümüz Sarah ile de konuşmamız gerekecek...",
    copilotBriefs: [
      { icon: User, color: "text-purple-500", label: "Decision Maker:", value: "Sarah - Head of RevOps" },
      { icon: TrendingUp, color: "text-green-500", label: "Sonraki Adım:", value: "Sarah ile teknik demo ayarla" },
    ],
    duration: 4000,
  },
  {
    id: "closing",
    speaker: "Siz",
    avatar: "ME",
    avatarColor: "bg-green-500",
    transcript: "Harika, o zaman Sarah ile birlikte 45 dakikalık bir teknik inceleme ayarlayalım...",
    copilotBriefs: [
      { icon: TrendingUp, color: "text-green-500", label: "Deal Stage:", value: "Discovery → Technical Review" },
      { icon: Clock, color: "text-blue-500", label: "Tahmini Kapanış:", value: "3-4 hafta" },
    ],
    duration: 3000,
  },
]

export function GoogleMeetDemo() {
  const [currentStage, setCurrentStage] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [displayedTranscript, setDisplayedTranscript] = useState("")
  const [showBriefs, setShowBriefs] = useState(false)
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
    if (!isVisible) return

    const stage = meetingStages[currentStage]
    setShowBriefs(false)
    setDisplayedTranscript("")

    // Typing effect
    let charIndex = 0
    const typingInterval = setInterval(() => {
      if (charIndex <= stage.transcript.length) {
        setDisplayedTranscript(stage.transcript.slice(0, charIndex))
        charIndex++
      } else {
        clearInterval(typingInterval)
        setShowBriefs(true)
      }
    }, 30)

    // Move to next stage
    const stageTimeout = setTimeout(() => {
      setCurrentStage((prev) => (prev + 1) % meetingStages.length)
    }, stage.duration)

    return () => {
      clearInterval(typingInterval)
      clearTimeout(stageTimeout)
    }
  }, [currentStage, isVisible])

  const currentMeeting = meetingStages[currentStage]

  return (
    <section id="demo" ref={sectionRef} className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Gerçek Zamanlı Demo
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Google Meet görüşmeniz sırasında Ashera&apos;nın nasıl çalıştığını görün.
          </p>
        </div>

        {/* Google Meet Interface */}
        <div className="relative">
          <div className="glass-card rounded-2xl overflow-hidden shadow-2xl">
            {/* Meet Header */}
            <div className="bg-gray-900 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-white/70 text-sm">ACME Discovery Call</span>
              </div>
              <div className="flex items-center gap-4 text-white/70 text-sm">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>3</span>
                </span>
                <span>14:32</span>
              </div>
            </div>

            <div className="flex">
              {/* Main Video Area */}
              <div className="flex-1 bg-gray-800 p-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {/* Main Speaker */}
                  <div className="aspect-video bg-gray-700 rounded-xl relative overflow-hidden col-span-2 md:col-span-1">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className={`w-24 h-24 rounded-full ${currentMeeting.avatarColor} flex items-center justify-center text-white text-3xl font-bold`}>
                        {currentMeeting.avatar}
                      </div>
                    </div>
                    <div className="absolute bottom-3 left-3 bg-black/50 px-3 py-1 rounded-full text-white text-sm">
                      {currentMeeting.speaker}
                    </div>
                    {currentMeeting.speaker !== "Siz" && (
                      <div className="absolute top-3 right-3 flex gap-1">
                        {[1,2,3,4].map((i) => (
                          <div 
                            key={i}
                            className="w-1 bg-green-500 rounded-full animate-pulse"
                            style={{ 
                              height: `${8 + Math.random() * 16}px`,
                              animationDelay: `${i * 0.1}s` 
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Self View */}
                  <div className="aspect-video bg-gray-700 rounded-xl relative overflow-hidden hidden md:block">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white text-xl font-bold">
                        ME
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-0.5 rounded-full text-white text-xs">
                      Siz
                    </div>
                  </div>
                </div>

                {/* Live Transcript */}
                <div className="bg-gray-900/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-white/50 text-xs uppercase tracking-wider">Canlı Transkript</span>
                  </div>
                  <p className="text-white/90 text-sm min-h-[40px]">
                    <span className="text-white/50">{currentMeeting.speaker}: </span>
                    {displayedTranscript}
                    <span className="animate-pulse">|</span>
                  </p>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-4 mt-4">
                  <button className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                    <Mic className="w-5 h-5" />
                  </button>
                  <button className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                    <Video className="w-5 h-5" />
                  </button>
                  <button className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                    <Presentation className="w-5 h-5" />
                  </button>
                  <button className="w-14 h-12 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-600 transition-colors">
                    <PhoneOff className="w-5 h-5" />
                  </button>
                  <button className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                    <MessageSquare className="w-5 h-5" />
                  </button>
                  <button className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white hover:bg-gray-600 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Ashera Copilot Panel */}
              <div className="w-80 bg-white border-l border-gray-200 p-4 hidden lg:block">
                <div className="flex items-center gap-2 mb-4 pb-4 border-b">
                  <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
                    <Zap className="w-4 h-4 text-background" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Ashera Copilot</p>
                    <p className="text-xs text-muted-foreground">Gerçek zamanlı analiz</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-green-600">Aktif</span>
                  </div>
                </div>

                {/* Copilot Briefs */}
                <div className="space-y-3">
                  {currentMeeting.copilotBriefs.map((brief, index) => (
                    <div
                      key={`${brief.label}-${index}`}
                      className={`p-3 bg-secondary/50 rounded-xl transition-all duration-500 ${
                        showBriefs ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
                      }`}
                      style={{ transitionDelay: `${index * 200}ms` }}
                    >
                      <div className="flex items-start gap-2">
                        <brief.icon className={`w-4 h-4 ${brief.color} mt-0.5 flex-shrink-0`} />
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">{brief.label}</p>
                          <p className="text-sm font-medium">{brief.value}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stage Indicator */}
                <div className="mt-6 pt-4 border-t">
                  <p className="text-xs text-muted-foreground mb-2">Toplantı Aşaması</p>
                  <div className="flex gap-1">
                    {meetingStages.map((_, index) => (
                      <div
                        key={index}
                        className={`flex-1 h-1 rounded-full transition-colors duration-300 ${
                          index <= currentStage ? "bg-foreground" : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {currentStage + 1} / {meetingStages.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
