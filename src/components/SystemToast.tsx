'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

interface SystemToastProps {
    message: string | null
    onClose: () => void
    duration?: number
}

export default function SystemToast({ message, onClose, duration = 4000 }: SystemToastProps) {
    const [mounted, setMounted] = useState(false)
    const [isAnimatingOut, setIsAnimatingOut] = useState(false)

    // Ensure portal target mounting on client side
    useEffect(() => {
        setMounted(true)
        return () => setMounted(false)
    }, [])

    // Automated close timer sequence
    useEffect(() => {
        if (!message) return

        setIsAnimatingOut(false) // Reset state on new message

        const timer = setTimeout(() => {
            handleClose()
        }, duration)

        return () => clearTimeout(timer)
    }, [message, duration])

    const handleClose = () => {
        setIsAnimatingOut(true)
        // Wait for the fade-out animation duration (250ms) to complete before unmounting state
        setTimeout(() => {
            onClose()
        }, 250)
    }

    if (!message || !mounted) return null

    // Embedded CSS Keyframes for smooth pop out physics
    const animationStyles = `
    @keyframes toastPopIn {
      0% {
        opacity: 0;
        transform: translateY(20px) scale(0.95);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes toastPopOut {
      0% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      100% {
        opacity: 0;
        transform: translateY(10px) scale(0.95);
      }
    }
  `

    return createPortal(
        <div
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: 99999,
                width: '100%',
                maxWidth: '360px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                boxSizing: 'border-box',
                // Applies pop-in or pop-out animation smoothly based on active step status
                animation: isAnimatingOut
                    ? 'toastPopOut 0.25s cubic-bezier(0.4, 0, 1, 1) forwards'
                    : 'toastPopIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
            }}
        >
            {/* Injecting keyframes cleanly into the portal scope container */}
            <style>{animationStyles}</style>

            {/* 💳 PREMIUM CARD CANVAS */}
            <div
                style={{
                    backgroundColor: '#FFFCF9',
                    borderColor: '#B31217',
                    borderStyle: 'solid',
                    borderLeftWidth: '5px',
                    borderTopWidth: '1px',
                    borderRightWidth: '1px',
                    borderBottomWidth: '1px',
                    borderTopColor: 'rgba(0,0,0,0.06)',
                    borderRightColor: 'rgba(0,0,0,0.08)',
                    borderBottomColor: 'rgba(0,0,0,0.12)',
                    borderRadius: '12px',
                    boxShadow: '0 12px 36px rgba(179,18,23,0.16)',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'start',
                    gap: '14px',
                    boxSizing: 'border-box'
                }}
            >

                {/* Custom Rounded Crimson Icon Box */}
                <div
                    style={{
                        backgroundColor: '#B31217',
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        color: '#FFFFFF',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        flexShrink: 0,
                        boxSizing: 'border-box',
                        justifyContent: 'center'
                    }}
                >
                    !
                </div>

                {/* Text Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px', paddingRight: '16px', boxSizing: 'border-box' }}>
                    <span
                        style={{
                            color: '#B31217',
                            fontSize: '10px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em'
                        }}
                    >
                        Notification Log
                    </span>
                    <p
                        style={{
                            color: '#2a2321',
                            fontSize: '13px',
                            fontWeight: 600,
                            lineHeight: '1.4',
                            margin: 0,
                            wordBreak: 'break-word'
                        }}
                    >
                        {message}
                    </p>
                </div>

                {/* ✕ ACTION CLOSE CONTROLLER */}
                <button
                    onClick={handleClose}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        color: '#b31217',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0.7,
                        transition: 'transform 0.1s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    aria-label="Close notification card"
                >
                    ✕
                </button>

            </div>
        </div>,
        document.body
    )
}