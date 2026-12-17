import type { PokemonIndexEntry } from '../api/pokemon'

/**
 * Matches entries whose name contains the query (case-insensitive)
 * or whose id equals the query when it is a number (an optional leading "#" is allowed).
 * An empty query matches every entry.
 */
export function searchPokemon(
  index: PokemonIndexEntry[],
  query: string,
): PokemonIndexEntry[] {
  const normalized = query.trim().toLowerCase()
  if (normalized === '') return index

  const idMatch = /^#?(\d+)$/.exec(normalized)
  const id = idMatch ? Number(idMatch[1]) : null

  return index.filter((entry) => entry.name.includes(normalized) || entry.id === id)
}
