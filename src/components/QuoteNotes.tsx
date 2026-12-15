import { useId } from 'react'
import { MAX_NOTES_LENGTH } from '../storage/quoteStorage'

type Props = {
  value: string
  onChange: (notes: string) => void
}

export function QuoteNotes({ value, onChange }: Props) {
  const id = useId()
  const counterId = useId()

  return (
    <div className="quote-notes">
      <label htmlFor={id}>Notes (optional)</label>
      <textarea
        id={id}
        rows={3}
        // maxLength stops typing past the limit; saveQuote checks it again.
        maxLength={MAX_NOTES_LENGTH}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. Picked up by Juan Dela Cruz, Fri Dec 18 at 3 PM. PO #1042."
        aria-describedby={counterId}
      />
      <span id={counterId} className="muted counter">
        {value.length} / {MAX_NOTES_LENGTH}
      </span>
    </div>
  )
}
