'use server'

import { createClient } from '@/utils/supabase/server'

// Safe gatekeeper action to add players without exceeding our 4-person lobby max limit rule
export async function joinGameRoom(gameId: string, playerName: string) {
    const supabase = await createClient()

    // Execute the RPC function check we ran in our SQL schema setup
    const { data: isSpaceAvailable, error: rpcError } = await supabase
        .rpc('can_join_game', { target_game_id: gameId })

    if (rpcError || !isSpaceAvailable) {
        return { success: false, message: "Lobby capacity optimized reached. Max 4 developers allowed." }
    }

    const { data, error } = await supabase
        .from('players')
        .insert([{ game_id: gameId, name: playerName, balance: 1500, position: 0 }])
        .select()
        .single()

    if (error) return { success: false, message: "Connection disrupted during registration setup." }
    return { success: true, player: data }
}

// Switches state context from a 'lobby' into active 'playing' grids
export async function startGameMatch(gameId: string, firstPlayerId: string) {
    const supabase = await createClient()
    await supabase
        .from('games')
        .update({ status: 'playing', current_turn_id: firstPlayerId })
        .eq('id', gameId)
}

// Secure random turn movement engine calculations
export async function rollDiceAndMove(playerId: string, currentPosition: number) {
    const supabase = await createClient()

    const roll1 = Math.floor(Math.random() * 6) + 1
    const roll2 = Math.floor(Math.random() * 6) + 1
    const distance = roll1 + roll2

    // Wrap layout coordinates flawlessly at index boundary 40
    let targetPosition = (currentPosition + distance) % 40

    const { data, error } = await supabase
        .from('players')
        .update({ position: targetPosition })
        .eq('id', playerId)
        .select()
        .single()

    if (error) return null
    return { roll1, roll2, targetPosition }
}