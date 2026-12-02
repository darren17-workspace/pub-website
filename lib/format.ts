export function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price < 0) return "";
  return `R${price.toFixed(2)}`;
}