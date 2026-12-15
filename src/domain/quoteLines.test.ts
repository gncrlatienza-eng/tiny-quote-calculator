import { describe, expect, it } from 'vitest'
import { calculateQuote } from './pricing'
import type { Product } from './products'
import {
  addLine,
  isValidQuantity,
  MAX_QUANTITY,
  parseQuantity,
  removeLine,
  updateQuantity,
  type QuoteLine,
} from './quoteLines'

const ddr4: Product = { id: 'ddr4-8gb', name: 'DDR4 8GB', priceCents: 2499 }
const ddr5: Product = { id: 'ddr5-8gb', name: 'DDR5 8GB', priceCents: 3499 }

describe('addLine', () => {
  it('adds a new line with a copy of the product name and price', () => {
    expect(addLine([], ddr4, 5)).toEqual([
      {
        productId: 'ddr4-8gb',
        name: 'DDR4 8GB',
        priceCents: 2499,
        quantity: 5,
      },
    ])
  })

  it('merges the same product into one line', () => {
    let lines = addLine([], ddr4, 60)
    lines = addLine(lines, ddr4, 60)

    expect(lines).toHaveLength(1)
    expect(lines[0].quantity).toBe(120)
  })

  it('gives the discount when merged lines reach 100 units', () => {
    let lines = addLine([], ddr4, 60)
    lines = addLine(lines, ddr4, 60)

    expect(calculateQuote(lines).discountCents).toBeGreaterThan(0)
  })

  it('keeps different products on separate lines', () => {
    let lines = addLine([], ddr4, 1)
    lines = addLine(lines, ddr5, 1)

    expect(lines.map((line) => line.productId)).toEqual([
      'ddr4-8gb',
      'ddr5-8gb',
    ])
  })

  it('does not change the list it was given', () => {
    const lines: QuoteLine[] = []
    addLine(lines, ddr4, 1)

    expect(lines).toEqual([])
  })

  it('rejects an invalid quantity', () => {
    expect(() => addLine([], ddr4, 0)).toThrow(RangeError)
  })
})

describe('updateQuantity', () => {
  it('moves a line across the 100-unit discount boundary', () => {
    let lines = addLine([], ddr4, 99)
    expect(calculateQuote(lines).discountCents).toBe(0)

    lines = updateQuantity(lines, 'ddr4-8gb', 100)
    expect(calculateQuote(lines).discountCents).toBe(24990)
  })

  it('rejects an invalid quantity', () => {
    const lines = addLine([], ddr4, 5)

    expect(() => updateQuantity(lines, 'ddr4-8gb', 2.5)).toThrow(RangeError)
  })
})

describe('removeLine', () => {
  it('removes only the matching product', () => {
    let lines = addLine([], ddr4, 1)
    lines = addLine(lines, ddr5, 1)

    expect(removeLine(lines, 'ddr4-8gb').map((line) => line.productId)).toEqual(
      ['ddr5-8gb'],
    )
  })
})

describe('isValidQuantity', () => {
  it.each([1, 99, 100, MAX_QUANTITY])('accepts %d', (quantity) => {
    expect(isValidQuantity(quantity)).toBe(true)
  })

  it.each([0, -1, 2.5, MAX_QUANTITY + 1, Number.NaN])(
    'rejects %d',
    (quantity) => {
      expect(isValidQuantity(quantity)).toBe(false)
    },
  )
})

describe('parseQuantity', () => {
  it.each([
    ['1', 1],
    ['100', 100],
    [' 42 ', 42],
    ['007', 7],
  ])('reads %j as %d', (text, quantity) => {
    expect(parseQuantity(text)).toBe(quantity)
  })

  it.each(['', '  ', '0', '-1', '2.5', '1e2', 'abc', '100001'])(
    'rejects %j',
    (text) => {
      expect(parseQuantity(text)).toBeNull()
    },
  )
})
