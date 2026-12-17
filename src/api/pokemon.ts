const API_BASE_URL = 'https://pokeapi.co/api/v2'

export const POKEMON_LIMIT = 18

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

export async function fetchPokemonList(signal: AbortSignal): Promise<Pokemon[]> {
  const list = await getJson<PokemonListResponse>(
    `${API_BASE_URL}/pokemon?limit=${POKEMON_LIMIT}`,
    signal,
  )
  const details = await Promise.all(
    list.results.map((item) => getJson<PokemonDetailsResponse>(item.url, signal)),
  )
  return details.map(toPokemon)
}
