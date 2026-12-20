import { APIClient } from './client'

/** step12c: someone the AI calls or texts for the customer. */
export type Contact = {
  id: number
  name: string
  /** E.164. */
  phone: string | null
  email: string | null
  note: string | null
  lastContactedAt: string | null
  createdAt: string
}

export type ContactInput = {
  name: string
  phone: string | null
  email: string | null
  note: string | null
}

/** `/api/contacts` — list, create, PATCH, delete. */
export const contactsClient = new APIClient<Contact>('/api/contacts')
