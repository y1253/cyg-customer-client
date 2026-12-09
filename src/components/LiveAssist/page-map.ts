/**
 * 2026-12-08: the page as the live assistant reads it — every visible button, link and field
 * with a short id ("e12") the agent uses to point, highlight, click or type. Ids stay the
 * same for an element as long as it lives (a `WeakMap`), so the agent's ids survive a
 * re-render. Live assistance's own controls (`[data-live-ignore]`) are never listed.
 */

const INTERACTIVE = [
  'button',
  'a[href]',
  'input:not([type=hidden])',
  'select',
  'textarea',
  '[role=button]',
  '[role=tab]',
  '[role=link]',
  '[role=menuitem]',
  '[role=checkbox]',
  '[role=switch]',
  '[role=combobox]',
  '[role=option]',
  '[contenteditable=true]',
  '[data-live-id]',
].join(',')

const ids = new WeakMap<Element, string>()
/** Each id's element. */
const byId = new Map<string, { ref: WeakRef<Element> }>()
let next = 1

function idOf(el: Element): string {
  let id = ids.get(el)
  if (!id) {
    id = `e${next++}`
    ids.set(el, id)
    byId.set(id, { ref: new WeakRef(el) })
  }
  return id
}

/** Labels compared loosely: case, spaces and quotes ignored, one containing the other. */
function fold(s: string): string {
  return s.toLowerCase().replace(/[“”"']/g, '').replace(/\s+/g, ' ').trim()
}

export function sameLabel(actual: string, wanted: string): boolean {
  const a = fold(actual)
  const w = fold(wanted)
  if (!a || !w) return false
  return a === w || a.includes(w) || w.includes(a)
}

/** The visible interactive elements whose label matches. */
function byLabel(label: string): HTMLElement[] {
  const hits: HTMLElement[] = []
  for (const c of document.querySelectorAll(INTERACTIVE)) {
    if (c instanceof HTMLElement && visible(c) && sameLabel(labelOf(c), label)) hits.push(c)
  }
  return hits
}

/**
 * The element the agent means: its id AND the label it read with it (2026-12-08 part 3 —
 * session #4 pointed at "Names" and clicked "Bank feeds" while saying "the Problems chip",
 * with ids it had never been given).
 * - the id's element when it is still on the page and its label matches;
 * - else the ONE visible element with that label (a stale or made-up id), an exact match first;
 * - else an error naming what the id really is. Never a guess.
 */
export function findElement(id: string, label: string): { el: HTMLElement } | { error: string } {
  const known = byId.get(id)
  const el = known?.ref.deref()
  const live = el instanceof HTMLElement && el.isConnected ? el : null
  if (live && (!label || sameLabel(labelOf(live), label))) return { el: live }
  if (label) {
    const hits = byLabel(label)
    const exact = hits.filter((h) => fold(labelOf(h)) === fold(label))
    if (exact.length === 1) return { el: exact[0] }
    if (hits.length === 1) return { el: hits[0] }
    if (hits.length > 1) return { error: `Several elements read “${label}” — use the id from the newest list.` }
  }
  if (live) return { error: `${id} is “${labelOf(live)}”, not “${label}” — pick from the newest list.` }
  return { error: `No “${label || id}” on the page now — use the newest list (navigate / click return it, or see_screen).` }
}

const squash = (s: string | null | undefined, max = 80) =>
  (s ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

/** What an element is ("button", "text field", "tab"). */
export function roleOf(el: Element): string {
  const role = el.getAttribute('role')
  if (role) return role
  const tag = el.tagName.toLowerCase()
  if (tag === 'a') return 'link'
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type
    if (type === 'checkbox' || type === 'radio') return type
    if (type === 'submit' || type === 'button') return 'button'
    return 'text field'
  }
  if (tag === 'textarea') return 'text field'
  if (tag === 'select') return 'dropdown'
  return tag
}

/** Its visible name — never a field's value (a password, an amount the customer typed). */
export function labelOf(el: Element): string {
  const aria = el.getAttribute('aria-label')
  if (aria) return squash(aria)
  const labelled = el.getAttribute('aria-labelledby')
  if (labelled) {
    const text = labelled
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
    if (squash(text)) return squash(text)
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const label = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null
    return squash(label?.textContent) || squash(el.placeholder) || squash(el.name)
  }
  return squash((el as HTMLElement).innerText) || squash(el.getAttribute('title'))
}

function visible(el: Element): boolean {
  if (el.closest('[data-live-ignore]')) return false
  const r = el.getBoundingClientRect()
  if (r.width < 2 || r.height < 2) return false
  if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false
  const style = getComputedStyle(el)
  return style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0.05
}

export type PageElement = { id: string; role: string; text: string }

/** The visible interactive elements, top to bottom (at most 300). */
export function pageMap(): { path: string; title: string; elements: PageElement[] } {
  const elements: PageElement[] = []
  for (const el of document.querySelectorAll(INTERACTIVE)) {
    if (!visible(el)) continue
    elements.push({ id: idOf(el), role: roleOf(el), text: labelOf(el) })
    if (elements.length >= 300) break
  }
  return { path: location.pathname + location.search, title: document.title, elements }
}

/** The options a search / pick field shows now (a popup's, after typing), at most 20. */
export function visibleOptions(): PageElement[] {
  const out: PageElement[] = []
  for (const el of document.querySelectorAll('[role=option]')) {
    if (!visible(el)) continue
    out.push({ id: idOf(el), role: 'option', text: labelOf(el) })
    if (out.length >= 20) break
  }
  return out
}

/** Error / alert text visible on the page now (a dialog's "could not save"), at most 5. */
export function pageNotices(): string[] {
  const out: string[] = []
  for (const el of document.querySelectorAll('[role=alert], .text-destructive')) {
    if (!visible(el)) continue
    const text = squash((el as HTMLElement).innerText, 200)
    if (text && !out.includes(text)) out.push(text)
    if (out.length >= 5) break
  }
  return out
}

/** The title of the dialog open now, or null. */
export function openDialog(): string | null {
  const dialogs = [...document.querySelectorAll('[role=dialog], [role=alertdialog]')].filter(visible)
  const top = dialogs[dialogs.length - 1]
  if (!top) return null
  const title = top.querySelector('h1, h2, h3, [data-slot=dialog-title]')
  return squash(title?.textContent) || squash(top.getAttribute('aria-label')) || 'a dialog'
}

/** What the mouse is on, in words ("button “Save”"). */
export function describeTarget(target: EventTarget | null): string | null {
  if (!(target instanceof Element) || target.closest('[data-live-ignore]')) return null
  const el = target.closest(INTERACTIVE)
  if (el) {
    const label = labelOf(el)
    return `${roleOf(el)} ${idOf(el)}${label ? ` “${label}”` : ''}`
  }
  const text = squash((target as HTMLElement).innerText, 60)
  return text ? `the text “${text}”` : null
}

/** Clicks the agent must never make, whatever the customer says. */
const FORBIDDEN = /\b(log ?out|sign ?out|d[ée]connexion|se d[ée]connecter|password|mot de passe|subscribe|subscription|abonnement|cancel (my )?(plan|subscription)|pay|payer)\b/i

export function forbiddenClick(el: Element): boolean {
  if (el.closest('[data-live-ignore]')) return true
  if (el instanceof HTMLInputElement && el.type === 'password') return true
  return FORBIDDEN.test(labelOf(el))
}

/** Types into a React-controlled field the way a person would (React sees the change). */
export function typeInto(el: HTMLElement, text: string): boolean {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el instanceof HTMLInputElement && el.type === 'password') return false
    const proto = el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
    el.focus()
    setter?.call(el, text)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  }
  if (el.isContentEditable) {
    el.focus()
    el.textContent = text
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  }
  return false
}
