import { useState } from 'react'
import { AddLineForm } from './components/AddLineForm'
import { LinesTable } from './components/LinesTable'
import { QuoteTotals } from './components/QuoteTotals'
import {
  BULK_DISCOUNT_MIN_QUANTITY,
  BULK_DISCOUNT_PERCENT,
  calculateQuote,
} from './domain/pricing'
import type { Product } from './domain/products'
import {
  addLine,
  removeLine,
  updateQuantity,
  type QuoteLine,
} from './domain/quoteLines'

function App() {
  const [lines, setLines] = useState<QuoteLine[]>([])

  // Worked out on every render instead of stored, so it can't go out of sync.
  const totals = calculateQuote(lines)

  function handleAdd(product: Product, quantity: number) {
    setLines((current) => addLine(current, product, quantity))
  }

  function handleQuantityChange(productId: string, quantity: number) {
    setLines((current) => updateQuantity(current, productId, quantity))
  }

  function handleRemove(productId: string) {
    setLines((current) => removeLine(current, productId))
  }

  return (
    <main>
      <header>
        <h1>Tiny Quote Calculator</h1>
        <p className="hint">
          Order {BULK_DISCOUNT_MIN_QUANTITY} or more of one product to get{' '}
          {BULK_DISCOUNT_PERCENT}% off that line.
        </p>
      </header>

      <section aria-labelledby="new-quote-heading">
        <h2 id="new-quote-heading">New quote</h2>
        <AddLineForm lines={lines} onAdd={handleAdd} />
        <LinesTable
          lines={lines}
          onQuantityChange={handleQuantityChange}
          onRemove={handleRemove}
        />
        <QuoteTotals totals={totals} />
      </section>
    </main>
  )
}

export default App
