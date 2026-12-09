import { SITE_CONFIG } from '../config/site';

export function isOfficialAdminCandidate(user: {
  email?: string | null;
  emailVerified?: boolean | null;
} | null): boolean {
  if (!user) return false;
  return (
    Boolean(user.emailVerified) &&
    (user.email || '').trim().toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase()
  );
}
