export function isPrivilegedRole(role: string) {
  return role === "superadmin" || role === "admin"
}

export function roleLabel(role: string) {
  if (role === "superadmin") return "Superadmin"
  if (role === "admin") return "Admin"
  return "Pengguna"
}
