import { SITE_CONFIG } from '../config/site';

export function isOfficialAdminCandidate(user: {
  email?: string | null;
  emailVerified?: boolean | null;
} | null): boolean {
  if (!user || !user.emailVerified) return false;
  const normalized = (user.email || '').trim().toLowerCase();
  if (!normalized) return false;
  return (SITE_CONFIG.adminEmails as readonly string[]).includes(normalized);
}
