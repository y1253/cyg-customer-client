import type { BookAuth } from './bookkeeping/book'
import { bookParams, http } from './client'

/** Where a message came from: the website chat, a text, or WhatsApp to a receipt number. */
export type AssistantChannel = 'BOT' | 'SMS' | 'WHATSAPP' | 'EMAIL' | 'VOICE'

/** One thing the agent did while answering (its audit trail). */
export type AssistantAction = { tool: string; ok: boolean; summary: string }

/** A file a message came with, is about, or changed (step11b) — kept after it is deleted. */
export type AssistantMessageFile = {
  id: number
  filename: string
  /** SENT = came with the message, ABOUT = the chat is about it, ACTION = the AI changed it. */
  role: 'SENT' | 'ABOUT' | 'ACTION' | string
  /** False = deleted since. */
  live: boolean
}

export type AssistantMessage = {
  id: number
  role: 'USER' | 'ASSISTANT'
  channel: AssistantChannel
  text: string
  /** Set when the AI did what was asked without understanding why — double-check it. */
  warning: string | null
  actions: AssistantAction[] | null
  createdAt: string
  files?: AssistantMessageFile[]
}

/** `POST /api/assistant/chat` and `POST …/attachments/:id/chat`. */
export type AssistantReply = {
  conversationId: number
  message: AssistantMessage
  reply: AssistantMessage
}

export type AssistantConversation = {
  id: number
  channel: AssistantChannel
  title: string | null
  peer: string | null
  attachmentId: number | null
  /** step8: the statement this thread is about (Bank feeds → Ask AI). */
  statementId?: number | null
  lastMessageAt: string
  preview: string | null
}

export type AssistantRule = { id: number; text: string; topic: string; createdAt: string }

export type AttachmentChat = { conversationId: number | null; messages: AssistantMessage[] }

export const ASSISTANT_CONFIG_KEY = ['assistant-config'] as const
export const CONVERSATIONS_KEY = ['assistant-conversations'] as const
export const CONVERSATION_KEY = ['assistant-conversation'] as const
export const ASSISTANT_RULES_KEY = ['assistant-rules'] as const
export const ATTACHMENT_CHAT_KEY = ['attachment-chat'] as const
export const STATEMENT_CHAT_KEY = ['statement-chat'] as const
export const ATTACHMENT_MESSAGES_KEY = ['attachment-messages'] as const

/** Whether the firm turned the assistant on (`AI_ASSISTANT`). Not book-scoped. */
export async function fetchAssistantConfig(token: string): Promise<{ enabled: boolean }> {
  return http({ url: '/api/assistant/config', token })
}

export async function sendAssistantMessage(
  auth: BookAuth,
  body: { conversationId?: number; text: string; attachmentIds?: number[] },
): Promise<AssistantReply> {
  return http({
    method: 'POST',
    data: body,
    url: '/api/assistant/chat',
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function fetchConversations(auth: BookAuth): Promise<AssistantConversation[]> {
  return http({ url: '/api/assistant/conversations', params: bookParams(auth), token: auth.token })
}

export async function fetchConversationMessages(auth: BookAuth, id: number): Promise<AssistantMessage[]> {
  return http({
    url: `/api/assistant/conversations/${id}/messages`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function fetchAssistantRules(auth: BookAuth): Promise<AssistantRule[]> {
  return http({ url: '/api/assistant/rules', params: bookParams(auth), token: auth.token })
}

export async function deleteAssistantRule(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/assistant/rules/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function fetchAttachmentChat(auth: BookAuth, attachmentId: number): Promise<AttachmentChat> {
  return http({
    url: `/api/bookkeeping/attachments/${attachmentId}/chat`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function sendAttachmentChat(auth: BookAuth, attachmentId: number, text: string): Promise<AssistantReply> {
  return http({
    method: 'POST',
    data: { text },
    url: `/api/bookkeeping/attachments/${attachmentId}/chat`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step8: the "Ask AI" thread about one statement we could not read (same shape as a file's). */
export async function fetchStatementChat(auth: BookAuth, statementId: number): Promise<AttachmentChat> {
  return http({
    url: `/api/bookkeeping/statements/${statementId}/chat`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function sendStatementChat(auth: BookAuth, statementId: number, text: string): Promise<AssistantReply> {
  return http({
    method: 'POST',
    data: { text },
    url: `/api/bookkeeping/statements/${statementId}/chat`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step11b: every AI message linked to one file, on any channel (kept after it is deleted). */
export async function fetchAttachmentMessages(auth: BookAuth, attachmentId: number): Promise<AssistantMessage[]> {
  return http({
    url: `/api/bookkeeping/attachments/${attachmentId}/messages`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export const CHANGES_KEY = ['assistant-changes'] as const

/**
 * step12h: this customer's change counter — moves when the AI (any channel) or a statement /
 * receipt / bank feed changed their books. Not book-scoped.
 */
export async function fetchChanges(token: string): Promise<{ version: string }> {
  return http({ url: '/api/assistant/changes', token })
}

/**
 * step8: the customer's own voice, as text (the mic button on every chat). An empty `text`
 * means nothing was heard.
 */
export async function transcribeDictation(
  auth: BookAuth,
  recording: Blob,
  filename: string,
): Promise<{ text: string }> {
  const form = new FormData()
  form.append('file', recording, filename)
  // No Content-Type header: the browser sets the multipart boundary itself.
  return http({
    method: 'POST',
    data: form,
    url: '/api/assistant/transcribe',
    params: bookParams(auth),
    token: auth.token,
  })
}

export const CALL_ME_KEY = ['call-me'] as const

/** step2: can the AI phone the customer now (a phone on the account, calls set up)? */
/** step8: `voice` = the AI phone is on; `hasPhone` = the account has a number to call. */
export async function fetchCallMe(
  auth: BookAuth,
): Promise<{ available: boolean; voice?: boolean; hasPhone?: boolean }> {
  return http({ url: '/api/bookkeeping/call-me', params: bookParams(auth), token: auth.token })
}

/**
 * step2: "Call me" in a statement's / attachment's chat — the AI phones the customer about
 * it; what is said is added to that chat after the call. `ok: false` = not placed (`message` says why).
 */
export async function requestCallMe(
  auth: BookAuth,
  /** step2 (2026-11-09): `{}` = the chat bubble's general "Call me" from the website. */
  target: { statementId: number } | { attachmentId: number } | Record<string, never>,
): Promise<{ ok: boolean; message: string }> {
  return http({
    method: 'POST',
    data: target,
    url: '/api/bookkeeping/call-me',
    params: bookParams(auth),
    token: auth.token,
  })
}

/**
 * step2 (2026-11-09): "Text me a welcome" on the chat bubble — our AI number texts the
 * customer's own phone so they have it saved. `ok: false` = not sent (`message` says why).
 */
export async function requestWelcomeText(auth: BookAuth): Promise<{ ok: boolean; message: string }> {
  return http({
    method: 'POST',
    url: '/api/bookkeeping/welcome-text',
    params: bookParams(auth),
    token: auth.token,
  })
}
