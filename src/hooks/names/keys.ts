import type { NameGroup } from '@/api/bookkeeping/names'
import i18n from '@/i18n'

export const BUILTIN_GROUP_KEYS = ['CUSTOMER', 'SUPPLIER', 'OTHER'] as const

export type BuiltinGroupKey = (typeof BUILTIN_GROUP_KEYS)[number]

/**
 * The server sends the built-in groups' English labels ("Suppliers") as data; a built-in group (no id) is shown
 * in the site's language. The customer's own groups keep the name they typed.
 */
export function localGroup(g: NameGroup): NameGroup {
  return !g.id && (BUILTIN_GROUP_KEYS as readonly string[]).includes(g.key)
    ? { ...g, label: i18n.t(`names:group.${g.key as BuiltinGroupKey}`) }
    : g
}
