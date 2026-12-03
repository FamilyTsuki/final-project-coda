import { useCallback, useEffect, useRef, useState } from 'react'
import { connectChat, fetchChatHistory, postChatMessage, type ChatSocket } from '../services/chat'
import { errorMessage, isAbortError } from '../services/http'
import type { ChatConnectionState, ChatMessage } from '../types/chat'

type UseChatResult = {
  messages: ChatMessage[]
  loading: boolean
  error: string | null
  connection: ChatConnectionState
  send: (contenu: string) => Promise<void>
}

function mergeMessage(messages: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  if (messages.some((message) => message.id === incoming.id)) return messages
  return [...messages, incoming]
}

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connection, setConnection] = useState<ChatConnectionState>('connecting')
  const socketRef = useRef<ChatSocket | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchChatHistory(controller.signal)
      .then((history) => setMessages((current) => history.reduce(mergeMessage, current)))
      .catch((caught: unknown) => {
        if (!isAbortError(caught)) setError(errorMessage(caught))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    const socket = connectChat()
    socketRef.current = socket
    socket.on('connect', () => setConnection('connected'))
    socket.on('disconnect', () => setConnection('disconnected'))
    socket.on('connect_error', () => setConnection('error'))
    socket.on('chat: new_message', (message) => setMessages((current) => mergeMessage(current, message)))
    socket.on('chat:error', (message) => setError(message))

    return () => {
      controller.abort()
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
    }
  }, [])

  const send = useCallback(async (contenu: string) => {
    setError(null)
    const socket = socketRef.current
    if (socket?.connected) {
      socket.emit('chat:send', contenu)
      return
    }
    const saved = await postChatMessage(contenu)
    setMessages((current) => mergeMessage(current, saved))
  }, [])

  return { messages, loading, error, connection, send }
}
