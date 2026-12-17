import type { Pokemon } from '../api/pokemon'

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

const TYPE_COLORS: Record<string, string> = {
  normal: 'bg-stone-400',
  fire: 'bg-orange-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400 text-slate-900',
  grass: 'bg-green-500',
  ice: 'bg-cyan-400 text-slate-900',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-amber-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-600',
  rock: 'bg-yellow-700',
  ghost: 'bg-violet-700',
  dragon: 'bg-indigo-700',
  dark: 'bg-stone-700',
  steel: 'bg-slate-500',
  fairy: 'bg-pink-300 text-slate-900',
}

const MAX_BASE_STAT = 255

interface PokemonCardProps {
  pokemon: Pokemon
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  return (
    <article
      data-testid="pokemon-card"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold capitalize text-slate-900 dark:text-slate-100">{pokemon.name}</h2>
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

      <ul className="flex flex-wrap gap-2" aria-label="Типи">
        {pokemon.types.map((type) => (
          <li
            key={type}
            className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize text-white ${TYPE_COLORS[type] ?? 'bg-slate-400'}`}
          >
            {type}
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-1.5 text-sm">
        {pokemon.stats.map((stat) => (
          <div key={stat.name} className="grid grid-cols-[4.5rem_2rem_1fr] items-center gap-2">
            <dt className="text-slate-600 dark:text-slate-400">{STAT_LABELS[stat.name] ?? stat.name}</dt>
            <dd className="text-right font-mono text-slate-900 dark:text-slate-100">{stat.value}</dd>
            <dd aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-red-500"
                style={{ width: `${Math.min(100, (stat.value / MAX_BASE_STAT) * 100)}%` }}
              />
            </dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
