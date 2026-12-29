const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 2,
});

export const formatNaira = (kobo: number) => naira.format(kobo / 100);
export const nairaToKobo = (value: string | number) => Math.round(Number(value) * 100);
export const koboToNaira = (kobo: number) => String(kobo / 100);

export const categoryIdOf = (item: { category: string | { _id: string } }) =>
  typeof item.category === 'string' ? item.category : item.category._id;

const dateTime = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));