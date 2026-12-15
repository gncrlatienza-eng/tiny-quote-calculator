import { calculateLine, calculateQuote, type Totals } from '../domain/pricing'
import type { QuoteLine } from '../domain/quoteLines'

// A saved quote is a snapshot: names, prices and totals are copied at save
// time, so changing the catalog or the discount rule later doesn't change it.
export type SavedQuoteLine = QuoteLine & Totals

export type SavedQuote = {
  id: string
  createdAt: string // ISO 8601
  lines: SavedQuoteLine[]
  totals: Totals
  notes: string // free text, e.g. who picks the order up and when. '' if none.
}

export const MAX_NOTES_LENGTH = 500

// Only the two methods used here, so tests can pass in a simple fake.
// This is the only file that touches localStorage: swapping it for a
// database later means changing this file only.
export type QuoteStore = Pick<Storage, 'getItem' | 'setItem'>

// The version lets a future format change start fresh instead of misreading old data.
export const STORAGE_KEY = 'tiny-quote-calculator/quotes/v1'

// Newest first. Never throws: missing, broken or blocked storage gives an empty list.
export function listQuotes(store?: QuoteStore): SavedQuote[] {
  try {
    const raw = (store ?? localStorage).getItem(STORAGE_KEY)
    if (raw === null) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    // Quotes saved before notes existed have no notes field.
    return parsed.filter(isSavedQuote).map((quote) => ({
      ...quote,
      notes: typeof quote.notes === 'string' ? quote.notes : '',
    }))
  } catch {
    return []
  }
}

// Throws if the quote is empty, the notes are too long, or the browser
// refuses to store it (private mode, storage full), so the caller can show an error.
export function saveQuote(
  lines: QuoteLine[],
  notes: string,
  store?: QuoteStore,
): SavedQuote {
  if (lines.length === 0) {
    throw new Error('Cannot save an empty quote')
  }
  const trimmedNotes = notes.trim()
  if (trimmedNotes.length > MAX_NOTES_LENGTH) {
    throw new RangeError(
      `Notes can be at most ${MAX_NOTES_LENGTH} characters, got ${trimmedNotes.length}`,
    )
  }

  const quote: SavedQuote = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    lines: lines.map((line) => ({
      ...line,
      ...calculateLine(line.priceCents, line.quantity),
    })),
    totals: calculateQuote(lines),
    notes: trimmedNotes,
  }

  const target = store ?? localStorage
  target.setItem(STORAGE_KEY, JSON.stringify([quote, ...listQuotes(target)]))
  return quote
}

// Unknown ids are ignored. Throws if the browser refuses to store the change.
export function deleteQuote(id: string, store?: QuoteStore): void {
  const target = store ?? localStorage
  const remaining = listQuotes(target).filter((quote) => quote.id !== id)
  target.setItem(STORAGE_KEY, JSON.stringify(remaining))
}

// A light shape check, so data edited by hand in DevTools can't crash the page.
function isSavedQuote(value: unknown): value is SavedQuote {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const quote = value as Partial<SavedQuote>
  return (
    typeof quote.id === 'string' &&
    typeof quote.createdAt === 'string' &&
    Array.isArray(quote.lines) &&
    typeof quote.totals?.totalCents === 'number'
  )
}
