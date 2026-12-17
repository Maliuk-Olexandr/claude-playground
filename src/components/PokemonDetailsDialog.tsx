import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import type { Pokemon, PokemonSpecies } from '../api/pokemon'
import { usePokemonSpecies } from '../hooks/usePokemonSpecies'
import { InlineError } from './InlineError'
import { PokemonStats } from './PokemonStats'
import { PokemonTypes } from './PokemonTypes'

const numberFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 })

/** "solar-power" → "solar power". Shown with CSS capitalize. */
function humanize(name: string): string {
  return name.replace(/-/g, ' ')
}

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

interface DetailRow {
  label: string
  value: ReactNode
}

/** Drops rows whose value is missing, so the dialog never shows empty fields. */
function rows(entries: { label: string; value: string | number | null | undefined }[]): DetailRow[] {
  return entries.filter(
    (entry): entry is DetailRow & { value: string | number } =>
      entry.value !== null &&
      entry.value !== undefined &&
      entry.value !== '' &&
      !(typeof entry.value === 'number' && Number.isNaN(entry.value)),
  )
}

function DetailSection({ title, items }: { title: string; items: DetailRow[] }) {
  if (items.length === 0) return null
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {items.map((item) => (
          <div key={item.label} className="contents">
            <dt className="text-slate-600 dark:text-slate-400">{item.label}</dt>
            <dd className="text-slate-900 dark:text-slate-100">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Gallery({ pokemon }: { pokemon: Pokemon }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const images = pokemon.images
  const selected = images[selectedIndex] ?? images[0]

  if (!selected) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        Немає зображення
      </div>
    )
  }

  return (
    <div>
      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">
        <img
          src={selected.url}
          alt={`${pokemon.name} — ${selected.label}`}
          width={475}
          height={475}
          className="size-11/12 object-contain [image-rendering:auto]"
          data-testid="gallery-main"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Інші зображення">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={image.label}
                aria-pressed={index === selectedIndex}
                title={image.label}
                className="flex size-14 items-center justify-center rounded-lg border-2 border-transparent bg-slate-50 hover:border-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 aria-pressed:border-red-500 dark:bg-slate-800 dark:hover:border-red-800 dark:aria-pressed:border-red-500"
              >
                <img src={image.url} alt="" loading="lazy" className="size-12 object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function speciesRows(species: PokemonSpecies): DetailRow[] {
  const status = [species.isLegendary && 'легендарний', species.isMythical && 'міфічний']
    .filter(Boolean)
    .join(', ')
  return rows([
    { label: 'Покоління', value: species.generation },
    { label: 'Середовище', value: species.habitat && capitalizeFirst(humanize(species.habitat)) },
    { label: 'Статус', value: capitalizeFirst(status) },
    { label: 'Шанс зловити', value: species.captureRate === null ? null : `${species.captureRate} з 255` },
  ])
}

interface PokemonDetailsDialogProps {
  pokemon: Pokemon
  onClose: () => void
}

export function PokemonDetailsDialog({ pokemon, onClose }: PokemonDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Whether the current press started and ended outside the content (on the dialog box itself).
  const pressStartedOutside = useRef(false)
  const pressEndedOutside = useRef(false)
  const { state: speciesState, retry } = usePokemonSpecies(pokemon.speciesUrl)
  const species = speciesState.status === 'ready' ? speciesState.species : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // A click on the dialog box itself, not on its content, is a click outside the content.
  // The press must also start and end there: a drag between the content and the backdrop also
  // fires `click` on the dialog, because it is the common ancestor of the press and release targets.
  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressStartedOutside.current = event.target === event.currentTarget
  }

  const handlePointerUp = (event: PointerEvent<HTMLDialogElement>) => {
    pressEndedOutside.current = event.target === event.currentTarget
  }

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const outside = pressStartedOutside.current && pressEndedOutside.current
    pressStartedOutside.current = false
    pressEndedOutside.current = false
    if (outside && event.target === event.currentTarget) event.currentTarget.close()
  }

  const physical = rows([
    { label: 'Зріст', value: pokemon.height === null ? null : `${numberFormat.format(pokemon.height / 10)} м` },
    { label: 'Вага', value: pokemon.weight === null ? null : `${numberFormat.format(pokemon.weight / 10)} кг` },
    { label: 'Базовий досвід', value: pokemon.baseExperience },
  ])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
      aria-labelledby="pokemon-dialog-title"
      className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-2xl bg-transparent p-0 backdrop:bg-slate-950/60"
    >
      <div className="max-h-[calc(100svh-2rem)] overflow-y-auto bg-white p-5 text-slate-900 sm:p-6 dark:bg-slate-900 dark:text-slate-100">
        <header className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="pokemon-dialog-title" className="text-2xl font-bold capitalize">
              {pokemon.name}{' '}
              <span className="font-mono text-base font-normal text-slate-500 dark:text-slate-400">
                #{String(pokemon.id).padStart(3, '0')}
              </span>
            </h2>
            {species?.genus && <p className="text-sm text-slate-600 dark:text-slate-400">{species.genus}</p>}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Закрити"
            className="-m-1 rounded-lg p-1 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-red-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <Gallery pokemon={pokemon} />

          <div className="space-y-5">
            {pokemon.types.length > 0 && <PokemonTypes types={pokemon.types} />}

            {speciesState.status === 'loading' && (
              <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
                Завантаження опису…
              </p>
            )}
            {speciesState.status === 'error' && (
              <InlineError onRetry={retry} message="Не вдалося завантажити опис покемона." />
            )}
            {species?.description && (
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{species.description}</p>
            )}

            <DetailSection title="Фізичні дані" items={physical} />

            {pokemon.abilities.length > 0 && (
              <section>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Здібності
                </h3>
                <ul className="flex flex-wrap gap-2 text-sm">
                  {pokemon.abilities.map((ability) => (
                    <li
                      key={ability.name}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 capitalize dark:bg-slate-800"
                    >
                      {humanize(ability.name)}
                      {ability.isHidden && (
                        <span className="ml-1 text-xs normal-case text-slate-500 dark:text-slate-400">(прихована)</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {species && <DetailSection title="Вид" items={speciesRows(species)} />}

            {pokemon.stats.length > 0 && (
              <section>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Характеристики
                </h3>
                <PokemonStats stats={pokemon.stats} />
              </section>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
