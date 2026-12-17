import type { Pokemon } from '../api/pokemon'
import { PokemonCard } from './PokemonCard'

interface PokemonGridProps {
  pokemon: Pokemon[]
  onSelect: (pokemon: Pokemon) => void
}

export function PokemonGrid({ pokemon, onSelect }: PokemonGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {pokemon.map((item) => (
        <li key={item.id}>
          <PokemonCard pokemon={item} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}
