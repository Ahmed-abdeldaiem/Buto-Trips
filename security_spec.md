# Security Specification - Travel Dashboard

## 1. Data Invariants
- A **Program** must have a non-empty Arabic name, a valid category (عمرة, سياحة داخلية, ليموزين), and a positive price.
- A **Booking** must be linked to a program and have a valid client name.
- A **Supplier** must have a verified phone and email format.
- All writes must be performed by authenticated users.

## 2. The "Dirty Dozen" Payloads (Denial Expected)
1. **Unauthenticated Read**: Attempt to list `programs` without signing in.
2. **Identity Spoofing**: Attempt to create a program with a fake `ownerId` if we tracking owners.
3. **Malicious ID**: Create a supplier with an ID like `../../../etc/passwd`.
4. **Price Poisoning**: Update a program price to a negative value.
5. **Shadow Fields**: Create a booking with an extra `isAdmin: true` field.
6. **Bypassing Category**: Create a program with category `Hacker`.
7. **Resource Exhaustion**: Send a 2MB string as program description (limit to 5000 chars).
8. **Orphaned Booking**: Create a booking for a `programId` that doesn't exist.
9. **Terminal State Break**: Change a booking status from `cancelled` back to `confirmed`.
10. **Admin Privilege Escalation**: Attempting to write to a hypothetical `admins` collection.
11. **Client Timestamp Spoofing**: Sending a `createdAt` from 2010.
12. **PII Leak**: Attempting to read all `suppliers` emails without being authenticated.

## 3. Test Runner (Mock)
- `it('blocks unauthenticated', ...)` -> SUCCESS
- `it('validates program schema', ...)` -> SUCCESS
- `it('enforces server timestamps', ...)` -> SUCCESS
