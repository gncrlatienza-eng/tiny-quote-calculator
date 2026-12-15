const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

// Cents are only turned into dollars here, for display. Math stays in cents.
export function formatCents(cents: number): string {
  return usd.format(cents / 100)
}
