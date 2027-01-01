export const SUPERADMIN_EMAIL = (
  process.env.SUPERADMIN_EMAIL ?? "robyfull.dev@gmail.com"
).trim().toLowerCase()

export const MEMBER_EMAIL = (
  process.env.MEMBER_EMAIL ?? "pasak.dev@gmail.com"
).trim().toLowerCase()

export function roleNameForEmail(email: string) {
  const normalized = email.trim().toLowerCase()
  if (normalized === SUPERADMIN_EMAIL) {
    return "superadmin"
  }
  return "user"
}
