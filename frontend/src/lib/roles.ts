import type { Role } from "./types";

export function homeFor(role: Role): string {
  switch (role) {
    case "OWNER":
      return "/questions";
    case "CLINIC_ADMIN":
    case "CLINIC_STAFF":
      return "/clinic";
    case "ADMIN":
    case "SYSTEM_STAFF":
      return "/admin";
  }
}

export const roleLabel: Record<Role, string> = {
  ADMIN: "Admin",
  SYSTEM_STAFF: "System staff",
  CLINIC_ADMIN: "Clinic admin",
  CLINIC_STAFF: "Vet",
  OWNER: "Pet owner",
};
