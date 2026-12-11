import { http } from './http'
import type { VoteSujet, VoteSujetInput } from '../types/votes'

export function fetchVotes(signal?: AbortSignal): Promise<VoteSujet[]> {
  return http.get<VoteSujet[]>('/votes', undefined, signal)
}

export function fetchVote(voteId: number, signal?: AbortSignal): Promise<VoteSujet> {
  return http.get<VoteSujet>(`/votes/${voteId}`, undefined, signal)
}

export function creerVote(input: VoteSujetInput): Promise<VoteSujet> {
  return http.post<VoteSujet>('/votes', input)
}

export function voter(voteId: number, optionId: number): Promise<VoteSujet> {
  return http.post<VoteSujet>(`/votes/${voteId}/ballots`, { option_id: optionId })
}

export function cloturerVote(voteId: number): Promise<VoteSujet> {
  return http.patch<VoteSujet>(`/votes/${voteId}/close`)
}

export function supprimerVote(voteId: number): Promise<void> {
  return http.delete<void>(`/votes/${voteId}`)
}
