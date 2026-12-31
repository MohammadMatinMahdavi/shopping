/** Stable identity of a cart line: a product plus its chosen flavor (if any). */
export function cartLineKey(productId: number, flavor?: string | null): string {
  return `${productId}::${flavor ?? ''}`;
}
