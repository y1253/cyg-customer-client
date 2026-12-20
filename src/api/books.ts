import { http } from './client'

/** step12c: one of the customer's bookkeeping companies (a "book"). */
export type Book = { id: number; name: string; homeCurrency: string }

const BASE = '/api/bookkeeping/books'

/** The customer's companies; the first ("Company1") is created on first look. */
export async function fetchBooks(token: string): Promise<Book[]> {
  return http<Book[]>({ url: BASE, token })
}

export async function createBook(token: string, name: string): Promise<Book> {
  return http<Book>({ method: 'POST', data: { name }, url: BASE, token })
}

export async function renameBook(token: string, id: number, name: string): Promise<Book> {
  return http<Book>({ method: 'PATCH', data: { name }, url: `${BASE}/${id}`, token })
}
