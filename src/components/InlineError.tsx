interface InlineErrorProps {
  onRetry: () => void
  message?: string
}

/** A compact error shown next to results that stay on screen. */
export function InlineError({
  onRetry,
  message = "Не вдалося завантажити покемонів. Перевірте з'єднання з інтернетом.",
}: InlineErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
      >
        Спробувати знову
      </button>
    </div>
  )
}
