interface EmptyResultsProps {
  query: string
}

export function EmptyResults({ query }: EmptyResultsProps) {
  return (
    <div className="mx-auto my-16 max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
      <p className="text-slate-700 dark:text-slate-300">Покемонів за запитом «{query.trim()}» не знайдено</p>
    </div>
  )
}
