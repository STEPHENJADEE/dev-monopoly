'use client'

import React, { useState, useEffect } from 'react'
import PortalView from '@/components/PortalView'
import LobbyView from '@/components/LobbyView'
import GameBoardView from '@/components/GameBoardView'
import { createClient } from '@/utils/supabase/client'
import SystemToast from '@/components/SystemToast'

interface Player {
  id: number
  name: string
  balance: number
  position: number
}

interface LobbyRooms {
  [code: string]: Player[]
}

export default function PlaySpace() {
  const supabase = createClient()

  const [view, setView] = useState<'portal' | 'lobby' | 'board'>('portal')
  const [inputName, setInputName] = useState('')
  const [lobbyCodeInput, setLobbyCodeInput] = useState('')
  const [activeRoomCode, setActiveRoomCode] = useState('')
  const [roomTitle, setRoomTitle] = useState('Development Cluster Room')
  const [allRooms, setAllRooms] = useState<LobbyRooms>({})
  const [currentTurnIdx, setCurrentTurnIdx] = useState(0)
  const [lastRoll, setLastRoll] = useState<{ r1: number; r2: number } | null>(null)

  const activePlayersList = allRooms[activeRoomCode] || []

  // 👑 The host is ALWAYS the first player who created the cluster room row
  const isHost = activePlayersList.length > 0 && activePlayersList[0].name === inputName.trim()

  // --- REAL-TIME ENGINE CORRIDOR ---
  useEffect(() => {
    if (!activeRoomCode) return

    const channel = supabase
      .channel(`realtime:lobby:${activeRoomCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
          filter: `room_code=eq.${activeRoomCode}`,
        },
        (payload) => {
          // 🚨 KICK SIGNAL: If the row was deleted or status marked cancelled, send them home!
          if (payload.eventType === 'DELETE') {
            setActiveRoomCode('')
            setLobbyCodeInput('')
            setView('portal')
            return
          }

          if (payload.new) {
            const updatedRoom = payload.new as { room_code: string; players: Player[]; room_name: string; status: string }

            // 🚨 HOST LEFT KICK: If host changed status to cancelled, instantly kick guests to portal view!
            if (updatedRoom.status === 'cancelled') {
              setToastMessage("The host has closed this development cluster lobby.")
              setActiveRoomCode('')
              setLobbyCodeInput('')
              setView('portal')
              return
            }

            // Sync current player roster
            setAllRooms(prev => ({ ...prev, [updatedRoom.room_code]: updatedRoom.players }))

            // Sync custom title changes
            if (updatedRoom.room_name) setRoomTitle(updatedRoom.room_name)

            // Real-time launch force
            if (updatedRoom.status === 'playing') {
              setView('board')
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeRoomCode])


  // --- CREATE GAME ---
  const handleCreateNewGame = async () => {
    if (!inputName.trim()) {
      setToastMessage("Please enter a developer handle first!")
      return
    }

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let dynamicCode = ''
    for (let i = 0; i < 6; i++) {
      if (i === 3) dynamicCode += '-'
      dynamicCode += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    const hostPlayer: Player = {
      id: Date.now(),
      name: inputName.trim(),
      balance: 1500,
      position: 0
    }

    try {
      const { error } = await supabase
        .from('game_rooms')
        .insert([{
          room_code: dynamicCode,
          players: [hostPlayer],
          room_name: 'Development Cluster Room',
          status: 'lobby'
        }])

      if (error) {
        setToastMessage(`Database Error: ${error.message}`)
        return
      }

      setAllRooms(prev => ({ ...prev, [dynamicCode]: [hostPlayer] }))
      setRoomTitle('Development Cluster Room')
      setActiveRoomCode(dynamicCode)
      setView('lobby')
    } catch (err: any) {
      setToastMessage(`System Error: ${err.message}`)
    }
  }

  // --- JOIN GAME ---
  const handleJoinLobbyRoom = async () => {
    const formattedCode = lobbyCodeInput.trim().toUpperCase()
    if (!inputName.trim()) {
      setToastMessage("Please enter your developer alias!")
      return
    }
    if (!formattedCode) {
      setToastMessage("Please enter a valid 6-digit lobby code!")
      return
    }

    try {
      const { data: roomData, error: fetchError } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('room_code', formattedCode)
        .maybeSingle()

      if (fetchError || !roomData) {
        setToastMessage(`Lobby room code [${formattedCode}] not found!`)
        return
      }

      if (roomData.status === 'playing') {
        setToastMessage("This cluster deployment execution has already launched!")
        return
      }

      const existingPlayers: Player[] = roomData.players || []
      if (existingPlayers.length >= 4) {
        setToastMessage("Room is full!")
        return
      }

      const joiningPlayer: Player = {
        id: Date.now(),
        name: inputName.trim(),
        balance: 1500,
        position: 0
      }

      const updatedPlayersList = [...existingPlayers, joiningPlayer]

      const { error: updateError } = await supabase
        .from('game_rooms')
        .update({ players: updatedPlayersList })
        .eq('room_code', formattedCode)

      if (updateError) {
        setToastMessage(`Failed to join: ${updateError.message}`)
        return
      }

      setAllRooms(prev => ({ ...prev, [formattedCode]: updatedPlayersList }))
      setRoomTitle(roomData.room_name || 'Development Cluster Room')
      setActiveRoomCode(formattedCode)
      setView('lobby')
    } catch (err: any) {
      setToastMessage(`System Error: ${err.message}`)
    }
  }

  // --- RENAME LOBBY (Host Only) ---
  const handleRenameLobby = async (newName: string) => {
    if (!isHost || !newName.trim()) return

    try {
      const { error } = await supabase
        .from('game_rooms')
        .update({ room_name: newName.trim() })
        .eq('room_code', activeRoomCode)

      if (error) throw error
    } catch (err) {
      console.error("Failed to sync structural system title rename:", err)
      setToastMessage("Failed to save room name to database.")
    }
  }

  // --- FORCE GAME START FOR ALL SYSTEM COMPONENT NODES (Host Only) ---
  const handleLaunchGameSystem = async () => {
    if (!isHost) {
      setToastMessage("Only the host engine node can compile and deploy this compile run!")
      return
    }

    try {
      const { error } = await supabase
        .from('game_rooms')
        .update({ status: 'playing' })
        .eq('room_code', activeRoomCode)

      if (error) throw error
    } catch (err: any) {
      setToastMessage(`Launch Deployment Pipeline Error: ${err.message}`)
    }
  }

  // --- LEAVE LOBBY ROOM ---
  const handleLeaveLobby = async () => {
    if (!activeRoomCode) {
      setView('portal')
      return
    }

    const roomToClean = activeRoomCode
    const userIsHost = activePlayersList.length > 0 && activePlayersList[0].name === inputName.trim()

    try {
      if (userIsHost) {
        // 👑 1. Host updates status to 'cancelled' so everyone's real-time listener triggers instantly
        await supabase
          .from('game_rooms')
          .update({ status: 'cancelled' })
          .eq('room_code', roomToClean)

        // 👑 2. Delete the row completely from the database right after
        await supabase
          .from('game_rooms')
          .delete()
          .eq('room_code', roomToClean)

      } else {
        // 👥 Guest manually leaves while lobby is still running
        const { data: roomData } = await supabase
          .from('game_rooms')
          .select('*')
          .eq('room_code', roomToClean)
          .maybeSingle()

        if (roomData) {
          const existingPlayers: Player[] = roomData.players || []
          const remainingPlayers = existingPlayers.filter(p => p.name !== inputName.trim())

          if (remainingPlayers.length === 0) {
            await supabase.from('game_rooms').delete().eq('room_code', roomToClean)
          } else {
            await supabase.from('game_rooms').update({ players: remainingPlayers }).eq('room_code', roomToClean)
          }
        }
      }
    } catch (err) {
      console.error("Error managing lobby abandonment:", err)
    }

    // Clean up local UI states for the person who clicked the button
    setActiveRoomCode('')
    setLobbyCodeInput('')
    setView('portal')
  }

  // --- DICE ENGINE EXECUTION ---
  const handleRollClick = () => {
    if (activePlayersList.length === 0) return
    const roll1 = Math.floor(Math.random() * 6) + 1
    const roll2 = Math.floor(Math.random() * 6) + 1
    const distance = roll1 + roll2

    setLastRoll({ r1: roll1, r2: roll2 })

    setAllRooms(prev => ({
      ...prev,
      [activeRoomCode]: prev[activeRoomCode].map((p, idx) => {
        if (idx === currentTurnIdx) {
          return { ...p, position: (p.position + distance) % 40 }
        }
        return p
      })
    }))
    setCurrentTurnIdx((currentTurnIdx + 1) % activePlayersList.length)
  }

  // Add this near the top of your state declarations inside PlaySpace()
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  switch (view) {
    case 'portal':
      return (
        <>
          <PortalView
            inputName={inputName} setInputName={setInputName}
            lobbyCodeInput={lobbyCodeInput} setLobbyCodeInput={setLobbyCodeInput}
            onJoin={handleJoinLobbyRoom} onCreate={handleCreateNewGame}
          />
          {/* 🌟 Custom toast renders alongside the portal view */}
          <SystemToast message={toastMessage} onClose={() => setToastMessage(null)} />
        </>
      )
    case 'lobby':
      return (
        <>
          <LobbyView
            activeRoomCode={activeRoomCode}
            activePlayersList={activePlayersList}
            onLaunch={handleLaunchGameSystem}
            onLeave={handleLeaveLobby}
            isHost={isHost}
            roomTitle={roomTitle}
            onRename={handleRenameLobby}
            setToast={setToastMessage}
          />
          {/* 🌟 Custom toast renders alongside the lobby view */}
          <SystemToast message={toastMessage} onClose={() => setToastMessage(null)} />
        </>
      )
    case 'board':
      return (
        <>
          <GameBoardView
            activeRoomCode={activeRoomCode}
            activePlayersList={activePlayersList}
            currentTurnIdx={currentTurnIdx}
            lastRoll={lastRoll}
            onRoll={handleRollClick}
          />
          {/* 🌟 Custom toast renders alongside the game board view */}
          <SystemToast message={toastMessage} onClose={() => setToastMessage(null)} />
        </>
      )
    default:
      return null
  }
}