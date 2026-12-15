import { useState } from 'react'
import { AddLineForm } from './components/AddLineForm'
import { LinesTable } from './components/LinesTable'
import { QuoteTotals } from './components/QuoteTotals'
import { SavedQuotes } from './components/SavedQuotes'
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
import { listQuotes, saveQuote } from './storage/quoteStorage'

type SaveStatus = { kind: 'success' | 'error'; message: string }

function App() {
  const [lines, setLines] = useState<QuoteLine[]>([])
  // Read from storage once, on first render.
  const [savedQuotes, setSavedQuotes] = useState(() => listQuotes())
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null)

  // Worked out on every render instead of stored, so it can't go out of sync.
  const totals = calculateQuote(lines)

  function handleAdd(product: Product, quantity: number) {
    setLines((current) => addLine(current, product, quantity))
    setSaveStatus(null)
  }

  function handleQuantityChange(productId: string, quantity: number) {
    setLines((current) => updateQuantity(current, productId, quantity))
  }

  function handleRemove(productId: string) {
    setLines((current) => removeLine(current, productId))
  }

  function handleSave() {
    try {
      saveQuote(lines)
      setSavedQuotes(listQuotes())
      setLines([])
      setSaveStatus({ kind: 'success', message: 'Quote saved.' })
    } catch {
      setSaveStatus({
        kind: 'error',
        message:
          "Couldn't save the quote. Your browser may be blocking storage.",
      })
    }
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

        <div className="actions">
          {saveStatus && (
            <p className={`status ${saveStatus.kind}`} role="status">
              {saveStatus.message}
            </p>
          )}
          <button
            type="button"
            className="primary"
            onClick={handleSave}
            disabled={lines.length === 0}
          >
            Save quote
          </button>
        </div>
      </section>

      <section aria-labelledby="saved-quotes-heading">
        <h2 id="saved-quotes-heading">Saved quotes</h2>
        <SavedQuotes quotes={savedQuotes} />
      </section>
    </main>
  )
}

export default App
