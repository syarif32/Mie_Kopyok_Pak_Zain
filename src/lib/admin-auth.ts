// Hanya untuk pemakaian di server.
export function isAdminEmail(email: string | null | undefined): boolean {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return false;
  return (process.env.ADMIN_EMAILS || "").split(",")
    .map((value) => value.trim().toLowerCase()).filter(Boolean).includes(normalized);
}
