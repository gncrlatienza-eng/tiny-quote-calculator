import type { Product } from './products'

// Each line keeps a copy of the product's name and price, so a saved quote
// keeps the prices it had when it was made.
export type QuoteLine = {
  productId: string
  name: string
  priceCents: number
  quantity: number
}

export const MAX_QUANTITY = 100_000

export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY
}

// Turns what the user typed into a quantity, or null if it is not valid.
// Only plain digits are accepted, so "2.5", "-1", "1e2" and "" are rejected.
export function parseQuantity(text: string): number | null {
  const trimmed = text.trim()
  if (!/^\d+$/.test(trimmed)) {
    return null
  }
  const quantity = Number(trimmed)
  return isValidQuantity(quantity) ? quantity : null
}

function assertValidQuantity(quantity: number): void {
  if (!isValidQuantity(quantity)) {
    throw new RangeError(
      `Quantity must be a whole number from 1 to ${MAX_QUANTITY}, got ${quantity}`,
    )
  }
}

// Adding a product that is already in the quote merges it into that line,
// because the discount rule counts units "of one product".
export function addLine(
  lines: QuoteLine[],
  product: Product,
  quantity: number,
): QuoteLine[] {
  const existing = lines.find((line) => line.productId === product.id)
  if (existing) {
    return updateQuantity(lines, product.id, existing.quantity + quantity)
  }

  assertValidQuantity(quantity)
  return [
    ...lines,
    {
      productId: product.id,
      name: product.name,
      priceCents: product.priceCents,
      quantity,
    },
  ]
}

export function updateQuantity(
  lines: QuoteLine[],
  productId: string,
  quantity: number,
): QuoteLine[] {
  assertValidQuantity(quantity)
  return lines.map((line) =>
    line.productId === productId ? { ...line, quantity } : line,
  )
}

export function removeLine(lines: QuoteLine[], productId: string): QuoteLine[] {
  return lines.filter((line) => line.productId !== productId)
}
