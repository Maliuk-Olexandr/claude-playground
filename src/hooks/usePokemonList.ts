import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from '../api/pokemon'

export type PokemonListState =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; pokemon: Pokemon[] }

export function usePokemonList() {
  const [state, setState] = useState<PokemonListState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonList(controller.signal)
      .then((pokemon) => setState({ status: 'success', pokemon }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon:', error)
        setState({
          status: 'error',
          error: error instanceof Error ? error : new Error(String(error)),
        })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return { state, retry }
}
