import { openRequestFile } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'

/** Opens a file attached to a request in a new tab — call it inside the click (popup blockers). */
export function useOpenRequestFile() {
  const { token } = useAuth()
  return (fileId: number) => openRequestFile(token!, fileId)
}
