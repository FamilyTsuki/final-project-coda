import { http } from './http'
import * as mock from './votes.mock'
import type { VoteSujet, VoteSujetInput } from '../types/votes'

const USE_MOCK = import.meta.env.VITE_MOCK_VOTES === 'true'

export function fetchVotes(signal?: AbortSignal): Promise<VoteSujet[]> {
  if (USE_MOCK) return mock.fetchVotesMock()
  return http.get<VoteSujet[]>('/votes', undefined, signal)
}

export function fetchVote(voteId: number, signal?: AbortSignal): Promise<VoteSujet> {
  if (USE_MOCK) return mock.fetchVoteMock(voteId)
  return http.get<VoteSujet>(`/votes/${voteId}`, undefined, signal)
}

export function creerVote(input: VoteSujetInput): Promise<VoteSujet> {
  if (USE_MOCK) return mock.creerVoteMock(input)
  return http.post<VoteSujet>('/votes', input)
}

export function voter(voteId: number, optionId: number): Promise<VoteSujet> {
  if (USE_MOCK) return mock.voterMock(voteId, optionId)
  return http.post<VoteSujet>(`/votes/${voteId}/ballots`, { option_id: optionId })
}

export function cloturerVote(voteId: number): Promise<VoteSujet> {
  if (USE_MOCK) return mock.cloturerVoteMock(voteId)
  return http.patch<VoteSujet>(`/votes/${voteId}/close`)
}

export function supprimerVote(voteId: number): Promise<void> {
  if (USE_MOCK) return mock.supprimerVoteMock(voteId)
  return http.delete<void>(`/votes/${voteId}`)
}
