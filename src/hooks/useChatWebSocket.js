// src/hooks/useChatWebSocket.js
// Connexion WebSocket au backend Django Channels (chat temps reel).
// - Se connecte ws://.../ws/chat/?token=<access> quand l'utilisateur est authentifie.
// - Reemet les messages recus (chat.message), le statut (chat.status/chat.read/chat.sent)
//   et la frappe (chat.typing) via les callbacks fournis.
// - Reconnexion automatique en cas de deconnexion involontaire (backoff exponentiel).

import { useEffect, useRef, useCallback, useState } from 'react'
import { WS_BASE_URL } from '../config/api'

const getToken = () => localStorage.getItem('edu_auth_token')

export function useChatWebSocket({ onMessage, onStatus, onTyping, isAuthenticated }) {
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const reconnectAttemptsRef = useRef(0)
  const authRef = useRef(isAuthenticated)
  const connectRef = useRef(() => {})
  const [wsConnected, setWsConnected] = useState(false)

  // Refs stables pour eviter de rouvrir le WS a chaque rendu
  const onMessageRef = useRef(onMessage)
  const onStatusRef = useRef(onStatus)
  const onTypingRef = useRef(onTyping)
  useEffect(() => { onMessageRef.current = onMessage }, [onMessage])
  useEffect(() => { onStatusRef.current = onStatus }, [onStatus])
  useEffect(() => { onTypingRef.current = onTyping }, [onTyping])
  useEffect(() => { authRef.current = isAuthenticated }, [isAuthenticated])

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
    const attempts = reconnectAttemptsRef.current++
    const delay = Math.min(1000 * 2 ** attempts, 5000)
    reconnectTimeoutRef.current = setTimeout(() => {
      if (authRef.current && getToken()) connectRef.current()
    }, delay)
  }, [])

  const connectWs = useCallback(() => {
    const token = getToken()
    if (!token || !authRef.current) return

    let ws
    try {
      ws = new WebSocket(`${WS_BASE_URL}/chat/?token=${encodeURIComponent(token)}`)
    } catch {
      scheduleReconnect()
      return
    }
    wsRef.current = ws

    ws.onopen = () => {
      reconnectAttemptsRef.current = 0
      setWsConnected(true)
    }

    ws.onmessage = (event) => {
      let data
      try { data = JSON.parse(event.data) } catch { return }
      const type = data?.type
      if (type === 'chat.message') onMessageRef.current?.(data)
      else if (type === 'chat.status' || type === 'chat.read' || type === 'chat.sent')
        onStatusRef.current?.(data)
      else if (type === 'chat.typing') onTypingRef.current?.(data)
      // type 'error' : ignore silencieusement (detail dans data.detail)
    }

    ws.onclose = (event) => {
      setWsConnected(false)
      wsRef.current = null
      // 4001 = auth requise (token expire) ; 1000 = fermeture volontaire -> pas de reconnexion
      if (authRef.current && event.code !== 4001 && event.code !== 1000) {
        scheduleReconnect()
      }
    }

    ws.onerror = () => {
      // onclose suivra et decidera de reconnecter
    }
  }, [scheduleReconnect])

  // Brise la reference circulaire : scheduleReconnect appelle connectRef.current
  useEffect(() => { connectRef.current = connectWs }, [connectWs])

  // (Re)connecte quand isAuthenticated change
  useEffect(() => {
    if (isAuthenticated) {
      connectWs()
    } else {
      wsRef.current?.close?.(1000, 'logout')
      wsRef.current = null
      setWsConnected(false)
    }
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
      wsRef.current?.close?.(1000, 'cleanup')
      wsRef.current = null
      setWsConnected(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  const send = useCallback((payload) => {
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(payload))
        return true
      } catch {
        return false
      }
    }
    return false
  }, [])

  return { send, wsConnected }
}
