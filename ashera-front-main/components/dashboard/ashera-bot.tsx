"use client"

import { useState, useRef, useEffect } from "react"
import { useTools } from "@/lib/tool-context"
import { chatApi } from "@/lib/api"
import { Bot, Sparkles, Send, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Message {
    role: "bot" | "user"
    text: string
    timestamp: string
}

export function AsheraBot() {
    const { meetingStatus, currentMeetingId } = useTools()
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState("")
    const [isTyping, setIsTyping] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "bot",
            text: "Merhaba! Ben Ashera. Sana nasıl yardımcı olabilirim?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ])
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage: Message = {
            role: "user",
            text: input,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }

        setMessages(prev => [...prev, userMessage])
        const userInput = input
        setInput("")
        setIsTyping(true)

        try {
            const res = await chatApi.send(
                userInput,
                meetingStatus === "active" ? currentMeetingId || undefined : undefined
            )
            const data = res.data as any
            const botMessage: Message = {
                role: "bot",
                text: data.text || "Üzgünüm, yanıt alamadım.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, botMessage])
        } catch {
            const botMessage: Message = {
                role: "bot",
                text: "Üzgünüm, şu an yanıt veremedim. Lütfen tekrar deneyin.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, botMessage])
        } finally {
            setIsTyping(false)
        }
    }

    return (
        <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-3 transition-all duration-500">
            {/* Chat Window */}
            {isOpen && (
                <div className="w-80 h-[450px] bg-white/90 backdrop-blur-2xl border border-border/50 shadow-2xl rounded-[32px] flex flex-col overflow-hidden animate-slide-in-up">
                    {/* Header */}
                    <div className="p-5 border-b border-border/50 bg-foreground text-background flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-bold">Ashera AI</p>
                                <div className="flex items-center gap-1.5">
                                    <div className={`w-1.5 h-1.5 rounded-full ${meetingStatus === "active" ? "bg-green-400 animate-pulse" :
                                            meetingStatus === "connecting" ? "bg-yellow-400 animate-pulse" :
                                                "bg-blue-400"
                                        }`} />
                                    <p className="text-[10px] font-bold opacity-70 uppercase tracking-tighter">
                                        {meetingStatus === "active" ? "Asistan Aktif" :
                                            meetingStatus === "connecting" ? "Katılıyor..." :
                                                "Çevrimiçi"}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsOpen(false)}
                            className="text-background hover:bg-white/10 rounded-full w-8 h-8"
                        >
                            <ChevronDown className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Messages Area */}
                    <ScrollArea className="flex-1 p-5" viewportRef={scrollRef}>
                        <div className="space-y-4">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                                    <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${msg.role === "user"
                                        ? "bg-foreground text-background rounded-tr-none"
                                        : "bg-secondary text-foreground rounded-tl-none border border-border/30"
                                        }`}>
                                        {msg.text}
                                    </div>
                                    <span className="text-[9px] text-muted-foreground mt-1 px-1 font-bold uppercase">{msg.timestamp}</span>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex flex-col items-start">
                                    <div className="max-w-[85%] px-4 py-2.5 rounded-2xl text-sm bg-secondary text-foreground rounded-tl-none border border-border/30">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                                            <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                                            <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>

                    {/* Input Area */}
                    <div className="p-4 border-t border-border/50 bg-white/50">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Bir şeyler sorun..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && !isTyping && handleSend()}
                                disabled={isTyping}
                                className="h-11 rounded-xl bg-white border-border/50 focus:ring-2 focus:ring-foreground"
                            />
                            <Button
                                onClick={handleSend}
                                disabled={isTyping || !input.trim()}
                                size="icon"
                                className="w-11 h-11 rounded-xl bg-foreground text-background flex-shrink-0"
                            >
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bot Icon Button */}
            {!isOpen && (
                <div className="flex flex-col items-end gap-3">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="group relative pointer-events-auto outline-none"
                    >
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-2xl ${meetingStatus === "active"
                            ? "bg-foreground text-background scale-110"
                            : "bg-white text-foreground hover:scale-105"
                            }`}>
                            <Bot className={`w-7 h-7 ${meetingStatus === "active" ? "animate-pulse" : ""}`} />

                            {/* Notification Dot */}
                            <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white transition-colors duration-500 ${meetingStatus === "active" ? "bg-green-500" : meetingStatus === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-blue-500"
                                }`} />
                        </div>

                        {/* Tooltip */}
                        <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap hidden md:block">
                            <div className="bg-foreground text-background text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg shadow-xl">
                                Ashera'ya Soru Sor
                            </div>
                        </div>
                    </button>
                </div>
            )}
        </div>
    )
}
