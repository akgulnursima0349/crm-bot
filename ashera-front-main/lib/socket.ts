"use client"

import { io, Socket } from "socket.io-client"

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001"

let socket: Socket | null = null

export function getSocket(): Socket {
    if (!socket) {
        const token = typeof window !== "undefined" ? localStorage.getItem("ashera_token") : null

        socket = io(`${WS_URL}/meetings`, {
            auth: { token },
            transports: ["polling", "websocket"],
            reconnection: true,
            reconnectionDelay: 2000,
            reconnectionAttempts: 20,
            timeout: 10000,
        })

        socket.on("connect", () => {
            console.log("[WS] Connected:", socket?.id)
        })

        socket.on("disconnect", (reason) => {
            console.log("[WS] Disconnected:", reason)
        })

        socket.on("connect_error", (err) => {
            console.warn("[WS] Connection error:", err.message)
        })
    }

    return socket
}

/**
 * Reconnect socket with fresh token (call after login)
 */
export function reconnectSocket() {
    if (socket) {
        socket.disconnect()
        socket = null
    }
    return getSocket()
}

export function disconnectSocket() {
    if (socket) {
        socket.disconnect()
        socket = null
    }
}
