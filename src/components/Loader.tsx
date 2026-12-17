export function Loader() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-4 py-24">
      <div
        aria-hidden="true"
        className="size-12 animate-spin rounded-full border-4 border-slate-200 border-t-red-500 dark:border-slate-700 dark:border-t-red-500"
      />
      <p className="text-slate-600 dark:text-slate-400">Завантаження покемонів…</p>
    </div>
  )
}
