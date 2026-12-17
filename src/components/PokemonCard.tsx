import type { Pokemon } from '../api/pokemon'
import { PokemonStats } from './PokemonStats'
import { PokemonTypes } from './PokemonTypes'

interface PokemonCardProps {
  pokemon: Pokemon
  onSelect: (pokemon: Pokemon) => void
}

export function PokemonCard({ pokemon, onSelect }: PokemonCardProps) {
  return (
    <article
      data-testid="pokemon-card"
      className="relative flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-red-300 hover:shadow-md has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-red-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-red-800"
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold capitalize text-slate-900 dark:text-slate-100">
          {/* The button covers the whole card, so a click anywhere opens the details. */}
          <button
            type="button"
            onClick={() => onSelect(pokemon)}
            aria-haspopup="dialog"
            className="capitalize after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none"
          >
            {pokemon.name}
          </button>
        </h2>
        <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
          #{String(pokemon.id).padStart(3, '0')}
        </span>
      </div>

      <div className="my-3 flex aspect-square items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">
        {pokemon.imageUrl ? (
          <img
            src={pokemon.imageUrl}
            alt={pokemon.name}
            loading="lazy"
            width={475}
            height={475}
            className="size-4/5 object-contain"
          />
        ) : (
          <span className="text-sm text-slate-400 dark:text-slate-500">Немає зображення</span>
        )}
      </div>

      <PokemonTypes types={pokemon.types} />
      <PokemonStats stats={pokemon.stats} className="mt-4" />
    </article>
  )
}
