import { useState, type FormEvent } from 'react'
import { findProduct, PRODUCTS, type Product } from '../domain/products'
import {
  isValidQuantity,
  MAX_QUANTITY,
  parseQuantity,
  type QuoteLine,
} from '../domain/quoteLines'
import { formatCents } from '../utils/money'

const maxQuantityText = MAX_QUANTITY.toLocaleString('en-US')

type Props = {
  lines: QuoteLine[]
  onAdd: (product: Product, quantity: number) => void
}

export function AddLineForm({ lines, onAdd }: Props) {
  const [productId, setProductId] = useState(PRODUCTS[0].id)
  const [quantityText, setQuantityText] = useState('1')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const product = findProduct(productId)
    const quantity = parseQuantity(quantityText)
    if (!product) {
      return
    }
    if (quantity === null) {
      setError(`Enter a whole number from 1 to ${maxQuantityText}.`)
      return
    }

    // Adding a product already in the quote merges into its line,
    // so check the merged quantity too.
    const existing = lines.find((line) => line.productId === product.id)
    const mergedQuantity = (existing?.quantity ?? 0) + quantity
    if (!isValidQuantity(mergedQuantity)) {
      setError(
        `That would make ${mergedQuantity.toLocaleString('en-US')} units of ${product.name}. The limit per line is ${maxQuantityText}.`,
      )
      return
    }

    onAdd(product, quantity)
    setQuantityText('1')
    setError(null)
  }

  return (
    <form className="add-line" onSubmit={handleSubmit} noValidate>
      <label>
        Product
        <select
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
        >
          {PRODUCTS.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({formatCents(product.priceCents)})
            </option>
          ))}
        </select>
      </label>

      <label>
        Quantity
        <input
          type="text"
          inputMode="numeric"
          value={quantityText}
          onChange={(event) => setQuantityText(event.target.value)}
          aria-invalid={error !== null}
          aria-describedby={error ? 'add-line-error' : undefined}
        />
      </label>

      <button type="submit">Add</button>

      {error && (
        <p id="add-line-error" className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
