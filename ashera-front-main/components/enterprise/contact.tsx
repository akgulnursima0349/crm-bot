"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CheckCircle, Mail, ArrowRight } from "lucide-react"

export function EnterpriseContact() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email && email.includes("@")) {
      setSubmitted(true)
    }
  }

  return (
    <section id="contact" className="py-32 px-6 bg-secondary/30">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Demo Talep Edin
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            E-posta adresinizi bırakın, ekibimiz sizinle iletişime geçerek 
            Ashera Enterprise&apos;ın organizasyonunuza nasıl değer katabileceğini göstersin.
          </p>
        </div>

        {submitted ? (
          <div className="glass-card rounded-3xl p-12 text-center animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Teşekkür Ederiz!</h3>
            <p className="text-muted-foreground mb-2">
              Talebiniz alındı. Ekibimiz 24 saat içinde sizinle iletişime geçecek.
            </p>
            <p className="text-sm text-muted-foreground">
              Acil sorularınız için: <span className="font-medium">enterprise@ashera.ai</span>
            </p>
          </div>
        ) : (
          <div className="glass-card rounded-3xl p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3 text-center">
                  İş e-posta adresinizi girin
                </label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="isim@sirket.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-12 h-14 rounded-xl text-base"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="bg-foreground text-background hover:bg-foreground/90 h-14 px-8 rounded-xl font-medium text-base whitespace-nowrap"
                  >
                    Demo Talep Et
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Demo talebinde bulunarak Gizlilik Politikamızı kabul etmiş olursunuz. 
                Sadece demo ile ilgili iletişim kuracağız.
              </p>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}
