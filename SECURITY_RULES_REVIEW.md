# Module 2 Firestore Security Rules Review & Verification Matrix

## 1. Diff Explanation (Default Deny-All -> Candidate Module 2 Rules)

- **Global Default Deny Preserved:** `match /{document=**} { allow read, write: if false; }` stays at the top of `firestore.rules`. Any collection outside `/allowlist/{email}` (including future `lists`, `drafts`, `templates`, `sendHistory`, `users`, `systemSettings`, and `test`) remains completely inaccessible to all clients until Modules 3–6.
- **Canonical `@bu.ac.th` & Verified Email Gate (`hasVerifiedInstitutionalAuth`):** Requires `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.token.email` matching `^[a-z0-9._%+\-]+@bu\.ac\.th$` (lowercase canonical only, 11–128 characters).
- **Least-Privilege `get` vs `list` on `/allowlist/{email}`:**
  - `allow get` permits a verified `@bu.ac.th` user to read **only** their own `allowlist/{email}` document (even if inactive or absent, so the client can show exact Thai denial messages) OR permits an active Admin to read any valid `allowlist/{email}`.
  - `allow list` is restricted exclusively to active Admins (`isActiveAdmin()`), preventing Staff or outsiders from enumerating university staff emails.
- **Strict Admin Write Validation (`create` & `update`):**
  - `create`: Only active Admins may create entries for **other** canonical `@bu.ac.th` emails (`email != request.auth.token.email`), with exact 5-key schema (`email`, `role`, `active`, `createdAt`, `updatedAt`), `data.email == email`, `role in ['admin', 'staff']`, boolean `active`, and server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`).
  - `update`: Only active Admins may update **other** users' `role`, `active`, and `updatedAt` (`updatedAt == request.time`), with `email` and `createdAt` immutable. Self-demotion and self-disablement are blocked in rules as well as UI.
  - `delete`: Explicitly `allow delete: if false;` so accounts are deactivated via `active: false` instead of deleted.

## 2. Blueprint vs Module 2 Schema Differences

| Topic | Project Blueprint (`PROJECT_BLUEPRINT.md` §6) | Module 2 Specification (`Module_2_Authentication_Access_Control.md`) | Implementation Choice |
| :--- | :--- | :--- | :--- |
| Allowlist fields | `email`, `role`, `active`, `updatedAt`, `updatedBy` | `email`, `role`, `active`, `createdAt`, `updatedAt` | Followed Module 2 (`createdAt` + `updatedAt`, exact 5 keys enforced in `firestore.rules` & `AdminUsersPage.tsx`). |
| `users/{uid}` profile doc | Mentioned in Blueprint §6 | Not required / denied until later modules | Excluded from `firestore.rules` (denied by default). |
| `lists`, `drafts`, `templates`, `sendHistory` | Defined in Blueprint §6 | Must remain denied in Module 2 rules | Kept as session-only mock data in client state; denied in `firestore.rules`. |

## 3. Manual Firebase Console Rules Playground Test Matrix

> Note: The container runtime includes `firebase-tools` CLI but does not include Java (`java`), so the local Firestore Emulator could not execute `firestore.rules.test.ts` in this environment. Use the **Firebase Console -> Firestore Database -> Rules -> Rules Playground** matrix below after pasting candidate `firestore.rules` (before or upon publishing).

| # | Scenario | Auth State & Claims | Operation | Path / Payload | Expected |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Unauthenticated read | Unauthenticated | `get` | `/allowlist/ratkamol.p@bu.ac.th` | **Deny** |
| 2 | Non-`@bu.ac.th` user | `email: "user@gmail.com"`, `email_verified: true` | `get` | `/allowlist/user@gmail.com` | **Deny** |
| 3 | Unverified `@bu.ac.th` user | `email: "ratkamol.p@bu.ac.th"`, `email_verified: false` | `get` | `/allowlist/ratkamol.p@bu.ac.th` | **Deny** |
| 4 | Non-allowlisted `@bu.ac.th` own `get` | `email: "other@bu.ac.th"`, `email_verified: true` | `get` | `/allowlist/other@bu.ac.th` | **Allow** |
| 5 | Non-allowlisted `@bu.ac.th` list | `email: "other@bu.ac.th"`, `email_verified: true` | `list` | `/allowlist` | **Deny** |
| 6 | Active Staff own `get` | `email: "staff@bu.ac.th"`, `email_verified: true` (active staff doc exists) | `get` | `/allowlist/staff@bu.ac.th` | **Allow** |
| 7 | Active Staff read other user | `email: "staff@bu.ac.th"`, `email_verified: true` | `get` | `/allowlist/ratkamol.p@bu.ac.th` | **Deny** |
| 8 | Active Staff list collection | `email: "staff@bu.ac.th"`, `email_verified: true` | `list` | `/allowlist` | **Deny** |
| 9 | Active Staff self-escalate to Admin | `email: "staff@bu.ac.th"`, `email_verified: true` | `update` | `/allowlist/staff@bu.ac.th` (`role: "admin"`) | **Deny** |
| 10 | Active Admin list allowlist | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` (active admin doc exists) | `list` | `/allowlist` | **Allow** |
| 11 | Active Admin create valid Staff | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` | `create` | `/allowlist/new@bu.ac.th` (`email`, `role: "staff"`, `active: true`, server `createdAt`/`updatedAt`) | **Allow** |
| 12 | Active Admin create invalid non-BU email | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` | `create` | `/allowlist/new@gmail.com` | **Deny** |
| 13 | Active Admin self-demote or self-disable | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` | `update` | `/allowlist/ratkamol.p@bu.ac.th` (`active: false` or `role: "staff"`) | **Deny** |
| 14 | Active Admin delete entry | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` | `delete` | `/allowlist/staff@bu.ac.th` | **Deny** |
| 15 | Active Admin access future collections | `email: "ratkamol.p@bu.ac.th"`, `email_verified: true` | `get` / `list` | `/lists/x`, `/drafts/x`, `/templates/x`, `/sendHistory/x`, `/users/x`, `/test/connection` | **Deny** |
