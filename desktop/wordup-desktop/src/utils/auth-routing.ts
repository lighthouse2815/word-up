import type { UserRole } from '../types/responses';

export function getDefaultRouteByRole(role?: UserRole | null): string {
  return role ? '/student/dashboard' : '/login';
}
