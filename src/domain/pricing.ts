// Pricing rules. Pure functions with no React, so they are easy to test.
// All money is in whole cents to avoid floating-point errors (0.1 + 0.2).

export const BULK_DISCOUNT_MIN_QUANTITY = 100
export const BULK_DISCOUNT_PERCENT = 10

export type Totals = {
  subtotalCents: number
  discountCents: number
  totalCents: number
}

export type PricedLine = {
  priceCents: number
  quantity: number
}

export function calculateLine(priceCents: number, quantity: number): Totals {
  const subtotalCents = priceCents * quantity
  // 100 units or more gets the discount. Rounded once per line, to the nearest cent.
  const discountCents =
    quantity >= BULK_DISCOUNT_MIN_QUANTITY
      ? Math.round((subtotalCents * BULK_DISCOUNT_PERCENT) / 100)
      : 0

  return {
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  }
}

// The quote total is the sum of the line totals, so it always matches the table.
export function calculateQuote(lines: PricedLine[]): Totals {
  return lines.reduce<Totals>(
    (sum, line) => {
      const lineTotals = calculateLine(line.priceCents, line.quantity)
      return {
        subtotalCents: sum.subtotalCents + lineTotals.subtotalCents,
        discountCents: sum.discountCents + lineTotals.discountCents,
        totalCents: sum.totalCents + lineTotals.totalCents,
      }
    },
    { subtotalCents: 0, discountCents: 0, totalCents: 0 },
  )
}
