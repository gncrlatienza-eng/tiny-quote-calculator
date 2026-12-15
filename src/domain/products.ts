export type Product = {
  id: string
  name: string
  priceCents: number
}

// Sample catalog. Prices are made up for the demo and stored in whole cents.
export const PRODUCTS: Product[] = [
  { id: 'ddr4-8gb', name: 'DDR4 8GB 3200MHz', priceCents: 2499 },
  { id: 'ddr4-16gb', name: 'DDR4 16GB 3200MHz', priceCents: 4250 },
  { id: 'ddr4-32gb', name: 'DDR4 32GB 3200MHz', priceCents: 7900 },
  { id: 'ddr5-8gb', name: 'DDR5 8GB 5600MHz', priceCents: 3499 },
  { id: 'ddr5-16gb', name: 'DDR5 16GB 5600MHz', priceCents: 5995 },
  { id: 'ddr5-32gb', name: 'DDR5 32GB 6000MHz', priceCents: 10900 },
]

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id)
}
