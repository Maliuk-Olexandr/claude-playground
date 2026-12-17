const API_BASE_URL = 'https://pokeapi.co/api/v2'

export const PAGE_SIZE = 20

interface NamedResource {
  name: string
  url: string
}

interface PokemonListResponse {
  results: NamedResource[]
}

interface SpriteSet {
  front_default?: string | null
  front_shiny?: string | null
}

interface PokemonDetailsResponse {
  id: number
  name: string
  height: number | null
  weight: number | null
  base_experience: number | null
  species: NamedResource
  sprites: SpriteSet & {
    back_default?: string | null
    back_shiny?: string | null
    other?: {
      'official-artwork'?: SpriteSet
      home?: SpriteSet
    }
  }
  abilities: { ability: NamedResource; is_hidden: boolean; slot: number }[]
  types: { slot: number; type: NamedResource }[]
  stats: { base_stat: number; stat: NamedResource }[]
}

export interface PokemonStat {
  name: string
  value: number
}

export interface PokemonAbility {
  name: string
  isHidden: boolean
}

export interface PokemonImage {
  url: string
  label: string
}

export interface Pokemon {
  id: number
  name: string
  imageUrl: string | null
  types: string[]
  stats: PokemonStat[]
  /** Height in decimetres. */
  height: number | null
  /** Weight in hectograms. */
  weight: number | null
  baseExperience: number | null
  abilities: PokemonAbility[]
  /** Every available picture, largest first, without duplicates. */
  images: PokemonImage[]
  speciesUrl: string
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText} (${url})`)
  }
  return (await response.json()) as T
}

function collectImages(sprites: PokemonDetailsResponse['sprites']): PokemonImage[] {
  const artwork = sprites.other?.['official-artwork']
  const home = sprites.other?.home
  const candidates: { url: string | null | undefined; label: string }[] = [
    { url: artwork?.front_default, label: 'Artwork' },
    { url: artwork?.front_shiny, label: 'Artwork shiny' },
    { url: home?.front_default, label: 'Home' },
    { url: home?.front_shiny, label: 'Home shiny' },
    { url: sprites.front_default, label: 'Спереду' },
    { url: sprites.back_default, label: 'Ззаду' },
    { url: sprites.front_shiny, label: 'Спереду shiny' },
    { url: sprites.back_shiny, label: 'Ззаду shiny' },
  ]
  const seen = new Set<string>()
  const images: PokemonImage[] = []
  for (const { url, label } of candidates) {
    if (!url || seen.has(url)) continue
    seen.add(url)
    images.push({ url, label })
  }
  return images
}

function toPokemon(data: PokemonDetailsResponse): Pokemon {
  return {
    id: data.id,
    name: data.name,
    imageUrl:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default ??
      null,
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((entry) => entry.type.name),
    stats: data.stats.map((entry) => ({
      name: entry.stat.name,
      value: entry.base_stat,
    })),
    height: data.height ?? null,
    weight: data.weight ?? null,
    baseExperience: data.base_experience ?? null,
    abilities: [...data.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map((entry) => ({ name: entry.ability.name, isHidden: entry.is_hidden })),
    images: collectImages(data.sprites),
    speciesUrl: data.species.url,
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

interface LocalizedText {
  language: NamedResource
}

interface PokemonSpeciesResponse {
  capture_rate: number | null
  is_legendary: boolean
  is_mythical: boolean
  habitat: NamedResource | null
  generation: NamedResource | null
  genera: (LocalizedText & { genus: string })[]
  flavor_text_entries: (LocalizedText & { flavor_text: string })[]
}

export interface PokemonSpecies {
  genus: string | null
  description: string | null
  habitat: string | null
  /** Generation as a Roman numeral, e.g. "IV". */
  generation: string | null
  isLegendary: boolean
  isMythical: boolean
  /** 0–255; higher means easier to catch. */
  captureRate: number | null
}

const DESCRIPTION_LANGUAGE = 'en'

/** Flavor texts contain form feeds, soft hyphens and hard line breaks from the game screens. */
function cleanFlavorText(text: string): string {
  return text
    .replace(/\u00ad\s*/g, '')
    .replace(/[\f\n\r\t\v]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function nonEmpty(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function toSpecies(data: PokemonSpeciesResponse): PokemonSpecies {
  const genus = data.genera.find((entry) => entry.language.name === DESCRIPTION_LANGUAGE)
  // The API lists flavor texts from the oldest game to the newest.
  const flavor = data.flavor_text_entries.findLast(
    (entry) => entry.language.name === DESCRIPTION_LANGUAGE,
  )
  const generation = data.generation?.name.replace(/^generation-/, '').toUpperCase()
  return {
    genus: nonEmpty(genus?.genus),
    description: nonEmpty(flavor ? cleanFlavorText(flavor.flavor_text) : null),
    habitat: nonEmpty(data.habitat?.name),
    generation: nonEmpty(generation),
    isLegendary: data.is_legendary,
    isMythical: data.is_mythical,
    captureRate: data.capture_rate ?? null,
  }
}

/** Loads species data: description, category and biology. */
export async function fetchPokemonSpecies(url: string, signal: AbortSignal): Promise<PokemonSpecies> {
  return toSpecies(await getJson<PokemonSpeciesResponse>(url, signal))
}
