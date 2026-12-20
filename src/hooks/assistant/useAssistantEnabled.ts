import { useAssistantConfig } from './useAssistantConfig'

/** True only once the server said the assistant is on. */
export function useAssistantEnabled(enabled = true): boolean {
  return useAssistantConfig(enabled).data?.enabled === true && enabled
}
