import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { PokemonGrid } from './components/PokemonGrid'
import { usePokemonList } from './hooks/usePokemonList'

function App() {
  const { state, retry } = usePokemonList()

  return (
    <div className="min-h-svh bg-slate-100">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold text-slate-900">Каталог покемонів</h1>
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && <ErrorMessage onRetry={retry} />}
        {state.status === 'success' && <PokemonGrid pokemon={state.pokemon} />}
      </main>
    </div>
  )
}

export default App
