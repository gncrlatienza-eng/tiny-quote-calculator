import { describe, expect, it } from 'vitest'
import { formatCents } from './money'

describe('formatCents', () => {
  it('formats cents as US dollars', () => {
    expect(formatCents(2499)).toBe('$24.99')
  })

  it('formats zero', () => {
    expect(formatCents(0)).toBe('$0.00')
  })

  it('adds thousands separators', () => {
    expect(formatCents(123456789)).toBe('$1,234,567.89')
  })
})
