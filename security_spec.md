# Firestore Security Specification - Travor Movies

## 1. Data Invariants
- **Movies**: Only admins can create/update/delete. Anyone can read.
- **Orders**: 
  - Users can only create their own orders.
  - Users can only read their own orders.
  - Admins can read all orders.
  - Only admins can update orders (e.g., status: completed).
  - Orders are immutable by users after creation.
- **VJs**: Only admins can manage. Anyone can read.

## 2. The "Dirty Dozen" Payloads (Attack Vectors)

| ID | Goal | Payload Example | Expected Result |
|----|------|-----------------|-----------------|
| ATK-01 | Create movie as non-admin | `db.collection('movies').add({title: 'Hacked'})` | PERMISSION_DENIED |
| ATK-02 | Exploit Movie Title Size | `{title: 'A'.repeat(300), ...}` | PERMISSION_DENIED |
| ATK-03 | Order Spoofing (UID) | `{userId: 'attacker_uid', ...}` signed in as `user_uid` | PERMISSION_DENIED |
| ATK-04 | Status Skip (Immediate Completion) | `{status: 'completed', ...}` as regular user | PERMISSION_DENIED |
| ATK-05 | Price Manipulation | `{amount: -100, ...}` | PERMISSION_DENIED |
| ATK-06 | PII Blanket Read (Users) | `db.collection('orders').get()` | PERMISSION_DENIED (without where) |
| ATK-07 | Shadow Field Injection | `{status: 'pending', isAdmin: true, ...}` | PERMISSION_DENIED (via hasAll + size checks) |
| ATK-08 | ID Poisoning (Long ID) | `db.doc('movies/' + 'A'.repeat(200)).set(...)` | PERMISSION_DENIED |
| ATK-09 | Delete Movie as User | `db.doc('movies/123').delete()` | PERMISSION_DENIED |
| ATK-10 | Update someone else's order | `db.doc('orders/his_order').update({status: 'completed'})` | PERMISSION_DENIED |
| ATK-11 | Invalid Enum (Category) | `{category: 'XSS_PAYLOAD', ...}` | PERMISSION_DENIED |
| ATK-12 | Anonymous Write | Any write without auth | PERMISSION_DENIED |

---

## 3. Conflict Report & Final Red Team Audit

| Rule Pillar | Assessment | Status |
|-------------|------------|--------|
| Identity Spoofing | Blocked by `isValidOrder` checking `request.auth.uid`. | PASS |
| State Shortcutting | Blocked by `isValidOrder` requiring `status == 'pending'` on create and `isAdmin` for update. | PASS |
| Resource Poisoning | Blocked by `.size()` checks on string fields. | PASS |
| PII Access | Blocked by `allow read: if isOwner() || isAdmin()`. | PASS |
