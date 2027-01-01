const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrExact = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** ₹499 — whole rupees, Indian digit grouping. */
export function formatInr(inr: number): string {
  return inrWhole.format(inr);
}

/** ₹499.00 — from paise, for the checkout and success recap. */
export function formatPaise(paise: number): string {
  return inrExact.format(paise / 100);
}

/** Plain decimal price, no symbol. Used in structured data. */
export function priceAmount(inr: number): string {
  return inr.toFixed(2);
}

/** 49900 paise → "₹499". */
export function formatPaiseShort(paise: number): string {
  return formatInr(Math.round(paise / 100));
}
