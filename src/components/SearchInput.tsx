interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  isSearching: boolean
}

export function SearchInput({ value, onChange, isSearching }: SearchInputProps) {
  return (
    <div className="mb-6">
      <label htmlFor="pokemon-search" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        Пошук покемона
      </label>
      <div className="flex items-center gap-3">
        <input
          id="pokemon-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Пошук за ім'ям або ID"
          autoComplete="off"
          className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-red-900"
        />
        <span role="status" aria-live="polite" className="min-w-16 text-sm text-slate-500 dark:text-slate-400">
          {isSearching ? 'Пошук…' : ''}
        </span>
      </div>
    </div>
  )
}
