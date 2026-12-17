export function Loader() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-4 py-24">
      <div
        aria-hidden="true"
        className="size-12 animate-spin rounded-full border-4 border-slate-200 border-t-red-500"
      />
      <p className="text-slate-600">Завантаження покемонів…</p>
    </div>
  )
}
