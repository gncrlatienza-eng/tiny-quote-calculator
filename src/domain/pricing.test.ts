import { describe, expect, it } from 'vitest'
import { calculateLine, calculateQuote } from './pricing'

describe('calculateLine', () => {
  it('gives no discount below 100 units', () => {
    expect(calculateLine(2499, 99)).toEqual({
      subtotalCents: 247401,
      discountCents: 0,
      totalCents: 247401,
    })
  })

  it('gives 10% off at exactly 100 units', () => {
    expect(calculateLine(2499, 100)).toEqual({
      subtotalCents: 249900,
      discountCents: 24990,
      totalCents: 224910,
    })
  })

  it('gives 10% off above 100 units', () => {
    // 10% of 252399 is 25239.9, which rounds to 25240.
    expect(calculateLine(2499, 101)).toEqual({
      subtotalCents: 252399,
      discountCents: 25240,
      totalCents: 227159,
    })
  })

  it('rounds a half cent up', () => {
    // 10% of 1545 is 154.5, which rounds to 155.
    expect(calculateLine(15, 103).discountCents).toBe(155)
  })

  it('rounds below a half cent down', () => {
    // 10% of 1224 is 122.4, which rounds to 122.
    expect(calculateLine(12, 102).discountCents).toBe(122)
  })
})

describe('calculateQuote', () => {
  it('returns zero totals for an empty quote', () => {
    expect(calculateQuote([])).toEqual({
      subtotalCents: 0,
      discountCents: 0,
      totalCents: 0,
    })
  })

  it('applies the discount only to lines that reach 100 units', () => {
    const totals = calculateQuote([
      { priceCents: 2499, quantity: 100 }, // discounted
      { priceCents: 3499, quantity: 2 }, // not discounted
    ])

    expect(totals).toEqual({
      subtotalCents: 256898,
      discountCents: 24990,
      totalCents: 231908,
    })
  })
})
