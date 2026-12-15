import { describe, expect, it } from 'vitest'
import type { QuoteLine } from '../domain/quoteLines'
import {
  deleteQuote,
  listQuotes,
  MAX_NOTES_LENGTH,
  saveQuote,
  STORAGE_KEY,
  type QuoteStore,
} from './quoteStorage'

// An in-memory stand-in for localStorage.
function createFakeStore(initial: Record<string, string> = {}): QuoteStore {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
  }
}

const ddr4Line: QuoteLine = {
  productId: 'ddr4-8gb',
  name: 'DDR4 8GB',
  priceCents: 2499,
  quantity: 100,
}

const ddr5Line: QuoteLine = {
  productId: 'ddr5-8gb',
  name: 'DDR5 8GB',
  priceCents: 3499,
  quantity: 2,
}

describe('saveQuote and listQuotes', () => {
  it('returns an empty list when nothing is saved', () => {
    expect(listQuotes(createFakeStore())).toEqual([])
  })

  it('saves a quote with its lines and totals', () => {
    const store = createFakeStore()
    const saved = saveQuote([ddr4Line, ddr5Line], '', store)

    expect(listQuotes(store)).toEqual([saved])
    expect(saved.totals).toEqual({
      subtotalCents: 256898,
      discountCents: 24990,
      totalCents: 231908,
    })
    expect(saved.lines[0]).toMatchObject({
      productId: 'ddr4-8gb',
      quantity: 100,
      discountCents: 24990,
      totalCents: 224910,
    })
  })

  it('lists the newest quote first', () => {
    const store = createFakeStore()
    const first = saveQuote([ddr4Line], '', store)
    const second = saveQuote([ddr5Line], '', store)

    expect(listQuotes(store).map((quote) => quote.id)).toEqual([
      second.id,
      first.id,
    ])
  })

  it('refuses to save an empty quote', () => {
    const store = createFakeStore()

    expect(() => saveQuote([], '', store)).toThrow()
    expect(listQuotes(store)).toEqual([])
  })

  it('keeps the saved copy when the original lines change later', () => {
    const store = createFakeStore()
    const lines = [{ ...ddr4Line }]
    saveQuote(lines, '', store)

    lines[0].priceCents = 9999

    expect(listQuotes(store)[0].lines[0].priceCents).toBe(2499)
  })
})

describe('listQuotes with bad data', () => {
  it('returns an empty list for broken JSON', () => {
    const store = createFakeStore({ [STORAGE_KEY]: '{not json' })

    expect(listQuotes(store)).toEqual([])
  })

  it('returns an empty list when the data is not a list', () => {
    const store = createFakeStore({ [STORAGE_KEY]: '{"id":"x"}' })

    expect(listQuotes(store)).toEqual([])
  })

  it('skips entries that are not saved quotes', () => {
    const store = createFakeStore()
    const saved = saveQuote([ddr4Line], '', store)
    const raw = JSON.parse(store.getItem(STORAGE_KEY) ?? '[]')
    store.setItem(STORAGE_KEY, JSON.stringify([...raw, { id: 1 }, null]))

    expect(listQuotes(store)).toEqual([saved])
  })

  it('returns an empty list when storage throws', () => {
    const store: QuoteStore = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {},
    }

    expect(listQuotes(store)).toEqual([])
  })
})

describe('deleteQuote', () => {
  it('removes only the quote with that id', () => {
    const store = createFakeStore()
    const keep = saveQuote([ddr4Line], '', store)
    const remove = saveQuote([ddr5Line], '', store)

    deleteQuote(remove.id, store)

    expect(listQuotes(store)).toEqual([keep])
  })

  it('does nothing for an unknown id', () => {
    const store = createFakeStore()
    const saved = saveQuote([ddr4Line], '', store)

    deleteQuote('not-a-real-id', store)

    expect(listQuotes(store)).toEqual([saved])
  })
})

describe('quote notes', () => {
  it('saves notes without surrounding spaces', () => {
    const store = createFakeStore()
    saveQuote([ddr4Line], '  Pickup: Juan, Fri 3 PM\nPO #1042  ', store)

    expect(listQuotes(store)[0].notes).toBe('Pickup: Juan, Fri 3 PM\nPO #1042')
  })

  it('accepts notes at the length limit', () => {
    const store = createFakeStore()
    const notes = 'a'.repeat(MAX_NOTES_LENGTH)

    expect(saveQuote([ddr4Line], notes, store).notes).toBe(notes)
  })

  it('refuses notes over the length limit', () => {
    const store = createFakeStore()

    expect(() =>
      saveQuote([ddr4Line], 'a'.repeat(MAX_NOTES_LENGTH + 1), store),
    ).toThrow(RangeError)
    expect(listQuotes(store)).toEqual([])
  })

  it('gives empty notes to quotes saved before notes existed', () => {
    const store = createFakeStore()
    const saved = saveQuote([ddr4Line], '', store)
    const { notes: _removed, ...oldFormat } = saved
    store.setItem(STORAGE_KEY, JSON.stringify([oldFormat]))

    expect(listQuotes(store)).toEqual([{ ...oldFormat, notes: '' }])
  })
})
