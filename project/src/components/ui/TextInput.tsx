import { useId, type InputHTMLAttributes } from 'react'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
}

export function TextInput({
  className = '',
  error,
  hint,
  id,
  label,
  ...props
}: TextInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const descriptionIds = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium text-ink" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...props}
        aria-describedby={descriptionIds}
        aria-invalid={error ? true : undefined}
        className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-muted ${error ? 'border-rose-400' : 'border-line'} ${className}`}
        id={inputId}
      />
      {hint && <p className="text-xs leading-5 text-ink-muted" id={hintId}>{hint}</p>}
      {error && <p className="text-xs leading-5 text-rose-600" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
