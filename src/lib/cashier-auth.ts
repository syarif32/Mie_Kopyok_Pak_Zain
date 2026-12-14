// Hanya di server: jangan impor dari Client Component.
export function isCashierEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return false;
  return (process.env.CASHIER_EMAILS || "").split(",")
    .map(value => value.trim().toLowerCase())
    .filter(Boolean)
    .includes(normalized);
}
