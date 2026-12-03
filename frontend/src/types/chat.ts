export type ChatAuthor = {
  id: number
  pseudo: string
  role: string
}

export type ChatMessage = {
  id: number
  auteur_id: number | null
  contenu: string
  date_envoie: string
  comptes__users: ChatAuthor | null
}

export type ChatConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error'
