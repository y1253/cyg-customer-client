import { useQueryClient } from '@tanstack/react-query'
import {
  ASSISTANT_RULES_KEY,
  ATTACHMENT_CHAT_KEY,
  ATTACHMENT_MESSAGES_KEY,
  CONVERSATION_KEY,
  CONVERSATIONS_KEY,
  STATEMENT_CHAT_KEY,
} from '@/api/assistant'
import { BANK_FEEDS_KEY } from '@/api/bankFeeds'
import { AI_SCHEDULES_KEY, SCHEDULES_KEY } from '@/api/schedules'
import { BOOKS_KEY } from '@/hooks/books/keys'

/**
 * step12h: everything the AI can change, on every page — every book's data (the bare
 * `['bookkeeping']` prefix: statements, ledger, reports, names, products, categories,
 * currency, attachments, communications…), schedules, contacts, books, the profile, bank
 * feeds, feature requests and the AI threads. Refetches only the queries on screen, so it
 * is cheap. Used after every AI answer and when another channel changed something
 * (`useLiveRefresh`).
 */
export function useRefreshEverything() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [
        ['bookkeeping'],
        SCHEDULES_KEY,
        AI_SCHEDULES_KEY,
        ['contacts'],
        BOOKS_KEY,
        ['customer-me'],
        BANK_FEEDS_KEY,
        ['feature-requests'],
        // 2026-12-08: a live session's video and summary are saved after it ends.
        ['live-sessions'],
        CONVERSATIONS_KEY,
        CONVERSATION_KEY,
        ASSISTANT_RULES_KEY,
        ATTACHMENT_MESSAGES_KEY,
        // step2: a call asked for from a statement / file chat writes into that chat.
        STATEMENT_CHAT_KEY,
        ATTACHMENT_CHAT_KEY,
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    )
}
