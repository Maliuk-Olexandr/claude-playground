interface ErrorMessageProps {
  onRetry: () => void
}

export function ErrorMessage({ onRetry }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="mx-auto my-16 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950"
    >
      <h2 className="text-lg font-semibold text-red-800 dark:text-red-200">Не вдалося завантажити покемонів</h2>
      <p className="mt-2 text-red-700 dark:text-red-300">
        Перевірте з'єднання з інтернетом і спробуйте ще раз.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
      >
        Спробувати знову
      </button>
    </div>
  )
}
