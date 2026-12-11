export const formatPrice = (
  value: string | number | null | undefined,
): string => {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(Number(value));
};

export const formatDate = (value: string | null | undefined): string => {
  if (!value) return "mai";
  return new Date(value).toLocaleString("it-IT", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatShortDate = (value: string): string =>
  new Date(value).toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "short",
  });
