# Security Specification — Portfolio Owner-Only Admin

## 1. Data Invariants
- Only the verified owner account (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'msaifurent@gmail.com'`) may create, update, or delete any document in `siteContent`, `projects`, or `videos`.
- Public visitors and clients may ONLY perform read operations (`get` / `list`) on the public portfolio documents (`siteContent/biodata`, `siteContent/settings`, `projects`, `videos`).
- No document may contain arbitrary undeclared shadow fields (`hasOnly` enforced on both `create` and `update`).
- All document IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
- All strings and arrays have explicit upper bounds to prevent storage abuse / Denial-of-Wallet attacks.
- Timestamps (`updatedAt`) are verified against `request.time`.
- All other Firestore paths fall through to the global default-deny rule (`allow read, write: if false;`).

## 2. The "Dirty Dozen" Attack Payloads (Must Return `PERMISSION_DENIED`)
1. Unauthenticated write to `siteContent/biodata` (defacement attack).
2. Signed-in non-owner Google user (`client@example.com`) write to `siteContent/biodata`.
3. Signed-in user spoofing owner email with `email_verified: false` write to `siteContent/settings`.
4. Non-owner `create` on `projects/fake-1` attempting to inject spam work.
5. Non-owner `update` on `projects/arc-studio-identity` attempting to change `subCategory`.
6. Non-owner `delete` on `videos/kopi-senja-film`.
7. Owner `create` on `projects/bad$id!` with invalid document ID characters.
8. Owner `create` on `projects/shadow-1` with undeclared ghost field `isAdmin: true`.
9. Owner `update` on `siteContent/settings` with invalid `accentTheme: "neon-purple"`.
10. Owner `create` on `projects/huge-1` with `title` exceeding 160 characters or `summary` exceeding 800 characters.
11. Owner `create` on `siteContent/settings` with `graphicSubCategories` array exceeding 20 elements.
12. Any read or write attempt to an undeclared collection such as `admins/abc` or `private/secret`.
