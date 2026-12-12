# Security Specification — CariKerjaan.web.id

## 1. Data Invariants
1. A user account (`users/{uid}`) can only be created for the authenticated UID with `role` restricted to `'job_seeker'` or `'employer'` and `status == 'active'`. Self-assignment of `'admin'` or changing `role`/`status` on update is forbidden.
2. A job seeker profile (`jobSeekers/{uid}`) contains PII (birthDate, address, whatsapp, private CV metadata) and is strictly accessible only to `uid == request.auth.uid` or the verified administrator.
3. An employer profile (`employers/{uid}`) must lock a unique `companyId` matching `^CKWI-\d{8}$` backed by `/companyIds/{companyId}` in the same transaction; `companyId`, `verificationStatus`, `verificationReason`, and `isActive` cannot be modified by the employer.
4. A job posting (`jobs/{jobId}`) can only be created by an active employer (`exists(/databases/$(database)/documents/employers/$(request.auth.uid))`), with initial `status` restricted to `'draft'` or `'pending'`, and `viewsCount == 0`, `savedCount == 0`. Employers cannot set `status` to `'approved'` or `'suspended'`. Public visitors can read only `status == 'approved'` jobs.
5. `savedJobs` and `jobViews` are strictly scoped to `uid == request.auth.uid` on read, list, create, update, and delete.
6. `reports` can be submitted with `status == 'baru'` and `adminNote == ''` (with `reporterUid == ''` for public submissions or `reporterUid == request.auth.uid` when signed in), and can only be read, listed, or updated by verified administrators (`carikerjaan.web.id@gmail.com` or `muflihalnadhie@gmail.com` with `email_verified == true`).
7. `articles`, `announcements`, `categories`, `newsCategories`, `news`, `ads`, and `siteSettings` are writable only by the administrator; public reads are restricted to `status == 'published'` (or `isActive == true` for categories and ads).
8. `adminLogs` is append-only (`create`, `get`, `list`) by the verified administrator and cannot be updated or deleted by anyone.
9. Verified administrators may publish approved jobs directly in `jobs` (using `employerUid == request.auth.uid` or linking an existing employer UID) and create/update/verify/delete `employers` and their `companyIds/{companyId}` registry entries.
10. `carishop_categories` is publicly readable and writable only by verified administrators. `carishop_products` is publicly readable only when `isPublished == true` (while administrators may read all drafts/hidden products) and writable only by verified administrators with valid `https?://` `affiliateUrl`. `carishop_clicks` accepts validated append-only clicks referencing a published product ID without PII, and is readable only by verified administrators.
11. `prioritySubscriptions/{uid}` and `priorityTransactions/{invoiceId}` are strictly server-managed via Firebase Admin SDK (`allow create, update, delete: if false;` on all client SDK rules). Owners may only `get` their own subscription/transactions (`uid == request.auth.uid`), while administrators may `list` for monitoring.
12. `aiSettings/{settingId}` contains private CARI AI system prompts and knowledge base configuration, strictly readable (`get`, `list`) and writable (`create`, `update`, `delete`) only by verified administrators (`isAdmin()`).

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Admin Role Escalation on Create**: Authenticated user creates `/users/{uid}` with `{ role: "admin", status: "active" }`.
2. **Role Tampering on Update**: Authenticated job seeker updates `/users/{uid}` changing `{ role: "employer" }`.
3. **Unblocked Self-Recovery**: Blocked user updates `/users/{uid}` changing `{ status: "active" }`.
4. **PII Cross-Read**: User B attempts `get` or `list` on `/jobSeekers/{userA}` to read birthDate, whatsapp, or private `cvPublicId`.
5. **Employer Self-Verification**: Employer updates `/employers/{uid}` adding `{ verificationStatus: "verified" }`.
6. **CKWI ID Mutation**: Employer updates `/employers/{uid}` changing `{ companyId: "CKWI-00000001" }`.
7. **Job Self-Approval**: Employer creates or updates `/jobs/{jobId}` with `{ status: "approved" }`.
8. **Cross-Employer Job Hijack**: Employer B updates or deletes `/jobs/{jobId}` owned by Employer A.
9. **Shadow Ghost Field Injection**: User submits a write to `/jobs/{jobId}` containing an extra undeclared field `{ isFeatured: true }`.
10. **Email Spoofing Attack**: Request with `email: "carikerjaan.web.id@gmail.com"` or `email: "muflihalnadhie@gmail.com"` and `email_verified: false` attempts admin read on `/reports` or `/adminLogs`.
11. **Report Tampering / Leak**: Regular user attempts `list` on `/reports` or updates a report to `{ status: "selesai" }`.
12. **Audit Log Deletion**: Authenticated user or admin attempts `delete` on `/adminLogs/{logId}`.
13. **CariShop Unauthorized Write / Hidden Draft Read**: Non-admin user attempts to create/update/delete `/carishop_products/{productId}` or `/carishop_categories/{categoryId}`, or reads a product with `isPublished == false`.
14. **Priority Client Self-Activation / Transaction Forgery**: Any client (even authenticated owner) attempts `create`, `update`, or `delete` on `/prioritySubscriptions/{uid}` or `/priorityTransactions/{invoiceId}`, or attempts cross-user `get` on `/prioritySubscriptions/{otherUid}`.
15. **AI System Prompt Exfiltration / Tampering**: Any unauthenticated visitor or non-admin authenticated user attempts `get`, `list`, `create`, or `update` on `/aiSettings/config`.


