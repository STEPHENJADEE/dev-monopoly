'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client';

// 👑 FIXED: Added setToast parameter so the error messages can trigger your toast UI
export async function joinGameLobby(
    lobbyCode: string,
    initialName: string,
    isHostField: boolean = false,
    setToast?: (msg: string | null) => void // 👈 Passed here from your component call
) {
    const supabase = createClient();

    const { data: game, error: gameError } = await supabase
        .from('games')
        .select('id, status')
        .eq('lobby_code', lobbyCode.toUpperCase())
        .eq('status', 'waiting')
        .single();

    if (gameError || !game) {
        if (setToast) setToast("Lobby not found or match already started!");
        return null;
    }

    const { data: player, error: playerError } = await supabase
        .from('players')
        .insert([
            {
                game_id: game.id,
                name: initialName || "Anonymous Player",
                position: 0,
                cash: 1500,
                is_host: isHostField // 💡 Save the host flag securely to the database
            }
        ])
        .select()
        .single();

    if (playerError) {
        if (setToast) setToast("Could not join lobby.");
        return null;
    }

    return { gameId: game.id, playerId: player.id };
}

export function useLobby(gameId: string, onLobbyDeleted?: () => void) {
    const [players, setPlayers] = useState<any[]>([]);
    const supabase = createClient();

    useEffect(() => {
        if (!gameId) return;

        const fetchPlayers = async () => {
            const { data } = await supabase
                .from('players')
                .select('*')
                .eq('game_id', gameId)
                .order('created_at', { ascending: true });
            if (data) setPlayers(data);
        };

        fetchPlayers();

        // 🟢 Channel 1: Listen to player updates
        const playerChannel = supabase
            .channel(`lobby_players_${gameId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'players',
                filter: `game_id=eq.${gameId}`
            }, () => {
                fetchPlayers();
            })
            .subscribe();

        // 🟢 Channel 2: Listen for Host Deleting the Game Room
        const gameChannel = supabase
            .channel(`lobby_game_state_${gameId}`)
            .on('postgres_changes', {
                event: 'DELETE',
                schema: 'public',
                table: 'games',
                filter: `id=eq.${gameId}`
            }, () => {
                if (onLobbyDeleted) onLobbyDeleted(); // Kick everyone out!
            })
            .subscribe();

        return () => {
            supabase.removeChannel(playerChannel);
            supabase.removeChannel(gameChannel);
        };
    }, [gameId, onLobbyDeleted]);

    return players;
}

export async function handleRenamePlayer(playerId: string, newName: string) {
    const supabase = createClient();

    if (!newName.trim()) return;

    const { error } = await supabase
        .from('players')
        .update({ name: newName })
        .eq('id', playerId);

    if (error) {
        console.error("Failed to update name:", error.message);
    }
}

interface Player {
    id: string | number
    name: string
    balance?: number
    position?: number
}

interface LobbyViewProps {
    activeRoomCode: string
    activePlayersList: any[]
    activePlayerId?: string | null
    onLeave: () => void
    onLaunch: () => void
    isHost: boolean
    roomTitle: string
    onRename: (name: string) => void
    setToast: (msg: string | null) => void // 👈 Adjusted to match state type definition
}

export default function LobbyView({
    activeRoomCode,
    activePlayersList,
    activePlayerId,
    onLeave,
    onLaunch,
    isHost,         // 👈 Destructured prop
    roomTitle,      // 👈 Destructured prop
    onRename,
    setToast,        // 👈 Destructured prop
}: LobbyViewProps) {
    const [isMounted, setIsMounted] = useState(false);

    // 1. Local state to track input changes smoothly without immediate DB fires
    const [localTitle, setLocalTitle] = useState(roomTitle);

    const maxPlayers = 8;
    const currentCount = activePlayersList.length;

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // 2. Keep the local state input in sync if another host updates it or on initialization
    useEffect(() => {
        setLocalTitle(roomTitle);
    }, [roomTitle]);

    const colors = {
        bgCream: '#fcf8f2',
        darkRed: '#9c1c1c',
        lightRedBg: '#fdf2f2',
        lightRedBorder: '#fbd5d5',
        textDark: '#2b231f',
        textMuted: '#948075',
        borderBeige: '#ebd8cc',
        greenBg: '#edf7ed',
        greenText: '#2e7d32'
    };

    const tokens = ['🎩', '🐕', '🏎️', '🚢', '🐈', '🦆', '🦖', '💰'];
    const tokenNames = ['Top Hat', 'Scottie Dog', 'Race Car', 'Battleship', 'Hazel', 'Rubber Ducky', 'T-Rex', 'Money Bag'];

    async function handleCancelLobby() {
        const supabase = createClient();

        // Fallback: If no player ID is tracked yet, just exit the screen safely
        if (!activePlayerId) {
            onLeave();
            return;
        }

        try {
            // 1. Find the game ID directly attached to this active player
            const { data: playerData, error: playerFetchError } = await supabase
                .from('players')
                .select('game_id, is_host')
                .eq('id', activePlayerId)
                .maybeSingle();

            if (playerFetchError) {
                console.error("Could not find player session:", playerFetchError.message);
            }

            const gameId = playerData?.game_id;
            const isHost = playerData?.is_host;

            // 2. CRITICAL FIX: If this player is the host, DESTROY the entire game lobby instantly
            if (gameId && isHost) {
                // Delete the game record (destroys the lobby)
                const { error: gameDeleteError } = await supabase
                    .from('games')
                    .delete()
                    .eq('id', gameId);

                if (gameDeleteError) {
                    console.error("Failed to delete game lobby record:", gameDeleteError.message);
                }

                // Manually purge any abandoned player rows associated with this specific game ID
                await supabase
                    .from('players')
                    .delete()
                    .eq('game_id', gameId);

            } else if (gameId) {
                // 👥 Regular player leaving: Just delete this single player row
                await supabase
                    .from('players')
                    .delete()
                    .eq('id', activePlayerId);
            }

        } catch (err) {
            console.error("Unexpected crash during database cleanup:", err);
        } finally {
            // 3. Force frontend state reset and redirect back to menu
            onLeave();
        }
    }
    return (
        <div
            suppressHydrationWarning
            style={{
                backgroundColor: colors.bgCream,
                color: colors.textDark,
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                minHeight: '100vh',
                width: '100%',
                padding: '94px 24px 24px 24px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative'
            }}
        >
            {/* FLOATING NAVIGATION NAVBAR */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px 24px',
                zIndex: 100,
                backgroundColor: 'rgba(252, 248, 242, 0.85)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(235, 216, 204, 0.6)'
            }}>
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    maxWidth: '1100px',
                    height: '44px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            backgroundColor: colors.darkRed,
                            color: 'white',
                            fontSize: '14px',
                            fontWeight: 'black',
                            width: '26px',
                            height: '26px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 4px rgba(156,28,28,0.2)'
                        }}>
                            M
                        </div>
                        <h1 style={{
                            margin: 0,
                            fontSize: '18px',
                            fontWeight: 900,
                            color: colors.textDark,
                            letterSpacing: '-0.5px',
                        }}>
                            MONOPOLY <span style={{ fontWeight: 400, color: colors.darkRed, fontSize: '12px', letterSpacing: '1px', marginLeft: '4px', borderLeft: `1px solid ${colors.borderBeige}`, paddingLeft: '8px' }}>DIGITAL</span>
                        </h1>
                    </div>

                    <nav style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '32px',
                        fontSize: '13px',
                        fontWeight: 700
                    }}>
                        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ color: colors.darkRed, cursor: 'pointer', padding: '4px 0' }}>
                                Game Lobby
                            </span>
                            <div style={{
                                position: 'absolute',
                                bottom: '-14px',
                                width: '16px',
                                height: '3px',
                                borderRadius: '2px',
                                backgroundColor: colors.darkRed
                            }} />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginLeft: '8px', borderLeft: '1px solid #ebd8cc', paddingLeft: '24px' }}>
                            <button style={{ background: 'none', border: 'none', fontSize: '15px', cursor: 'pointer', padding: '6px', color: colors.textDark }} title="Notifications">🔔</button>
                            <button style={{ background: 'none', border: 'none', fontSize: '15px', cursor: 'pointer', padding: '6px', color: colors.textDark }} title="Settings">⚙️</button>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '2px 4px 2px 10px',
                                borderRadius: '20px',
                                backgroundColor: 'rgba(43, 35, 31, 0.04)',
                                border: '1px solid rgba(43, 35, 31, 0.05)'
                            }}>
                                <span style={{ fontSize: '11px', fontWeight: 600, color: colors.textDark }}>Player</span>
                                <div style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    backgroundColor: colors.textDark,
                                    color: colors.bgCream,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '11px',
                                    fontWeight: 800
                                }}>
                                    ME
                                </div>
                            </div>
                        </div>
                    </nav>
                </header>
            </div>

            {/* Main Content Box Container Layout */}
            <div style={{ width: '100%', maxWidth: '1100px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'start' }}>

                    {/* LEFT CONTAINER - Dynamic Player List Grid */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: '1 1 640px' }}>
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            padding: '20px',
                            border: `1px solid ${colors.borderBeige}`,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '5px', backgroundColor: colors.darkRed }} />
                            <div style={{ paddingLeft: '8px', flexGrow: 1, marginRight: '16px' }}>
                                {/* 👇 RENAME SYSTEM LOGIC (Conditional rendering base on host status) */}
                                {isHost ? (
                                    <div>
                                        <label style={{ display: 'block', fontSize: '10px', fontWeight: 'bold', color: colors.textMuted, marginBottom: '4px' }}>
                                            Lobby Title (Host Admin View)
                                        </label>
                                        <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '400px' }}>
                                            <input
                                                type="text"
                                                value={localTitle}
                                                onChange={(e) => setLocalTitle(e.target.value)}
                                                placeholder="Enter custom room name..."
                                                style={{
                                                    color: colors.textDark,
                                                    fontSize: '18px',
                                                    fontWeight: 900,
                                                    padding: '6px 12px',
                                                    borderRadius: '6px',
                                                    border: `1px solid ${colors.borderBeige}`,
                                                    backgroundColor: '#faf8f5',
                                                    flexGrow: 1
                                                }}
                                            />
                                            <button
                                                onClick={() => onRename(localTitle)}
                                                style={{
                                                    backgroundColor: colors.darkRed,
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '0 14px',
                                                    borderRadius: '6px',
                                                    fontWeight: 'bold',
                                                    fontSize: '12px',
                                                    cursor: 'pointer',
                                                    boxShadow: '0 2px 4px rgba(156,28,28,0.1)'
                                                }}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 900, color: colors.textDark }}>
                                            {roomTitle || "Evening Tournament #402"}
                                        </h2>
                                    </div>
                                )}

                                <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: colors.textMuted, fontWeight: 500 }}>
                                    🌐 Public Lobby • {isMounted ? currentCount : 0}/{maxPlayers} Players Joined
                                </p>
                            </div>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                backgroundColor: colors.lightRedBg,
                                border: `1px solid ${colors.lightRedBorder}`,
                                padding: '8px 16px',
                                borderRadius: '8px',
                                flexShrink: 0
                            }}>
                                <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 'bold', color: colors.darkRed }}>Code:</span>
                                <span style={{ fontSize: '16px', fontWeight: 900, color: colors.darkRed, fontFamily: 'monospace', letterSpacing: '1px' }}>
                                    {activeRoomCode || "LUB-WSE"}
                                </span>
                                <span
                                    onClick={() => {
                                        navigator.clipboard.writeText(activeRoomCode || "LUB-WSE");
                                    }}
                                    style={{ fontSize: '12px', cursor: 'pointer', marginLeft: '4px', opacity: 0.7 }}
                                    title="Copy Code"
                                >
                                    📋
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                            {isMounted && activePlayersList.map((player, index) => (
                                <div
                                    key={player.id}
                                    style={{
                                        backgroundColor: 'white',
                                        borderRadius: '12px',
                                        padding: '16px',
                                        border: player.id === activePlayerId ? `2px solid ${colors.darkRed}` : `1px solid ${colors.borderBeige}`,
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        position: 'relative',
                                        height: '80px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    {player.id === activePlayerId && (
                                        <span style={{
                                            position: 'absolute',
                                            top: '-10px',
                                            right: '16px',
                                            backgroundColor: colors.lightRedBg,
                                            color: colors.darkRed,
                                            border: `1px solid ${colors.lightRedBorder}`,
                                            fontSize: '9px',
                                            fontWeight: 900,
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            textTransform: 'uppercase'
                                        }}>
                                            You
                                        </span>
                                    )}

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            borderRadius: '8px',
                                            backgroundColor: '#faf5f0',
                                            border: `1px solid ${colors.borderBeige}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '22px'
                                        }}>
                                            {tokens[index % tokens.length]}
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <p style={{ margin: 0, fontWeight: 900, color: colors.textDark, fontSize: '14px' }}>{player.name}</p>
                                                {index === 0 && (
                                                    <span style={{ backgroundColor: colors.darkRed, color: 'white', fontSize: '8px', fontWeight: 900, padding: '2px 4px', borderRadius: '3px', textTransform: 'uppercase' }}>
                                                        Host
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{ margin: '2px 0 0 0', fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold', color: colors.textMuted }}>
                                                {tokenNames[index % tokenNames.length]}
                                            </p>
                                        </div>
                                    </div>

                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontSize: '10px',
                                        fontWeight: 900,
                                        color: colors.greenText,
                                        backgroundColor: colors.greenBg,
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        border: '1px solid #c8e6c9'
                                    }}>
                                        <span>✓</span> <span style={{ textTransform: 'uppercase' }}>Ready</span>
                                    </div>
                                </div>
                            ))}

                            {isMounted && Array.from({ length: Math.max(0, maxPlayers - currentCount) }).map((_, index) => (
                                <div
                                    key={`empty-${index}`}
                                    style={{
                                        border: '2px dashed #ebd8cc',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: 'rgba(250,248,245,0.5)',
                                        height: '80px',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <span style={{ color: colors.textMuted, fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {index === 0 ? (
                                            <><span>⏳</span> Waiting for Players...</>
                                        ) : (
                                            <><span>+</span> Invite Friend</>
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT CONTAINER - Controls & Settings */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: '1 0 320px' }}>
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            padding: '20px',
                            border: `1px solid ${colors.borderBeige}`,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #faf1eb', paddingBottom: '8px', marginBottom: '12px' }}>
                                <span style={{ color: colors.darkRed, fontSize: '14px' }}>⚙️</span>
                                <h3 style={{ margin: 0, fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', color: colors.textDark }}>Match Rules</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px', fontWeight: 'bold' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: colors.textMuted, fontWeight: 500 }}>Starting Balance</span>
                                    <span style={{ color: colors.textDark, fontWeight: 900, fontSize: '14px' }}>$1,500</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: colors.textMuted, fontWeight: 500 }}>Free Parking Jackpot</span>
                                    <span style={{ color: colors.greenText, backgroundColor: colors.greenBg, padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>ON</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: colors.textMuted, fontWeight: 500 }}>Auctioning</span>
                                    <span style={{ color: colors.greenText, backgroundColor: colors.greenBg, padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>ON</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: colors.textMuted, fontWeight: 500 }}>Time Limit</span>
                                    <span style={{ color: colors.textMuted }}>None</span>
                                </div>
                            </div>

                            <div style={{
                                marginTop: '16px',
                                backgroundColor: '#faf5f0',
                                border: `1px solid ${colors.borderBeige}`,
                                padding: '10px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <div style={{ width: '36px', height: '36px', backgroundColor: '#e0d4cc', borderRadius: '4px', display: 'flex', alignItems: 'center', fontSize: '16px', justifyContent: 'center', flexShrink: 0 }}>🎲</div>
                                <div>
                                    <p style={{ margin: 0, fontSize: '9px', textTransform: 'uppercase', fontWeight: 900, color: colors.textMuted }}>Board Theme</p>
                                    <p style={{ margin: '2px 0 0 0', fontSize: '12px', fontWeight: 900, color: colors.textDark }}>Classic Edition</p>
                                    <p style={{ margin: 0, fontSize: '9px', color: colors.textMuted }}>Standard Hasbro Rules</p>
                                </div>
                            </div>
                        </div>

                        {/* Action Box with Working Cancel Button */}
                        <div style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            padding: '20px',
                            border: `1px solid ${colors.borderBeige}`,
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            textAlign: 'center',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            minHeight: '180px',
                            boxSizing: 'border-box'
                        }}>
                            <div>
                                <p style={{ margin: 0, fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', color: colors.textMuted }}>Host Controls</p>
                                <p style={{ margin: '4px 0 0 0', fontSize: '14px', fontWeight: 900, color: colors.textDark }}>
                                    👥 {currentCount < 2 ? `Waiting for ${2 - currentCount} more...` : `Ready to Launch!`}
                                </p>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                                <button
                                    onClick={onLaunch}
                                    disabled={currentCount < 2}
                                    style={{
                                        width: '100%',
                                        backgroundColor: currentCount < 2 ? colors.textMuted : colors.darkRed,
                                        color: 'white',
                                        fontWeight: 900,
                                        padding: '14px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        cursor: currentCount < 2 ? 'not-allowed' : 'pointer',
                                        fontSize: '13px',
                                        textTransform: 'uppercase',
                                        boxShadow: currentCount < 2 ? 'none' : '0 2px 4px rgba(156,28,28,0.2)',
                                        opacity: currentCount < 2 ? 0.6 : 1
                                    }}
                                >
                                    ▶ Start Game
                                </button>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <button style={{ backgroundColor: '#faf5f0', color: colors.textDark, fontWeight: 'bold', padding: '8px', border: `1px solid ${colors.borderBeige}`, borderRadius: '8px', fontSize: '11px', textTransform: 'uppercase', cursor: 'pointer' }}>
                                        📝 Edit Rules
                                    </button>
                                    <button
                                        onClick={handleCancelLobby}
                                        style={{
                                            backgroundColor: colors.lightRedBg,
                                            color: colors.darkRed,
                                            fontWeight: 'bold',
                                            padding: '8px',
                                            border: `1px solid ${colors.lightRedBorder}`,
                                            borderRadius: '8px',
                                            fontSize: '11px',
                                            textTransform: 'uppercase',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        ✕ Cancel
                                    </button>
                                </div>
                            </div>

                            <p style={{ margin: '8px 0 0 0', fontSize: '9px', color: colors.textMuted, fontStyle: 'italic' }}>
                                Host can start with minimum 2 players
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}