import type { Totals } from '../domain/pricing'
import { formatCents } from '../utils/money'

type Props = {
  totals: Totals
}

export function QuoteTotals({ totals }: Props) {
  return (
    <dl className="totals" aria-live="polite">
      <div>
        <dt>Subtotal</dt>
        <dd>{formatCents(totals.subtotalCents)}</dd>
      </div>
      <div>
        <dt>Discount</dt>
        <dd>
          {totals.discountCents > 0
            ? `−${formatCents(totals.discountCents)}`
            : formatCents(0)}
        </dd>
      </div>
      <div className="grand-total">
        <dt>Total</dt>
        <dd>{formatCents(totals.totalCents)}</dd>
      </div>
    </dl>
  )
}
