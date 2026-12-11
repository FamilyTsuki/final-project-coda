export type VoteOption = {
  id: number
  libelle: string
  votes: number
  pourcentage: number
}

export type VoteSujet = {
  id: number
  titre: string
  description: string | null
  ouvert: boolean
  date_cloture: string | null
  totalVotes: number
  monVote: number | null // id de l'option choisie, ou null
  options: VoteOption[]
}

export type VoteSujetInput = {
  titre: string
  description?: string
  date_cloture?: string
  options: string[]
}
