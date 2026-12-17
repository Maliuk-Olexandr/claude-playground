const API_BASE_URL = 'https://pokeapi.co/api/v2'

export const PAGE_SIZE = 20

interface NamedResource {
  name: string
  url: string
}

interface PokemonListResponse {
  results: NamedResource[]
}

interface PokemonDetailsResponse {
  id: number
  name: string
  sprites: {
    front_default: string | null
    other?: {
      'official-artwork'?: {
        front_default: string | null
      }
    }
  }
  types: { slot: number; type: NamedResource }[]
  stats: { base_stat: number; stat: NamedResource }[]
}

export interface PokemonStat {
  name: string
  value: number
}

export interface Pokemon {
  id: number
  name: string
  imageUrl: string | null
  types: string[]
  stats: PokemonStat[]
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText} (${url})`)
  }
  return (await response.json()) as T
}

function toPokemon(data: PokemonDetailsResponse): Pokemon {
  return {
    id: data.id,
    name: data.name,
    imageUrl:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default,
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((entry) => entry.type.name),
    stats: data.stats.map((entry) => ({
      name: entry.stat.name,
      value: entry.base_stat,
    })),
  }
}

/** Entries with an id at or above this value are alternate forms (mega, gmax, regional). */
const ALTERNATE_FORM_MIN_ID = 10000

export interface PokemonIndexEntry {
  id: number
  name: string
  url: string
}

function idFromUrl(url: string): number {
  return Number(url.replace(/\/+$/, '').split('/').pop())
}

/** Loads the full list of base Pokémon (names and ids only), sorted by id. */
export async function fetchPokemonIndex(signal: AbortSignal): Promise<PokemonIndexEntry[]> {
  const list = await getJson<PokemonListResponse>(
    `${API_BASE_URL}/pokemon?limit=100000`,
    signal,
  )
  return list.results
    .map((item) => ({ id: idFromUrl(item.url), name: item.name, url: item.url }))
    .filter((entry) => Number.isInteger(entry.id) && entry.id < ALTERNATE_FORM_MIN_ID)
    .sort((a, b) => a.id - b.id)
}

export interface PokemonDetailsResult {
  loaded: Pokemon[]
  errors: Error[]
}

/** Loads details for every entry. One failed request does not discard the others. */
export async function fetchPokemonDetails(
  entries: PokemonIndexEntry[],
  signal: AbortSignal,
): Promise<PokemonDetailsResult> {
  const settled = await Promise.allSettled(
    entries.map((entry) => getJson<PokemonDetailsResponse>(entry.url, signal)),
  )
  const result: PokemonDetailsResult = { loaded: [], errors: [] }
  for (const outcome of settled) {
    if (outcome.status === 'fulfilled') {
      result.loaded.push(toPokemon(outcome.value))
    } else {
      const reason: unknown = outcome.reason
      result.errors.push(reason instanceof Error ? reason : new Error(String(reason)))
    }
  }
  return result
}
