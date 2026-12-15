import { useState } from 'react'
import { AddLineForm } from './components/AddLineForm'
import { ConfirmDialog } from './components/ConfirmDialog'
import { LinesTable } from './components/LinesTable'
import { QuoteNotes } from './components/QuoteNotes'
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
import {
  deleteQuote,
  listQuotes,
  saveQuote,
  type SavedQuote,
} from './storage/quoteStorage'
import { formatDateTime } from './utils/dates'
import { formatCents } from './utils/money'

type SaveStatus = { kind: 'success' | 'error'; message: string }

function App() {
  const [lines, setLines] = useState<QuoteLine[]>([])
  const [notes, setNotes] = useState('')
  // Read from storage once, on first render.
  const [savedQuotes, setSavedQuotes] = useState(() => listQuotes())
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  // The quote waiting for the user to confirm deletion. null = dialog closed.
  const [pendingDelete, setPendingDelete] = useState<SavedQuote | null>(null)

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
      saveQuote(lines, notes)
      setSavedQuotes(listQuotes())
      setLines([])
      setNotes('')
      setSaveStatus({ kind: 'success', message: 'Quote saved.' })
    } catch {
      setSaveStatus({
        kind: 'error',
        message:
          "Couldn't save the quote. Your browser may be blocking storage.",
      })
    }
  }

  function handleConfirmDelete() {
    if (!pendingDelete) {
      return
    }
    try {
      deleteQuote(pendingDelete.id)
      setSavedQuotes(listQuotes())
      setDeleteError(null)
    } catch {
      setDeleteError(
        "Couldn't delete the quote. Your browser may be blocking storage.",
      )
    }
    setPendingDelete(null)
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
        <QuoteNotes value={notes} onChange={setNotes} />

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
        {deleteError && (
          <p className="status error" role="alert">
            {deleteError}
          </p>
        )}
        <SavedQuotes quotes={savedQuotes} onDelete={setPendingDelete} />
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this quote?"
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        {pendingDelete && (
          <p>
            The quote from {formatDateTime(pendingDelete.createdAt)} for{' '}
            <strong>{formatCents(pendingDelete.totals.totalCents)}</strong> will
            be removed. This can't be undone.
          </p>
        )}
      </ConfirmDialog>
    </main>
  )
}

export default App
