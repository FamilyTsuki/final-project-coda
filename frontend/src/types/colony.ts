export type EventType = 'ravitaillement' | 'maintenance' | 'couvre_feu' | 'conseil'

export type ColonyEvent = {
  id: number
  titre: string
  type_evenement: EventType | string
  date_debut: string
  date_fin: string | null
}

export type ShiftKind = 'matin' | 'soir'

export type ShiftNote = {
  id: number
  jour: string
  quart: ShiftKind
  contenu: string
  auteur?: string
  date_modification?: string
}

export type ShiftNoteInput = {
  jour: string
  quart: ShiftKind
  contenu: string
}

export type JournalCategory = 'commerce' | 'bourse' | 'chaudiere' | 'alerte' | 'colonie'

export type JournalEntry = {
  id: number
  message: string
  date_action: string
  categorie?: JournalCategory
}

export type JournalStats = {
  citoyens_connectes: number
  transactions_jour: number
  alertes_24h: number
  notes_quart: number
}

export type SulfurReading = {
  taux: number
  date: string
}

export type ContactSubject = 'commande' | 'produit' | 'compte' | 'autre'

export type ContactInput = {
  nom: string
  email: string
  sujet: ContactSubject
  contenu: string
  numero_commande: string | null
  consentement: boolean
}
