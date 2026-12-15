import { BULK_DISCOUNT_PERCENT, calculateLine } from '../domain/pricing'
import type { QuoteLine } from '../domain/quoteLines'
import { formatCents } from '../utils/money'
import { QuantityInput } from './QuantityInput'

type Props = {
  lines: QuoteLine[]
  onQuantityChange: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

export function LinesTable({ lines, onQuantityChange, onRemove }: Props) {
  if (lines.length === 0) {
    return <p className="empty">No products yet. Add one above.</p>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th className="num">Unit price</th>
            <th className="num">Quantity</th>
            <th className="num">Subtotal</th>
            <th className="num">Discount</th>
            <th className="num">Line total</th>
            <th>
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const totals = calculateLine(line.priceCents, line.quantity)
            return (
              <tr key={line.productId}>
                <td>{line.name}</td>
                <td className="num">{formatCents(line.priceCents)}</td>
                <td className="num">
                  <QuantityInput
                    value={line.quantity}
                    label={`Quantity of ${line.name}`}
                    onChange={(quantity) =>
                      onQuantityChange(line.productId, quantity)
                    }
                  />
                </td>
                <td className="num">{formatCents(totals.subtotalCents)}</td>
                <td className="num">
                  {totals.discountCents > 0 ? (
                    <>
                      −{formatCents(totals.discountCents)}
                      <span className="badge">
                        {BULK_DISCOUNT_PERCENT}% off
                      </span>
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="num">{formatCents(totals.totalCents)}</td>
                <td>
                  <button
                    type="button"
                    className="link"
                    onClick={() => onRemove(line.productId)}
                    aria-label={`Remove ${line.name}`}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
