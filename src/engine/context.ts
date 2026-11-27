// "Akıllı Bağlam": son 3 turu tutan değişmez (immutable) bağlam hafızası.
import type { ContextTurn, ConversationContext } from './types'

export const MAX_TURNS = 3

export const EMPTY_CONTEXT: ConversationContext = Object.freeze({ turns: [] }) as ConversationContext

export function pushTurn(ctx: ConversationContext, turn: ContextTurn): ConversationContext {
  return { turns: [...ctx.turns, turn].slice(-MAX_TURNS) }
}

export function lastTurn(ctx: ConversationContext): ContextTurn | undefined {
  return ctx.turns[ctx.turns.length - 1]
}
