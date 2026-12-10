# Security Specification — SUBATOMIC Admin & Support Logs

## 1. Data Invariants
1. `feedback_reports/{reportId}`:
   - Any public player may submit (`create`) a feedback or bug report, ONLY with `status == 'open'`, `createdAt == request.time`, `updatedAt == request.time`, valid `kind` (`suggestion` | `bug`), bounded `senderName` (1..60 chars), bounded `message` (2..1000 chars), and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.
2. `donations/{donationId}`:
   - Any supporter may submit (`create`) a donation confirmation, ONLY with `status == 'pending'`, `amountThb > 0 && <= 1000000`, `createdAt == request.time`, `updatedAt == request.time`, bounded strings, and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/feedback_reports` -> Denied (`!isAdmin()`).
2. Unauthenticated `get` on `/donations/{id}` -> Denied (`!isAdmin()`).
3. Non-admin Gmail login `get`/`list` on `/feedback_reports` or `/donations` -> Denied (`email != 'paekevinlee@gmail.com'`).
4. Admin email spoof with `email_verified == false` -> Denied (`email_verified == true` check fails).
5. Create `feedback_reports` with pre-resolved `status: "resolved"` -> Denied (`incoming().status == 'open'`).
6. Create `donations` with pre-verified `status: "verified"` -> Denied (`incoming().status == 'pending'`).
7. Create `donations` with negative or zero `amountThb: -500` or `amountThb: 0` -> Denied (`amountThb > 0`).
8. Create `feedback_reports` with forged client `createdAt` timestamp != `request.time` -> Denied.
9. Create `donations` with extra ghost field `isVerified: true` -> Denied (`hasOnly(...)` fails).
10. Create `feedback_reports` with 5KB oversized `message` -> Denied (`message.size() <= 1000`).
11. Invalid/oversized document ID `../etc/passwd` or >128 chars -> Denied (`isValidId` fails).
12. Update `donations` attempting to tamper `amountThb` or `createdAt` -> Denied (`affectedKeys().hasOnly(['status', 'updatedAt'])` and `createdAt == existing().createdAt`).
