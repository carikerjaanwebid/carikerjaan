import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesContent = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');

test('firestore.rules enforces default deny catch-all at root', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules enforces verified email and official admin identities', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(
    rulesContent,
    /function isAdmin\(\)[\s\S]*carikerjaan\.web\.id@gmail\.com[\s\S]*muflihalnadhie@gmail\.com/
  );
});

test('firestore.rules prevents self-assigned admin role and role mutation on users', () => {
  assert.match(rulesContent, /incoming\(\)\.role in \['job_seeker', 'employer'\]/);
  assert.match(rulesContent, /incoming\(\)\.role == existing\(\)\.role && incoming\(\)\.status == existing\(\)\.status/);
});

test('firestore.rules isolates jobSeekers PII to owner or admin and allows cvUrl', () => {
  assert.match(rulesContent, /match \/jobSeekers\/\{userId\}[\s\S]*allow get: if isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);[\s\S]*allow list: if isAdmin\(\);/);
  assert.match(rulesContent, /'cvUrl'/);
});

test('firestore.rules protects employer CKWI ID and verificationStatus immutability', () => {
  assert.match(rulesContent, /incoming\(\)\.companyId == existing\(\)\.companyId/);
  assert.match(rulesContent, /incoming\(\)\.verificationStatus == existing\(\)\.verificationStatus/);
  assert.match(rulesContent, /existsAfter\(\/databases\/\$\(database\)\/documents\/companyIds\/\$\(incoming\(\)\.companyId\)\)/);
});

test('firestore.rules prevents employer self-approval or unsuspend on jobs', () => {
  assert.match(rulesContent, /incoming\(\)\.status in \['draft', 'pending'\]/);
  assert.match(rulesContent, /existing\(\)\.status != 'suspended' && incoming\(\)\.status in \['draft', 'pending', 'closed', 'expired'\]/);
});

test('firestore.rules validates whatsapp, email, and link application methods on jobs', () => {
  assert.match(rulesContent, /data\.applyMethod in \['whatsapp', 'email', 'link'\]/);
  assert.match(rulesContent, /data\.applyEmail is string/);
  assert.match(rulesContent, /data\.applyUrl\.matches\('\^https\?:\/\/\.\*'\)/);
});

test('firestore.rules blocks adminLogs updates and deletes', () => {
  assert.match(rulesContent, /match \/adminLogs\/\{logId\}[\s\S]*allow update, delete: if false;/);
});

test('firestore.rules checks all required collections from blueprint', () => {
  const collections = [
    'users',
    'jobSeekers',
    'companyIds',
    'employers',
    'jobs',
    'savedJobs',
    'jobViews',
    'reports',
    'notifications',
    'articles',
    'announcements',
    'categories',
    'newsCategories',
    'news',
    'ads',
    'adminLogs',
    'siteSettings',
    'carishop_categories',
    'carishop_products',
    'carishop_clicks',
    'prioritySubscriptions',
    'priorityTransactions',
    'aiSettings'
  ];
  for (const col of collections) {
    assert.ok(rulesContent.includes(`match /${col}/`), `Missing collection rule for ${col}`);
  }
});

test('firestore.rules secures carishop_products and carishop_clicks properly', () => {
  assert.match(rulesContent, /match \/carishop_products\/\{productId\}[\s\S]*resource\.data\.isPublished == true \|\| isAdmin\(\)/);
  assert.match(rulesContent, /match \/carishop_clicks\/\{clickId\}[\s\S]*allow get, list: if isAdmin\(\);[\s\S]*allow update, delete: if false;/);
});

test('firestore.rules blocks all client writes to prioritySubscriptions and priorityTransactions', () => {
  assert.match(rulesContent, /match \/prioritySubscriptions\/\{userId\}[\s\S]*allow get: if isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);[\s\S]*allow list: if isAdmin\(\);[\s\S]*allow create, update, delete: if false;/);
  assert.match(rulesContent, /match \/priorityTransactions\/\{invoiceId\}[\s\S]*allow create, update, delete: if false;/);
});

test('firestore.rules supports scroll_display ad deliveryMode, backgroundColor, and schedule fields', () => {
  assert.match(rulesContent, /function isValidAd\(data\)[\s\S]*'scroll_display'/);
  assert.match(rulesContent, /function isValidAd\(data\)[\s\S]*'backgroundColor'/);
  assert.match(rulesContent, /function isValidAd\(data\)[\s\S]*'startAt'[\s\S]*'endAt'/);
});

test('firestore.rules restricts aiSettings exclusively to verified admins', () => {
  assert.match(
    rulesContent,
    /match \/aiSettings\/\{settingId\}[\s\S]*allow get: if isValidId\(settingId\) && isAdmin\(\);[\s\S]*allow list: if isAdmin\(\);[\s\S]*allow create: if isAdmin\(\)/
  );
  assert.match(rulesContent, /function isValidAiSetting\(data\)/);
});


