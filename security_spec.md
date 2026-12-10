# Security Specification — SUBATOMIC Admin, Support Logs & Quantum Researcher Profiles

## 1. Data Invariants
1. `feedback_reports/{reportId}`:
   - Any public player may submit (`create`) a feedback or bug report, ONLY with `status == 'open'`, `createdAt == request.time`, `updatedAt == request.time`, valid `kind` (`suggestion` | `bug`), bounded `senderName` (1..60 chars), bounded `message` (2..1000 chars), and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.
2. `donations/{donationId}`:
   - Any supporter may submit (`create`) a donation confirmation, ONLY with `status == 'pending'`, `amountThb > 0 && <= 1000000`, `createdAt == request.time`, `updatedAt == request.time`, bounded strings, and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.
3. `users/{userId}`:
   - Strictly private to the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or verified admin (`get`/`delete` only; `list` is strictly denied).
   - No PII fields (`email`, `phone`, `address`) are stored in `/users/{userId}`.
   - Document must strictly pass `isValidUserProfile()` on both `create` and `update`, enforce `uid == userId == request.auth.uid` immutably, `createdAt == request.time` immutably, `updatedAt == request.time`, level bounds `1..333`, allowlisted avatar/frame/title/tier enums, bounded list sizes (`unlockedRanks <= 7`, `seenPromptIds <= 500`, `rarestAnswers <= 60`, `recentRuns <= 12`, `categoryStats <= 20`), and action-scoped `affectedKeys().hasOnly(...)` updates.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/feedback_reports` -> Denied (`!isAdmin()`).
2. Unauthenticated `get` on `/donations/{id}` -> Denied (`!isAdmin()`).
3. Non-admin Gmail login `get`/`list` on `/feedback_reports` or `/donations` -> Denied (`email != 'paekevinlee@gmail.com'`).
4. Admin email spoof with `email_verified == false` -> Denied (`email_verified == true` check fails).
5. Create `feedback_reports` with pre-resolved `status: "resolved"` -> Denied (`incoming().status == 'open'`).
6. Create `donations` with pre-verified `status: "verified"` -> Denied (`incoming().status == 'pending'`).
7. Authenticated Player B attempting `get`/`create`/`update` on `/users/{playerA_uid}` -> Denied (`!isOwner(userId)`).
8. Any non-admin or authenticated user attempting `list` on `/users` -> Denied (`allow list: if false`).
9. Player creating `/users/{uid}` with `level: 999` (above max 333) or `selectedAvatar: "hacked"` -> Denied (`isValidUserProfile` fails).
10. Player updating `/users/{uid}` with a ghost field `isAdmin: true` or `email: "spoof@x.com"` -> Denied (`hasOnly(...)` & `affectedKeys()` fail).
11. Player updating `/users/{uid}` attempting to tamper immutable `uid` or `createdAt` -> Denied (`incoming().uid == existing().uid && incoming().createdAt == existing().createdAt`).
12. Player pushing > 500 items in `seenPromptIds` or invalid document ID `../etc/passwd` -> Denied (`size() <= 500` and `isValidId` fail).
