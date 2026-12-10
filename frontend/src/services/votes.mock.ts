import type { VoteOption, VoteSujet, VoteSujetInput } from '../types/votes'

let prochainId = 4
let prochainOptionId = 20

let sujets: VoteSujet[] = [
  {
    id: 3,
    titre: 'Faut-il rationner le charbon cet hiver ?',
    description: "La chaudière centrale consomme 30 % de plus qu'en automne.",
    ouvert: true,
    date_cloture: '2026-12-20T18:00:00.000Z',
    totalVotes: 0,
    monVote: null, // ouvert, pas encore voté
    options: [
      { id: 7, libelle: 'Oui', votes: 0, pourcentage: 0 },
      { id: 8, libelle: 'Non', votes: 0, pourcentage: 0 },
    ],
  },
  {
    id: 2,
    titre: 'Quelle couleur pour la nouvelle horloge ?',
    description: null,
    ouvert: true,
    date_cloture: null,
    totalVotes: 4,
    monVote: 5, // ouvert, déjà voté
    options: [
      { id: 5, libelle: 'Cuivre', votes: 3, pourcentage: 75 },
      { id: 6, libelle: 'Laiton', votes: 1, pourcentage: 25 },
    ],
  },
  {
    id: 1,
    titre: 'Ouvrir la serre le dimanche ?',
    description: 'Vote terminé.',
    ouvert: false,
    date_cloture: '2026-11-30T12:00:00.000Z',
    totalVotes: 10,
    monVote: null, // clos
    options: [
      { id: 1, libelle: 'Oui', votes: 6, pourcentage: 60 },
      { id: 2, libelle: 'Non', votes: 4, pourcentage: 40 },
    ],
  },
]

// Simule la lenteur du réseau pour voir le spinner
function attendre<T>(valeur: T, ms = 400): Promise<T> {
  return new Promise<T>((resolve) => setTimeout(() => resolve(valeur), ms))
}

function avecTotaux(options: VoteOption[]): Pick<VoteSujet, 'options' | 'totalVotes'> {
  const total = options.reduce((somme, o) => somme + o.votes, 0)
  return {
    totalVotes: total,
    options: options.map((o) => ({
      ...o,
      pourcentage: total === 0 ? 0 : Math.round((o.votes / total) * 100),
    })),
  }
}

export function fetchVotesMock(): Promise<VoteSujet[]> {
  // Ouverts d'abord, puis du plus récent au plus ancien
  const tries = [...sujets].sort((a, b) => Number(b.ouvert) - Number(a.ouvert) || b.id - a.id)
  return attendre(tries)
}

export function fetchVoteMock(voteId: number): Promise<VoteSujet> {
  const sujet = sujets.find((s) => s.id === voteId)
  if (!sujet) return Promise.reject(new Error('Sujet introuvable.'))
  return attendre(sujet)
}

export function creerVoteMock(input: VoteSujetInput): Promise<VoteSujet> {
  const titre = input.titre.trim()
  const libelles = input.options.map((o) => o.trim())

  if (titre.length < 3 || titre.length > 100) return Promise.reject(new Error('Le titre fait entre 3 et 100 caractères.'))
  if ((input.description ?? '').length > 1000) return Promise.reject(new Error('La description fait 1000 caractères maximum.'))
  if (libelles.length < 2 || libelles.length > 6) return Promise.reject(new Error('Il faut entre 2 et 6 options.'))
  if (libelles.some((l) => l.length === 0 || l.length > 100)) return Promise.reject(new Error('Chaque option fait de 1 à 100 caractères.'))
  if (new Set(libelles).size !== libelles.length) return Promise.reject(new Error('Deux options sont identiques.'))
  if (input.date_cloture && !(new Date(input.date_cloture).getTime() > Date.now())) {
    return Promise.reject(new Error('La date de clôture doit être dans le futur.'))
  }

  const nouveau: VoteSujet = {
    id: prochainId++,
    titre,
    description: input.description?.trim() || null,
    ouvert: true,
    date_cloture: input.date_cloture ?? null,
    totalVotes: 0,
    monVote: null,
    options: libelles.map((libelle) => ({ id: prochainOptionId++, libelle, votes: 0, pourcentage: 0 })),
  }
  sujets = [nouveau, ...sujets]
  return attendre(nouveau)
}

export function voterMock(voteId: number, optionId: number): Promise<VoteSujet> {
  const sujet = sujets.find((s) => s.id === voteId)
  if (!sujet) return Promise.reject(new Error('Sujet introuvable.'))
  if (!sujet.ouvert) return Promise.reject(new Error('Ce sujet est clos.'))
  if (sujet.monVote !== null) return Promise.reject(new Error('Vous avez déjà voté sur ce sujet.'))
  if (!sujet.options.some((o) => o.id === optionId)) return Promise.reject(new Error("Cette option n'appartient pas à ce sujet."))

  const options = sujet.options.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o))
  const misAJour: VoteSujet = { ...sujet, ...avecTotaux(options), monVote: optionId }
  sujets = sujets.map((s) => (s.id === voteId ? misAJour : s))
  return attendre(misAJour)
}

export function cloturerVoteMock(voteId: number): Promise<VoteSujet> {
  const sujet = sujets.find((s) => s.id === voteId)
  if (!sujet) return Promise.reject(new Error('Sujet introuvable.'))
  const clos: VoteSujet = { ...sujet, ouvert: false }
  sujets = sujets.map((s) => (s.id === voteId ? clos : s))
  return attendre(clos)
}

export function supprimerVoteMock(voteId: number): Promise<void> {
  if (!sujets.some((s) => s.id === voteId)) return Promise.reject(new Error('Sujet introuvable.'))
  sujets = sujets.filter((s) => s.id !== voteId)
  return attendre(undefined)
}
