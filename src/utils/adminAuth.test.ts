import assert from 'node:assert/strict';
import test from 'node:test';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { isOfficialAdminEmail, SITE_CONFIG } from '../config/site';
import {
  ADMIN_OFFICIAL_EMAILS,
  isDecodedTokenOfficialAdmin,
  isOfficialAdminEmailAddress,
} from '../server/firebaseAdmin';

function makeToken(overrides: Partial<DecodedIdToken>): DecodedIdToken {
  return {
    aud: 'carikerjaanwebid-e84fc',
    auth_time: 1_700_000_000,
    exp: 1_900_000_000,
    firebase: {
      identities: { email: ['test@example.com'] },
      sign_in_provider: 'google.com',
    },
    iat: 1_700_000_000,
    iss: 'https://securetoken.google.com/carikerjaanwebid-e84fc',
    sub: 'uid-test',
    uid: 'uid-test',
    ...overrides,
  };
}

test('Client and server official admin allowlists contain primary and employee admin emails', () => {
  assert.deepEqual(SITE_CONFIG.adminEmails, [
    'carikerjaan.web.id@gmail.com',
    'muflihalnadhie@gmail.com',
  ]);
  assert.deepEqual(ADMIN_OFFICIAL_EMAILS, [
    'carikerjaan.web.id@gmail.com',
    'muflihalnadhie@gmail.com',
  ]);
});

test('isOfficialAdminEmail and isOfficialAdminEmailAddress validate both official admins case-insensitively', () => {
  assert.equal(isOfficialAdminEmail('carikerjaan.web.id@gmail.com'), true);
  assert.equal(isOfficialAdminEmail('  MuflihAlnadhie@gmail.com '), true);
  assert.equal(isOfficialAdminEmail('other@gmail.com'), false);
  assert.equal(isOfficialAdminEmail(''), false);
  assert.equal(isOfficialAdminEmail(null), false);

  assert.equal(isOfficialAdminEmailAddress('carikerjaan.web.id@gmail.com'), true);
  assert.equal(isOfficialAdminEmailAddress('MUFLIHALNADHIE@GMAIL.COM'), true);
  assert.equal(isOfficialAdminEmailAddress('attacker@gmail.com'), false);
});

test('isDecodedTokenOfficialAdmin requires both email_verified and allowlisted admin email', () => {
  assert.equal(
    isDecodedTokenOfficialAdmin(
      makeToken({ email: 'carikerjaan.web.id@gmail.com', email_verified: true })
    ),
    true
  );
  assert.equal(
    isDecodedTokenOfficialAdmin(
      makeToken({ email: 'muflihalnadhie@gmail.com', email_verified: true })
    ),
    true
  );
  assert.equal(
    isDecodedTokenOfficialAdmin(
      makeToken({ email: 'muflihalnadhie@gmail.com', email_verified: false })
    ),
    false
  );
  assert.equal(
    isDecodedTokenOfficialAdmin(
      makeToken({ email: 'unauthorized@gmail.com', email_verified: true, admin: true })
    ),
    false
  );
});
