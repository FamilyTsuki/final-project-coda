import '../../assets/css/ui.css'

export type ChipOption<T extends string> = {
  value: T
  label: string
}

type FilterChipsProps<T extends string> = {
  label: string
  options: readonly ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function FilterChips<T extends string>({ label, options, value, onChange, className }: FilterChipsProps<T>) {
  return (
    <ul className={['chips', className].filter(Boolean).join(' ')} aria-label={label}>
      {options.map((option) => (
        <li key={option.value}>
          <button
            type="button"
            className="chip"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        </li>
      ))}
    </ul>
  )
}
