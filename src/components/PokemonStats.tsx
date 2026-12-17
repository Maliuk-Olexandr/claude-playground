import type { PokemonStat } from '../api/pokemon'

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

const MAX_BASE_STAT = 255

interface PokemonStatsProps {
  stats: PokemonStat[]
  className?: string
}

export function PokemonStats({ stats, className = '' }: PokemonStatsProps) {
  return (
    <dl className={`space-y-1.5 text-sm ${className}`}>
      {stats.map((stat) => (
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
  )
}
