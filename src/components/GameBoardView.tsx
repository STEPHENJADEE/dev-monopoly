'use client'

import React from 'react'
import { DEV_BOARD } from '@/constants/board'

interface Player {
    id: number
    name: string
    balance: number
    position: number
}

interface GameBoardViewProps {
    activeRoomCode: string
    activePlayersList: Player[]
    currentTurnIdx: number
    lastRoll: { r1: number; r2: number } | null
    onRoll: () => void
}

export default function GameBoardView({
    activeRoomCode,
    activePlayersList,
    currentTurnIdx,
    lastRoll,
    onRoll,
}: GameBoardViewProps) {
    const activePlayer = activePlayersList[currentTurnIdx]

    // Clockwise coordinate positioning mapping rules
    const getCellGridStyle = (idx: number) => {
        if (idx >= 0 && idx <= 10) return { gridColumnStart: idx + 1, gridRowStart: 1 }
        if (idx >= 11 && idx <= 20) return { gridColumnStart: 11, gridRowStart: idx - 9 }
        if (idx >= 21 && idx <= 30) return { gridColumnStart: 31 - idx, gridRowStart: 11 }
        if (idx >= 31 && idx <= 39) return { gridColumnStart: 1, gridRowStart: 41 - idx }
        return {}
    }

    // Individual color banner header configurations
    const getColorBannerStyle = (idx: number, color: string): React.CSSProperties => {
        const base = { backgroundColor: color, flexShrink: 0 }
        if (idx > 0 && idx < 10) {
            return { ...base, height: '15px', width: '100%', borderBottom: '2px solid #1C1311' }
        }
        if (idx > 10 && idx < 20) {
            return { ...base, width: '15px', height: '100%', borderRight: '2px solid #1C1311' }
        }
        if (idx > 20 && idx < 30) {
            return { ...base, height: '15px', width: '100%', borderTop: '2px solid #1C1311' }
        }
        if (idx > 30 && idx < 40) {
            return { ...base, width: '15px', height: '100%', borderLeft: '2px solid #1C1311' }
        }
        return base
    }

    const getTileContentDirection = (idx: number): React.CSSProperties => {
        if (idx > 0 && idx < 10) return { flexDirection: 'column' }
        if (idx > 10 && idx < 20) return { flexDirection: 'row-reverse' }
        if (idx > 20 && idx < 30) return { flexDirection: 'column-reverse' }
        if (idx > 30 && idx < 40) return { flexDirection: 'row' }
        return { flexDirection: 'column' }
    }

    const handleTileClick = (tileName: string, tileCost?: number) => {
        alert(`Selected tile asset space: ${tileName} ${tileCost ? `(M ${tileCost})` : ''}`)
    }

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#F3ECE3',
            display: 'flex',
            flexDirection: 'column',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", Arial, sans-serif',
            overflow: 'hidden',
            userSelect: 'none',
            width: '100vw',
            height: '100vh',
            boxSizing: 'border-box'
        }}>

            {/* --- SYSTEM TOP VIEWPORT CONTAINER BAR --- */}
            <header style={{
                height: '52px',
                minHeight: '52px',
                backgroundColor: '#FFFFFF',
                borderBottom: '1px solid rgba(28, 19, 17, 0.08)',
                padding: '0 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 4px rgba(0,0,0,0.01)',
                boxSizing: 'border-box',
                zIndex: 40
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '18px' }}>🚩</span>
                        <span style={{ fontWeight: 900, color: '#1c1311', textTransform: 'uppercase', fontSize: '15px', letterSpacing: '0.04em' }}>
                            Estate & Empire
                        </span>
                        <span style={{
                            fontSize: '11px',
                            backgroundColor: '#F3ECE3',
                            color: '#78716c',
                            fontFamily: 'monospace',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            border: '1px solid rgba(28, 19, 17, 0.1)',
                            fontWeight: 'bold'
                        }}>
                            LOBBY: {activeRoomCode}
                        </span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '9px', color: '#a8a29e', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>YOUR CASH</div>
                        <div style={{ color: '#991b1b', fontFamily: 'monospace', fontWeight: 900, fontSize: '18px' }}>
                            M {(activePlayersList[0]?.balance ?? 1500).toLocaleString()}
                        </div>
                    </div>
                </div>
            </header>

            {/* --- PRIMARY CORE WORKSPACE INTERACTIVE GRID --- */}
            <main style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'row',
                padding: '12px 24px',
                gap: '32px',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                maxWidth: '1800px',
                margin: '0 auto',
                overflow: 'hidden',
                boxSizing: 'border-box'
            }}>

                {/* --- GIANT OVERSIZED INTEGRATED BOARD HUB ASSET --- */}
                <div style={{
                    height: 'calc(100vh - 76px)',
                    width: 'calc(100vh - 76px)',
                    maxWidth: '910px', // Radical footprint threshold scale boost
                    maxHeight: '910px',
                    aspectRatio: '1 / 1',
                    backgroundColor: '#1C1311',
                    padding: '8px',
                    borderRadius: '8px',
                    boxShadow: '0 25px 70px rgba(28, 19, 17, 0.22)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    flexShrink: 0
                }}>
                    <div style={{
                        display: 'grid',
                        // Re-engineered Monopoly Track Layout: Corner columns are wider than asset card spaces
                        gridTemplateColumns: '1.25fr repeat(9, 1fr) 1.25fr',
                        gridTemplateRows: '1.25fr repeat(9, 1fr) 1.25fr',
                        gap: '2px',
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#1C1311'
                    }}>
                        {DEV_BOARD.map((tile) => {
                            const occupiers = activePlayersList.filter((p) => p.position === tile.index)
                            const isCorner = tile.index % 10 === 0

                            return (
                                <div
                                    key={tile.index}
                                    onClick={() => handleTileClick(tile.name, tile.cost)}
                                    style={{
                                        ...getCellGridStyle(tile.index),
                                        backgroundColor: isCorner ? '#E2DACF' : '#FAF8F5',
                                        display: 'flex',
                                        ...getTileContentDirection(tile.index),
                                        justifyContent: 'space-between',
                                        overflow: 'hidden',
                                        position: 'relative',
                                        boxSizing: 'border-box',
                                        border: '1px solid rgba(28, 19, 17, 0.03)',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.1s ease'
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#F5EFE6' }}
                                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = isCorner ? '#E2DACF' : '#FAF8F5' }}
                                >
                                    {tile.color && !isCorner && (
                                        <div style={getColorBannerStyle(tile.index, tile.color)} />
                                    )}

                                    <div style={{
                                        flex: 1,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        padding: isCorner ? '6px' : '4px 2px',
                                        height: '100%',
                                        width: '100%',
                                        boxSizing: 'border-box',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{
                                            fontWeight: isCorner ? 900 : 700,
                                            color: isCorner ? '#851818' : '#1C1311',
                                            lineHeight: 1.1,
                                            fontSize: isCorner ? '9px' : '7.5px',
                                            fontFamily: '"Helvetica Neue", Arial, sans-serif',
                                            textTransform: 'uppercase',
                                            letterSpacing: '-0.02em',
                                            wordBreak: 'break-word',
                                            overflow: 'hidden',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            marginTop: '2px'
                                        }}>
                                            {tile.name}
                                        </div>

                                        {/* Token Marker Wrapper Container */}
                                        <div style={{ display: 'flex', gap: '2px', justifyContent: 'center', margin: 'auto 0', flexWrap: 'wrap', zIndex: 10 }}>
                                            {occupiers.map((p) => {
                                                const tokenColors = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04']
                                                const playerIdx = activePlayersList.findIndex((pl) => pl.id === p.id)
                                                return (
                                                    <div
                                                        key={p.id}
                                                        style={{
                                                            width: '12px',
                                                            height: '12px',
                                                            borderRadius: '50%',
                                                            backgroundColor: tokenColors[playerIdx % 4],
                                                            border: '1px solid #ffffff',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#ffffff',
                                                            fontSize: '7.5px',
                                                            fontWeight: 900,
                                                            boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
                                                        }}
                                                    >
                                                        {p.name.charAt(0).toUpperCase()}
                                                    </div>
                                                )
                                            })}
                                        </div>

                                        {tile.cost && (
                                            <div style={{ color: '#6b6661', fontWeight: 700, fontSize: '7.5px', marginBottom: '2px' }}>
                                                M{tile.cost}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}

                        {/* --- COMPACT CENTRAL ACTION CENTER BOARD MAT --- */}
                        <div style={{
                            gridColumnStart: 2,
                            gridColumnEnd: 11,
                            gridRowStart: 2,
                            gridRowEnd: 11,
                            backgroundColor: '#FAF8F5',
                            border: '1px solid rgba(28, 19, 17, 0.05)',
                            margin: '1px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px'
                        }}>
                            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                <h1 style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '0.06em', color: '#1C1311', margin: 0, textTransform: 'uppercase', fontFamily: 'Georgia, serif' }}>
                                    ESTATE & EMPIRE
                                </h1>
                                <div style={{ height: '3px', width: '70px', backgroundColor: '#991b1b', margin: '6px auto 0 auto', borderRadius: '2px' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
                                {[lastRoll?.r1 ?? 4, lastRoll?.r2 ?? 5].map((diceVal, index) => (
                                    <div key={index} style={{
                                        width: '52px',
                                        height: '52px',
                                        backgroundColor: '#FFFFFF',
                                        border: '2px solid #1C1311',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 900,
                                        fontFamily: 'monospace',
                                        fontSize: '22px',
                                        color: '#1C1311',
                                        boxShadow: '0 4px 8px rgba(28,19,17,0.03)'
                                    }}>
                                        {diceVal}
                                    </div>
                                ))}
                            </div>

                            <div style={{
                                marginBottom: '16px',
                                backgroundColor: '#1C1311',
                                color: '#FAF8F5',
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                fontWeight: 700,
                                padding: '5px 16px',
                                borderRadius: '5px'
                            }}>
                                🎲 Current Turn: <span style={{ color: '#fca5a5' }}>{activePlayer?.name || 'Active'}</span>
                            </div>

                            <button
                                onClick={onRoll}
                                style={{
                                    backgroundColor: '#991b1b',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    fontWeight: 800,
                                    padding: '12px 40px',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em',
                                    boxShadow: '0 6px 16px rgba(153,27,27,0.18)'
                                }}
                            >
                                Roll Dice Sequence
                            </button>

                            <div style={{ display: 'flex', gap: '20px', marginTop: '20px', fontSize: '10px', fontWeight: 800, color: '#78716c', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                <span onClick={() => alert('Open trade')} style={{ cursor: 'pointer' }}>+ Propose Trade</span>
                                <span onClick={() => alert('Open mortgage')} style={{ cursor: 'pointer' }}>🏦 Mortgage Panel</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* --- TRUE COMPRESSED FLUSH STICKY RIGHT-HAND SIDEBAR --- */}
                <div style={{
                    flex: 1,
                    height: '100%',
                    maxHeight: '910px',
                    minWidth: '290px',
                    maxWidth: '340px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    overflow: 'hidden',
                    boxSizing: 'border-box'
                }}>

                    {/* PLYRS SCORE SCOREBOARD CARD */}
                    <div style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(28, 19, 17, 0.06)',
                        borderRadius: '14px',
                        padding: '16px',
                        boxShadow: '0 4px 20px rgba(28,19,17,0.01)',
                        display: 'flex',
                        flexDirection: 'column',
                        maxHeight: '210px',
                        overflow: 'hidden'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #f5f5f4', paddingBottom: '8px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.06em', color: '#78716c', textTransform: 'uppercase' }}>👥 Players Score</span>
                            <span style={{ fontSize: '10px', fontWeight: 700, color: '#ca8a04' }}>Live Rooms</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                            {activePlayersList.map((p, idx) => {
                                const isCurrentTurn = idx === currentTurnIdx
                                return (
                                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '6px',
                                                backgroundColor: isCurrentTurn ? '#991b1b' : '#f5f5f4',
                                                border: '1px solid #e7e5e4',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 900,
                                                fontSize: '11px',
                                                color: isCurrentTurn ? '#FFFFFF' : '#57534e'
                                            }}>
                                                {p.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#1c1311' }}>{p.name}</div>
                                                <div style={{ fontSize: '9px', color: '#a8a29e', fontFamily: 'monospace' }}>Square Position: {p.position}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ fontSize: '12px', fontWeight: 800, fontFamily: 'monospace', color: '#1c1311' }}>M {p.balance.toLocaleString()}</span>
                                            {isCurrentTurn && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22c55e' }} />}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* ASSET MANAGEMENT COMPARTMENT CARD */}
                    <div style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(28, 19, 17, 0.06)',
                        borderRadius: '14px',
                        padding: '16px',
                        boxShadow: '0 4px 20px rgba(28,19,17,0.01)',
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #f5f5f4', paddingBottom: '8px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 900, letterSpacing: '0.06em', color: '#78716c', textTransform: 'uppercase' }}>💼 Asset Inventory</span>
                            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#991b1b', backgroundColor: '#fef2f2', padding: '2px 8px', borderRadius: '4px' }}>0 Owned</span>
                        </div>
                        <div style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            textAlign: 'center',
                            padding: '20px',
                            border: '1px dashed #d6d3d1',
                            borderRadius: '10px',
                            backgroundColor: '#fafaf9',
                            alignItems: 'center'
                        }}>
                            <span style={{ fontSize: '22px', marginBottom: '6px' }}>🏙️</span>
                            <div style={{ fontSize: '12px', fontWeight: 800, color: '#57534e' }}>No Deeds Capitalized</div>
                            <div style={{ fontSize: '10px', color: '#a8a29e', maxWidth: '190px', marginTop: '4px', lineHeight: 1.4 }}>
                                Purchased deeds will register right inside this asset bay.
                            </div>
                        </div>
                    </div>

                    {/* TERMINAL RUN ACTIVITY CHRONICLE LOG CARD */}
                    <div style={{
                        backgroundColor: '#1C1311',
                        color: '#e7e5e4',
                        borderRadius: '14px',
                        padding: '14px',
                        boxShadow: '0 12px 30px rgba(28,19,17,0.1)',
                        height: '120px',
                        minHeight: '120px',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        boxSizing: 'border-box'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px', flexShrink: 0 }}>
                            <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.06em', color: '#78716c', textTransform: 'uppercase' }}>⚡ Chronicle Log</span>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', fontSize: '11px', fontFamily: 'monospace', color: '#d6d3d1', lineHeight: 1.4 }}>
                            {lastRoll ? (
                                <div style={{ paddingLeft: '6px', borderLeft: '2px solid #991b1b' }}>
                                    Action: {activePlayer?.name} advanced via roll execution details ({lastRoll.r1} + {lastRoll.r2}).
                                </div>
                            ) : (
                                <div style={{ color: '#57534e', fontStyle: 'italic', textAlign: 'center', paddingTop: '10px' }}>
                                    Awaiting initial game thread roll cycle...
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    )
}