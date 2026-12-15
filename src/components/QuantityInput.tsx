import { useState } from 'react'
import { parseQuantity } from '../domain/quoteLines'

type Props = {
  value: number
  label: string
  onChange: (quantity: number) => void
}

// Keeps the typed text separate from the quantity, so the box can be empty
// or invalid while typing without breaking the totals. The quote only
// changes when the text is a valid quantity.
export function QuantityInput({ value, label, onChange }: Props) {
  const [text, setText] = useState(String(value))
  const [lastValue, setLastValue] = useState(value)

  // If the quantity changes from outside (e.g. the same product is added
  // again and merged), show the new number.
  if (value !== lastValue) {
    setLastValue(value)
    setText(String(value))
  }

  const isValid = parseQuantity(text) !== null

  function handleChange(nextText: string) {
    setText(nextText)
    const quantity = parseQuantity(nextText)
    if (quantity !== null) {
      onChange(quantity)
    }
  }

  // Leaving the box with invalid text puts the last valid quantity back.
  function handleBlur() {
    if (!isValid) {
      setText(String(value))
    }
  }

  return (
    <input
      className="quantity"
      type="text"
      inputMode="numeric"
      value={text}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={handleBlur}
      aria-label={label}
      aria-invalid={!isValid}
    />
  )
}
