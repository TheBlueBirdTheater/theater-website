/** A ticket price with the fee note, e.g. "$20 adults (plus Ludus service fees)". Free events carry no fees. */
export const formatPrice = (price: string, feeNote: string): string =>
  /^free\b/i.test(price.trim()) ? price : `${price} (${feeNote})`;
