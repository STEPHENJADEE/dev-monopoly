'use client'

import React from 'react'

interface PortalViewProps {
    inputName: string
    setInputName: (val: string) => void
    lobbyCodeInput: string
    setLobbyCodeInput: (val: string) => void
    onJoin: () => void
    onCreate: () => void
}

export default function PortalView({
    inputName,
    setInputName,
    lobbyCodeInput,
    setLobbyCodeInput,
    onJoin,
    onCreate,
}: PortalViewProps) {
    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: '#f4f1ea',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            boxSizing: 'border-box',
            overflow: 'hidden'
        }}>
            {/* Outer Rounded Board Frame Container */}
            <div style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                backgroundColor: '#fffcf9',
                borderRadius: '24px',
                border: '1px solid #e3dad3',
                boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden',
                boxSizing: 'border-box'
            }}>

                {/* NAVBAR DESIGN */}
                <header style={{
                    width: '100%',
                    padding: '24px 32px 12px 32px',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box'
                }}>
                    <div style={{ flex: 1 }}>
                        <h1 style={{
                            fontSize: '24px',
                            fontWeight: 900,
                            color: '#b31217',
                            letterSpacing: '-0.03em',
                            textTransform: 'uppercase',
                            margin: 0,
                            lineHeight: 1
                        }}>
                            MONOPOLY DIGITAL
                        </h1>
                    </div>

                    <nav style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: '20px',
                        fontSize: '13px',
                        color: '#7c726d'
                    }}>
                        <button style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            border: '1px dashed rgba(96, 165, 250, 0.8)',
                            backgroundColor: 'transparent',
                            color: '#5c534f',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}>
                            Rules
                        </button>
                        <button style={{ background: 'none', border: 'none', color: 'inherit', fontWeight: 500, cursor: 'pointer', padding: 0 }}>History</button>
                        <button style={{ background: 'none', border: 'none', color: 'inherit', fontWeight: 500, cursor: 'pointer', padding: 0 }}>Help</button>

                        <div style={{ display: 'flex', gap: '12px', color: '#b31217', marginLeft: '4px' }}>
                            <button title="Settings" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '2px', display: 'flex' }}>
                                <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.242-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827a1.125 1.125 0 01.26 1.43l-1.297 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.356-.133-.752-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.43l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.991l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                            <button title="Volume" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '2px', display: 'flex' }}>
                                <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                                </svg>
                            </button>
                        </div>
                    </nav>
                </header>

                {/* Main Content Area */}
                <main style={{
                    flex: 1,
                    position: 'relative',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 16px 40px 16px',
                    boxSizing: 'border-box'
                }}>

                    {/* MODERN FLOATING LOBBY CARD */}
                    <div style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: '360px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #eee5e0',
                        borderRadius: '20px',
                        boxShadow: '0 12px 40px rgba(165,150,145,0.15)',
                        padding: '36px 28px',
                        zIndex: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        boxSizing: 'border-box'
                    }}>

                        {/* Image Logo Container with Fallback Safe Header Icon if image route fails */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '12px',
                                backgroundColor: '#fcf5f5',
                                overflow: 'hidden'
                            }}>
                                <img
                                    src="image.png"
                                    alt="Logo"
                                    onError={(e) => {
                                        // Fallback if public path isn't configured yet
                                        e.currentTarget.style.display = 'none';
                                        if (e.currentTarget.parentElement) {
                                            e.currentTarget.parentElement.innerHTML = `<svg style="width:24px;height:24px;color:#b31217" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 7v2h22V7L12 2zm1 10h2v7h-2v-7zm-5 0h2v7H8v-7zm10 0h2v7h-2v-7zM2 21h20v2H2v-2z" /></svg>`;
                                        }
                                    }}
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    className="select-none pointer-events-none"
                                />
                            </div>
                        </div>

                        <h2 style={{
                            textAlign: 'center',
                            fontSize: '22px',
                            fontWeight: 800,
                            color: '#2a2321',
                            letterSpacing: '-0.02em',
                            margin: 0
                        }}>
                            Join a Lobby
                        </h2>
                        <p style={{
                            textAlign: 'center',
                            fontSize: '13px',
                            color: '#968c87',
                            marginTop: '6px',
                            marginBottom: '28px',
                            fontWeight: 400
                        }}>
                            Enter your details to start building your empire.
                        </p>

                        {/* Inputs */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            {/* Player Name */}
                            <div style={{ width: '100%' }}>
                                <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#a69c97', marginBottom: '6px', paddingLeft: '4px' }}>
                                    Player Name
                                </label>
                                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                                    <input
                                        type="text"
                                        value={inputName}
                                        onChange={(e) => setInputName(e.target.value)}
                                        placeholder="Enter your name..."
                                        style={{
                                            width: '100%',
                                            height: '42px',
                                            padding: '0 16px',
                                            borderRadius: '50px',
                                            border: '1px solid #e6dad4',
                                            backgroundColor: '#faf8f7',
                                            fontSize: '13px',
                                            color: '#2d2725',
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Lobby Code */}
                            <div style={{ width: '100%' }}>
                                <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#a69c97', marginBottom: '6px', paddingLeft: '4px' }}>
                                    Lobby Code
                                </label>
                                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                                    <input
                                        type="text"
                                        value={lobbyCodeInput}
                                        onChange={(e) => setLobbyCodeInput(e.target.value)}
                                        placeholder="Enter 6-digit code..."
                                        style={{
                                            width: '100%',
                                            height: '42px',
                                            padding: '0 16px',
                                            borderRadius: '50px',
                                            border: '1px solid #e6dad4',
                                            backgroundColor: '#faf8f7',
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            color: '#2d2725',
                                            outline: 'none',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* CTA Button */}
                        <button
                            onClick={onJoin}
                            style={{
                                marginTop: '28px',
                                width: '100%',
                                height: '44px',
                                borderRadius: '50px',
                                backgroundColor: '#b31217',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '14px',
                                border: 'none',
                                boxShadow: '0 4px 12px rgba(179,18,23,0.15)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                boxSizing: 'border-box'
                            }}
                        >
                            <span>Join Lobby</span>
                            <span style={{ fontSize: '15px', fontWeight: '300' }}>→</span>
                        </button>

                        {/* Switch Link Area */}
                        <div style={{ marginTop: '24px', borderTop: '1px solid #f5ede9', paddingTop: '20px', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
                            <p style={{ fontSize: '12px', color: '#a19690', margin: 0 }}>Don't have a lobby code?</p>
                            <div style={{ marginTop: '10px' }}>
                                <button
                                    onClick={onCreate}
                                    style={{
                                        fontSize: '13px',
                                        color: '#16a34a',
                                        fontWeight: 700,
                                        backgroundColor: 'transparent',
                                        border: 'none',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: 0
                                    }}
                                >
                                    <span style={{ backgroundColor: 'rgba(22,163,74,0.08)', padding: '2px 8px', borderRadius: '6px' }}>⨁</span>
                                    <span style={{ textDecoration: 'underline' }}>Create New Game</span>
                                </button>
                            </div>
                        </div>

                    </div>
                </main>
            </div>
        </div>
    )
}