export type Role = "ADMIN" | "SYSTEM_STAFF" | "CLINIC_ADMIN" | "CLINIC_STAFF" | "OWNER";

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  clinicId: number | null;
  clinicName: string | null;
}

export interface AuthResponse {
  token: string;
  expiresInMs: number;
  user: User;
}

export interface RegisterOwnerData {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}
