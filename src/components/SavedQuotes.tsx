import type { SavedQuote } from '../storage/quoteStorage'
import { formatDateTime } from '../utils/dates'
import { formatCents } from '../utils/money'

type Props = {
  quotes: SavedQuote[]
  onDelete: (quote: SavedQuote) => void
}

export function SavedQuotes({ quotes, onDelete }: Props) {
  if (quotes.length === 0) {
    return <p className="empty">No saved quotes yet.</p>
  }

  return (
    <ul className="saved-quotes">
      {quotes.map((quote) => {
        const units = quote.lines.reduce((sum, line) => sum + line.quantity, 0)
        const productCount = quote.lines.length
        return (
          <li key={quote.id}>
            {/* Native <details> gives click-to-expand with keyboard support built in. */}
            <details>
              <summary>
                <span>{formatDateTime(quote.createdAt)}</span>
                <span className="muted">
                  {productCount} {productCount === 1 ? 'product' : 'products'} ·{' '}
                  {units.toLocaleString('en-US')}{' '}
                  {units === 1 ? 'unit' : 'units'}
                </span>
                <strong className="num">
                  {formatCents(quote.totals.totalCents)}
                </strong>
              </summary>

              {/* React escapes text, so notes are shown as plain text, never as HTML. */}
              {quote.notes && <p className="notes">{quote.notes}</p>}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className="num">Unit price</th>
                      <th className="num">Quantity</th>
                      <th className="num">Discount</th>
                      <th className="num">Line total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quote.lines.map((line) => (
                      <tr key={line.productId}>
                        <td>{line.name}</td>
                        <td className="num">{formatCents(line.priceCents)}</td>
                        <td className="num">
                          {line.quantity.toLocaleString('en-US')}
                        </td>
                        <td className="num">
                          {line.discountCents > 0
                            ? `−${formatCents(line.discountCents)}`
                            : '—'}
                        </td>
                        <td className="num">{formatCents(line.totalCents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Only reachable after expanding, so it's hard to hit by accident. */}
              <div className="actions">
                <button
                  type="button"
                  className="link"
                  onClick={() => onDelete(quote)}
                >
                  Delete quote
                </button>
              </div>
            </details>
          </li>
        )
      })}
    </ul>
  )
}
