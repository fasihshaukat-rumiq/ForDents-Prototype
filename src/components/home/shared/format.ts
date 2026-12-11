export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const k = (n: number) => `$${Math.round(n / 1000)}k`;
