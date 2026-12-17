import { useEffect, useRef, useState } from 'react'
import {
  fetchPokemonDetails,
  fetchPokemonIndex,
  PAGE_SIZE,
  type Pokemon,
  type PokemonIndexEntry,
} from '../api/pokemon'
import { searchPokemon } from '../lib/searchPokemon'

const DEBOUNCE_MS = 300

type IndexState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; index: PokemonIndexEntry[] }

export interface SearchResults {
  query: string
  total: number
  pokemon: Pokemon[]
}

interface RequestKey {
  query: string
  count: number
  attempt: number
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

export function usePokemonSearch() {
  const [indexState, setIndexState] = useState<IndexState>({ status: 'loading' })
  const [indexAttempt, setIndexAttempt] = useState(0)

  const [query, setQuery] = useState('')
  const [request, setRequest] = useState<RequestKey>({ query: '', count: PAGE_SIZE, attempt: 0 })
  const [results, setResults] = useState<SearchResults | null>(null)
  const [failedRequest, setFailedRequest] = useState<RequestKey | null>(null)

  const detailsCache = useRef(new Map<number, Pokemon>())

  // Load the full list of names and ids once.
  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonIndex(controller.signal)
      .then((index) => setIndexState({ status: 'ready', index }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon list:', toError(error))
        setIndexState({ status: 'error' })
      })

    return () => controller.abort()
  }, [indexAttempt])

  // Apply the typed query after a pause in typing.
  useEffect(() => {
    if (query === request.query) return
    const timer = setTimeout(() => {
      setRequest((current) => ({ ...current, query, count: PAGE_SIZE }))
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query, request.query])

  // Load details for the visible matches. Previous results stay on screen until this finishes.
  useEffect(() => {
    if (indexState.status !== 'ready') return
    const controller = new AbortController()
    const cache = detailsCache.current

    const matches = searchPokemon(indexState.index, request.query)
    const visible = matches.slice(0, request.count)
    const missing = visible.filter((entry) => !cache.has(entry.id))

    fetchPokemonDetails(missing, controller.signal)
      .then((loaded) => {
        for (const pokemon of loaded) cache.set(pokemon.id, pokemon)
        setResults({
          query: request.query,
          total: matches.length,
          pokemon: visible.flatMap((entry) => cache.get(entry.id) ?? []),
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon details:', toError(error))
        setFailedRequest(request)
      })

    return () => controller.abort()
  }, [indexState, request])

  const indexReady = indexState.status === 'ready'
  const detailsFailed = failedRequest === request
  const isSearching =
    indexReady && !detailsFailed && (query !== request.query || results?.query !== request.query)
  const isLoadingMore =
    !detailsFailed &&
    results !== null &&
    results.query === request.query &&
    results.pokemon.length < Math.min(request.count, results.total)

  const retryIndex = () => {
    setIndexState({ status: 'loading' })
    setIndexAttempt((value) => value + 1)
  }

  const retryDetails = () => {
    setRequest((current) => ({ ...current, attempt: current.attempt + 1 }))
  }

  const loadMore = () => {
    setRequest((current) => ({ ...current, count: current.count + PAGE_SIZE }))
  }

  return {
    indexStatus: indexState.status,
    query,
    setQuery,
    results,
    isSearching,
    isLoadingMore,
    detailsFailed,
    retryIndex,
    retryDetails,
    loadMore,
  }
}
