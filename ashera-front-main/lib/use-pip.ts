"use client"

import { useState, useCallback, useRef, useEffect } from "react"

export function usePictureInPicture() {
    const [pipWindow, setPipWindow] = useState<Window | null>(null)
    const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null)
    const pipWindowRef = useRef<Window | null>(null)

    const isSupported =
        typeof window !== "undefined" &&
        "documentPictureInPicture" in window

    const openPiP = useCallback(async (options?: { width?: number; height?: number }) => {
        if (!isSupported) return false

        // Already open
        if (pipWindowRef.current) {
            pipWindowRef.current.focus()
            return true
        }

        try {
            const pip: Window = await (window as any).documentPictureInPicture.requestWindow({
                width: options?.width || 380,
                height: options?.height || 520,
            })

            // Copy all stylesheets from main document to PiP window
            const allStyles = [...document.styleSheets]
            for (const sheet of allStyles) {
                try {
                    const cssRules = [...sheet.cssRules].map(rule => rule.cssText).join("\n")
                    const style = pip.document.createElement("style")
                    style.textContent = cssRules
                    pip.document.head.appendChild(style)
                } catch {
                    // Cross-origin stylesheet - link it instead
                    if (sheet.href) {
                        const link = pip.document.createElement("link")
                        link.rel = "stylesheet"
                        link.href = sheet.href
                        pip.document.head.appendChild(link)
                    }
                }
            }

            // Also copy any <style> tags that might have been injected (Tailwind, etc.)
            document.querySelectorAll("style").forEach(styleEl => {
                const clone = styleEl.cloneNode(true) as HTMLStyleElement
                pip.document.head.appendChild(clone)
            })

            // Set base styles on PiP body
            pip.document.body.style.margin = "0"
            pip.document.body.style.padding = "0"
            pip.document.body.style.overflow = "hidden"
            pip.document.body.style.fontFamily = "inherit"
            pip.document.body.style.background = "transparent"

            // Create React render container
            const container = pip.document.createElement("div")
            container.id = "pip-live-brief"
            pip.document.body.appendChild(container)

            // Handle PiP window close
            pip.addEventListener("pagehide", () => {
                setPipWindow(null)
                setPipContainer(null)
                pipWindowRef.current = null
            })

            pipWindowRef.current = pip
            setPipWindow(pip)
            setPipContainer(container)
            return true
        } catch (error) {
            console.error("[PiP] Failed to open:", error)
            return false
        }
    }, [isSupported])

    const closePiP = useCallback(() => {
        if (pipWindowRef.current) {
            pipWindowRef.current.close()
            setPipWindow(null)
            setPipContainer(null)
            pipWindowRef.current = null
        }
    }, [])

    // Clean up on unmount
    useEffect(() => {
        return () => {
            pipWindowRef.current?.close()
        }
    }, [])

    return {
        isSupported,
        isPipOpen: !!pipWindow,
        pipContainer,
        openPiP,
        closePiP,
    }
}
