import { useEffect, useState } from 'react'
import { fetchPokemonSpecies, type PokemonSpecies } from '../api/pokemon'

/** Species data does not change, so one request per Pokémon is enough for the whole session. */
const speciesCache = new Map<string, PokemonSpecies>()

interface SettledRequest {
  url: string
  attempt: number
  species: PokemonSpecies | null
}

export type PokemonSpeciesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; species: PokemonSpecies }

export function usePokemonSpecies(url: string) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<SettledRequest | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const cached = speciesCache.get(url)
    const request = cached ? Promise.resolve(cached) : fetchPokemonSpecies(url, controller.signal)

    request
      .then((species) => {
        speciesCache.set(url, species)
        if (controller.signal.aborted) return
        setSettled({ url, attempt, species })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon species:', error)
        setSettled({ url, attempt, species: null })
      })

    return () => controller.abort()
  }, [url, attempt])

  let state: PokemonSpeciesState = { status: 'loading' }
  if (settled?.url === url && settled.species) {
    state = { status: 'ready', species: settled.species }
  } else if (settled?.url === url && settled.attempt === attempt) {
    state = { status: 'error' }
  }

  const retry = () => setAttempt((value) => value + 1)

  return { state, retry }
}
