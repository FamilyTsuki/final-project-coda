import { io, type Socket } from 'socket.io-client'
import { http } from './http'
import type { ChatMessage } from '../types/chat'

export const CHAT_MAX_LENGTH = 255

type ServerToClientEvents = {
  'chat: new_message': (message: ChatMessage) => void
  'chat:error': (message: string) => void
}

type ClientToServerEvents = {
  'chat:send': (contenu: string) => void
}

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const SOCKET_URL: string | undefined = import.meta.env.VITE_SOCKET_URL

export function connectChat(): ChatSocket {
  const options = { withCredentials: true, transports: ['websocket', 'polling'] }
  return SOCKET_URL ? io(SOCKET_URL, options) : io(options)
}

export function fetchChatHistory(signal?: AbortSignal): Promise<ChatMessage[]> {
  return http.get<ChatMessage[]>('/chat/messages', undefined, signal)
}

export function postChatMessage(contenu: string): Promise<ChatMessage> {
  return http.post<ChatMessage>('/chat/messages', { contenu })
}
