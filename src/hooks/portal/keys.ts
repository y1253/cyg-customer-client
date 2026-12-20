import { PortalLockedError } from '@/api/portal'

export const retry = (count: number, err: Error) => !(err instanceof PortalLockedError) && count < 1
