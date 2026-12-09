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

export type QuestionCategory = "VACCINE" | "DISEASE" | "FOOD" | "BEHAVIOUR" | "GROOMING" | "OTHER";
export type QuestionStatus = "OPEN" | "ANSWERED" | "RESOLVED" | "HIDDEN";

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Pet {
  id: number;
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
  age: string | null;
  weightKg: number | null;
  gender: string | null;
  vaccinated: boolean;
}

export interface QuestionSummary {
  id: number;
  title: string;
  excerpt: string;
  category: QuestionCategory;
  status: QuestionStatus;
  authorName: string;
  petName: string | null;
  petBreed: string | null;
  targetClinicId: number | null;
  targetClinicName: string | null;
  answerCount: number;
  createdAt: string;
}

export interface ReplyResponse {
  id: number;
  content: string;
  authorId: number;
  authorName: string;
  authorRole: Role;
  createdAt: string;
}

export interface AnswerResponse {
  id: number;
  content: string;
  authorId: number;
  authorName: string;
  clinicId: number;
  clinicName: string;
  helpfulCount: number;
  createdAt: string;
  replies: ReplyResponse[];
}

export interface QuestionDetail {
  id: number;
  title: string;
  description: string;
  category: QuestionCategory;
  status: QuestionStatus;
  authorId: number;
  authorName: string;
  pet: Pet | null;
  targetClinicId: number | null;
  targetClinicName: string | null;
  createdAt: string;
  answers: AnswerResponse[];
}

export interface PublicClinic {
  id: number;
  name: string;
  address: string;
  district: string;
  phone: string;
  servicesOffered: string | null;
}
