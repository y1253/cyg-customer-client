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
/** Each id's element, and what it was (role + label) when it was given out. */
const byId = new Map<string, { ref: WeakRef<Element>; role: string; label: string }>()
let next = 1

function idOf(el: Element): string {
  let id = ids.get(el)
  if (!id) {
    id = `e${next++}`
    ids.set(el, id)
    byId.set(id, { ref: new WeakRef(el), role: roleOf(el), label: labelOf(el) })
  }
  return id
}

/**
 * The element an id names. When React re-rendered it away (2026-12-08: "That element is not
 * on the page any more" on a click the customer had just asked for), the ONE visible element
 * now showing the same role and label stands in for it; two or more = null (never a guess).
 */
export function elementById(id: string): HTMLElement | null {
  const known = byId.get(id)
  if (!known) return null
  const el = known.ref.deref()
  if (el instanceof HTMLElement && el.isConnected) return el
  if (!known.label) return null
  const same: HTMLElement[] = []
  for (const c of document.querySelectorAll(INTERACTIVE)) {
    if (c instanceof HTMLElement && visible(c) && roleOf(c) === known.role && labelOf(c) === known.label) {
      same.push(c)
      if (same.length > 1) return null
    }
  }
  return same[0] ?? null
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
