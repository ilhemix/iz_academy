export type UserRole = "admin" | "instructor" | "student";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const TOKEN_KEY = "authToken";
const USER_KEY = "authUser";

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("userRole", user.role);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("userRole");
}

export function getDashboardPath(role: UserRole) {
  if (role === "admin") return "/admin";
  if (role === "instructor") return "/teacher";
  return "/student";
}

