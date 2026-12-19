# Security Specification — SUBATOMIC Admin, Support Logs & Quantum Researcher Profiles

## 1. Data Invariants
1. `feedback_reports/{reportId}`:
   - Any public player may submit (`create`) a feedback or bug report, ONLY with `status == 'open'`, `createdAt == request.time`, `updatedAt == request.time`, valid `kind` (`suggestion` | `bug`), bounded `senderName` (1..60 chars), bounded `message` (2..1000 chars), and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.
2. `donations/{donationId}`:
   - Any supporter may submit (`create`) a donation confirmation, ONLY with `status == 'pending'`, `amountThb > 0 && <= 1000000`, `createdAt == request.time`, `updatedAt == request.time`, bounded strings, and no shadow keys.
   - Only verified admin (`paekevinlee@gmail.com` with `email_verified == true`) may `get`, `list`, `update` (`status`, `updatedAt`), or `delete`.
3. `users/{userId}`:
   - Single-document `get` is allowed for valid `userId` (`isValidId(userId)`) to power public Researcher Profile inspection from the Leaderboard, while `list` remains strictly admin-only (`isAdmin()`) and all writes (`create`/`update`/`delete`) remain strictly restricted to the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or verified admin.
   - No PII fields (`email`, `phone`, `address`) are stored in `/users/{userId}`.
   - Document must strictly pass `isValidUserProfile()` on both `create` and `update`, enforce `uid == userId == request.auth.uid` immutably, `createdAt == request.time` immutably, `updatedAt == request.time`, level bounds `1..333`, allowlisted avatar/frame/title/tier enums (19 avatars, 17 frames, 8 titles), bounded list sizes (`unlockedRanks <= 14`, `unlockedAchievements <= 20`, `seenPromptIds <= 500`, `rarestAnswers <= 150`, `recentRuns <= 12`, `categoryStats <= 20`, `ownedShopItems <= 10` without fixed `[0..2]` index checks), optional validated `progressionStats` map, optional Event Horizon ranked bounds (`ehRankStep <= 10000`, `ehRp <= 1000000`, `ehLastPlayedAtMs <= 9999999999999`, `ehRuns <= 1000000`), `quantaCoins == 0` / `quantaWelcomeClaimed == false` / `lastDailyCoinClaimAt == null` / `mysteryRewardClaimed == false` / empty `ownedShopItems` on create, ownership enforcement before equipping shop items or `gratitude_gold`, and action-scoped `affectedKeys().hasOnly(...)` updates (Action 1–6 profile/progression/showcase/cooldown, Action 7 one-time `+50` welcome claim, Action 8 atomic shop purchase `30`/`20`/`33`, Action 9 `themeSkin`, Action 10 daily `+5` coin claim with 24h `request.time` cooldown, and Action 11 one-time `mysteryRewardClaimed` unlock).
4. `leaderboards/{entryId}`:
   - Publicly readable (`get` with valid ID, `list` bounded by `request.query.limit <= 50` and constrained to valid `mode` (`classic`, `foam`, `event_horizon`) or owner `uid`) with ZERO PII (only game display name, pixel avatar/frame ID, level, title ID, mode, category, bestScore, bestScaleLabel, optional `ehRankStep`/`ehRp`/`ehRuns`, updatedAt).
   - Strictly writable (`create` / `update`) ONLY by verified authenticated non-admin players (`isVerifiedUser() && !isAdmin()`), never by admin (`paekevinlee@gmail.com`) and never by unauthenticated guests.
   - Document ID MUST equal `${request.auth.uid}_${mode}_${category}` and pass `isValidId(entryId)`.
   - Must pass `isValidLeaderboardEntry(incoming())` on both `create` and `update`, enforce `updatedAt == request.time`, immutable `uid`/`mode`/`category`, and split updates into Action 1 (Classic/Foam new personal best where `incoming().bestScore > existing().bestScore`), Action 2 (profile metadata sync where `bestScore` and `bestScaleLabel` remain unchanged), and Action 3 (Event Horizon Ranked live rank promotion/demotion update).
5. `answer_cache/{cacheId}`:
   - Single-document `get` allowed for valid `cacheId` (`isValidId(cacheId)`) with ZERO PII; `list`, `update`, and `delete` remain strictly admin-only (`isAdmin()`) to prevent scraping or tampering with cached verdicts.
   - Immutable `create`-only writes strictly enforce `isValidId(cacheId)`, `isValidAnswerCache(incoming())` (`hasAll` + `hasOnly`, bounded strings, valid `tier`/`scaleUnit`/`noteLang` enums, bounded `sharePct` 1..85 and `scaleValue` 0..1000), `incoming().isCorrect == true`, and `incoming().createdAt == request.time`.
6. `live_presence/{sessionId}`:
   - Strictly admin-only `read` (`get`, `list`) and `delete` (`isAdmin()`); non-admin players and guests can NEVER read or scrape live player sessions.
   - Event-driven `create` and `update` allowed per session with `isValidId(sessionId)`, `isValidLivePresence(incoming())` (`hasAll` + `hasOnly`, zero PII, `sessionId` matches path & immutable on update, `uid` null or equal to `request.auth.uid`, bounded `playerName` 1..40, valid `status`/`mode`/`category` enums, bounded `scaleLabel` 1..40, bounded `scaleExponent` 0..1000, `updatedAt == request.time`).
   - On `update`, existing authenticated sessions (`existing().uid != null`) can only be modified by the matching `request.auth.uid`, and updates are split into Action 1 (active gameplay/lobby state sync) and Action 2 (offline exit sync with `affectedKeys().hasOnly(['status', 'updatedAt'])`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/feedback_reports` -> Denied (`!isAdmin()`).
2. Unauthenticated `get` on `/donations/{id}` -> Denied (`!isAdmin()`).
3. Non-admin Gmail login `get`/`list` on `/feedback_reports` or `/donations` -> Denied (`email != 'paekevinlee@gmail.com'`).
4. Admin email spoof with `email_verified == false` -> Denied (`email_verified == true` check fails).
5. Create `feedback_reports` with pre-resolved `status: "resolved"` -> Denied (`incoming().status == 'open'`).
6. Create `donations` with pre-verified `status: "verified"` -> Denied (`incoming().status == 'pending'`).
7. Authenticated Player B attempting `create`/`update`/`delete` on `/users/{playerA_uid}` -> Denied (`!isOwner(userId)`).
8. Any non-admin or authenticated user attempting `list` on `/users`, `/answer_cache`, or `/live_presence` -> Denied (`allow list` is admin-only).
9. Player creating `/users/{uid}` with `level: 999` (above max 333) or `selectedAvatar: "hacked"` -> Denied (`isValidUserProfile` fails).
10. Player updating `/users/{uid}` with a ghost field `isAdmin: true` or `email: "spoof@x.com"` -> Denied (`hasOnly(...)` & `affectedKeys()` fail).
11. Admin account attempting to `create` or `update` `/leaderboards/{adminUid}_classic_all` -> Denied (`!isAdmin()` gate blocks admin from taking player rankings).
12. Non-admin attempting to `get`/`list`/`delete` `/live_presence/{sessionId}`, spoof another player's `uid`, inject ghost fields (e.g., `email`), use forged `updatedAt`, or mutate an authenticated player's `live_presence` doc -> Denied (`allow read`/`delete` admin-only; `isValidLivePresence`, `uid` match, and `request.time` reject invalid writes).
