import { useState } from 'react'
import type { Pokemon } from './api/pokemon'
import { EmptyResults } from './components/EmptyResults'
import { ErrorMessage } from './components/ErrorMessage'
import { InlineError } from './components/InlineError'
import { Loader } from './components/Loader'
import { PokemonDetailsDialog } from './components/PokemonDetailsDialog'
import { PokemonGrid } from './components/PokemonGrid'
import { SearchInput } from './components/SearchInput'
import { ThemeToggle } from './components/ThemeToggle'
import { usePokemonSearch } from './hooks/usePokemonSearch'
import { useTheme } from './hooks/useTheme'

function App() {
  const {
    indexStatus,
    query,
    setQuery,
    results,
    isSearching,
    isLoadingMore,
    detailsFailed,
    loadMoreFailed,
    retryIndex,
    retryDetails,
    loadMore,
  } = usePokemonSearch()
  const { theme, toggleTheme } = useTheme()
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null)

  return (
    <div className="min-h-svh bg-slate-100 dark:bg-slate-950">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Каталог покемонів</h1>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        {indexStatus === 'loading' && <Loader />}
        {indexStatus === 'error' && <ErrorMessage onRetry={retryIndex} />}
        {indexStatus === 'ready' && (
          <>
            <SearchInput value={query} onChange={setQuery} isSearching={isSearching} />
            {results === null ? (
              detailsFailed ? <ErrorMessage onRetry={retryDetails} /> : <Loader />
            ) : (
              <>
                {detailsFailed && !loadMoreFailed && (
                  <div className="mb-4">
                    <InlineError onRetry={retryDetails} />
                  </div>
                )}
                {results.total === 0 ? (
                  <EmptyResults query={results.query} />
                ) : (
                  <section aria-busy={isSearching || isLoadingMore}>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">Знайдено: {results.total}</p>
                    <PokemonGrid pokemon={results.pokemon} onSelect={setSelectedPokemon} />
                    {results.pokemon.length < results.total && (
                      <div className="mt-6 flex justify-center">
                        {loadMoreFailed ? (
                          <InlineError onRetry={retryDetails} />
                        ) : (
                          <button
                            type="button"
                            onClick={loadMore}
                            disabled={isLoadingMore}
                            className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-wait disabled:opacity-60 dark:bg-red-700 dark:hover:bg-red-600"
                          >
                            {isLoadingMore ? 'Завантаження…' : 'Показати ще'}
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </>
        )}
      </main>
      {selectedPokemon && (
        <PokemonDetailsDialog
          key={selectedPokemon.id}
          pokemon={selectedPokemon}
          onClose={() => setSelectedPokemon(null)}
        />
      )}
    </div>
  )
}

export default App
