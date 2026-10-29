# Super Admin User Soft Delete, Permanent Delete & Bulk Audit Reversion — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Enable Super Admins in `UserManagement.tsx` to soft-delete any user (suppressing their donor and donation records across the system while showing them greyed out with a Restore option), or permanently delete them with high-friction confirmation (Emil Kowalski 2.0s hold-to-delete), generating exactly one bulk audit log entry that can atomically revert all cascaded records.

**Architecture:**
- Model tier: Add `isDeleted`, `deletedAt`, `deletedBy`, and `userSoftDeleted` flags to `User`, `Donor`, `Donation`, and `Support` schemas.
- Route tier: Add `DELETE /api/admin/users/:id/soft`, `PUT /api/admin/users/:id/restore`, and `DELETE /api/admin/users/:id/permanent` in `routes/admin.js`; extend `POST /api/admin/audit-log/:id/revert` with bulk restoration logic; add `{ isDeleted: { $ne: true } }` filter across public and admin entity queries.
- UI tier: Add `DELETED` filter tab in `UserManagement.tsx`, muted `opacity-60` styling with `Deleted` badge, inline Restore / Delete buttons, and an Emil Kowalski `HoldToDeleteModal` component with 2.0s linear progress fill and haptics.

**Tech Stack:**
- Backend: Node.js, Express, Mongoose, `node:test` (built-in testing runner)
- Frontend: React 18, TypeScript, Tailwind CSS, Lucide icons, Vitest, `@testing-library/react`

---

### Task 1: Model Schemas & Indexing

**Files:**
- Modify: `amana__Backend/models/User.js`
- Modify: `amana__Backend/models/Donors.js`
- Modify: `amana__Backend/models/Donations.js`
- Modify: `amana__Backend/models/Support.js`
- Test: `amana__Backend/tests/userSoftPermanentDelete.test.js`

**Step 1: Write the failing schema tests**

Create `amana__Backend/tests/userSoftPermanentDelete.test.js`:
```javascript
const { describe, it } = require('node:test');
const assert = require('node:assert');

const User = require('../models/User');
const Donor = require('../models/Donors');
const Donation = require('../models/Donations');
const Support = require('../models/Support');

describe('Task 1: Soft Delete Schema Definitions', () => {
  it('User schema includes isDeleted, deletedAt, and deletedBy fields', () => {
    const paths = User.schema.paths;
    assert.ok(paths.isDeleted, 'User must have isDeleted');
    assert.strictEqual(paths.isDeleted.instance, 'Boolean');
    assert.ok(paths.deletedAt, 'User must have deletedAt');
    assert.ok(paths.deletedBy, 'User must have deletedBy');
  });

  it('Donor schema includes isDeleted, deletedAt, and userSoftDeleted fields', () => {
    const paths = Donor.schema.paths;
    assert.ok(paths.isDeleted, 'Donor must have isDeleted');
    assert.ok(paths.userSoftDeleted, 'Donor must have userSoftDeleted');
  });

  it('Donation schema includes isDeleted, deletedAt, and userSoftDeleted fields', () => {
    const paths = Donation.schema.paths;
    assert.ok(paths.isDeleted, 'Donation must have isDeleted');
    assert.ok(paths.userSoftDeleted, 'Donation must have userSoftDeleted');
  });

  it('Support schema includes isDeleted, deletedAt, and userSoftDeleted fields', () => {
    const paths = Support.schema.paths;
    assert.ok(paths.isDeleted, 'Support must have isDeleted');
    assert.ok(paths.userSoftDeleted, 'Support must have userSoftDeleted');
  });
});
```

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: FAIL with `AssertionError: User must have isDeleted`

**Step 3: Add schema fields**

In `amana__Backend/models/User.js`:
```javascript
  isDeleted: {
    type: Boolean,
    default: false,
    index: true,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
```

In `amana__Backend/models/Donors.js`:
```javascript
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    userSoftDeleted: {
      type: Boolean,
      default: false,
    },
```

In `amana__Backend/models/Donations.js`:
```javascript
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    userSoftDeleted: {
      type: Boolean,
      default: false,
    },
```

In `amana__Backend/models/Support.js`:
```javascript
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    userSoftDeleted: {
      type: Boolean,
      default: false,
    },
```

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: PASS (4 tests passing)

**Step 5: Commit**

```bash
cd amana_frontend-main
git add ../amana__Backend/models/User.js ../amana__Backend/models/Donors.js ../amana__Backend/models/Donations.js ../amana__Backend/models/Support.js ../amana__Backend/tests/userSoftPermanentDelete.test.js
git commit -m "feat(backend): add soft delete schema fields and indexes"
```

---

### Task 2: Backend Soft Delete & Restoration Endpoints with Query Suppression

**Files:**
- Modify: `amana__Backend/routes/admin.js`
- Modify: `amana__Backend/index.js`
- Test: `amana__Backend/tests/userSoftPermanentDelete.test.js`

**Step 1: Write failing tests for soft delete, restore, and suppression**

Append to `amana__Backend/tests/userSoftPermanentDelete.test.js`:
- Test that `DELETE /api/admin/users/:id/soft`:
  - Returns 403 if caller is not super_admin.
  - Returns 400 if caller attempts to delete themselves.
  - Returns 400 if target is the last super admin.
  - Updates target user `isDeleted: true` and child donor/donations with `isDeleted: true, userSoftDeleted: true`.
  - Creates a `SOFT_DELETE_USER` audit log entry.
- Test that `PUT /api/admin/users/:id/restore`:
  - Restores target user and linked records with `userSoftDeleted: true`.
  - Creates a `RESTORE_USER` audit log entry.
- Test query suppression:
  - Verifies `/api/donations` and `/api/donors` queries contain `{ isDeleted: { $ne: true } }`.

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: FAIL (endpoints not found)

**Step 3: Implement soft delete, restore, and query suppression**

In `amana__Backend/routes/admin.js`:
- Add `DELETE /users/:id/soft` route handler.
- Add `PUT /users/:id/restore` route handler.

In `amana__Backend/index.js`:
- Append `{ isDeleted: { $ne: true } }` to `Donation.find`, `Donor.find`, and related aggregate queries.

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: PASS

**Step 5: Commit**

```bash
cd amana_frontend-main
git add ../amana__Backend/routes/admin.js ../amana__Backend/index.js ../amana__Backend/tests/userSoftPermanentDelete.test.js
git commit -m "feat(backend): implement user soft delete, restore, and query suppression"
```

---

### Task 3: Backend Permanent Delete with Single Bulk Snapshot & Atomic Reversal

**Files:**
- Modify: `amana__Backend/routes/admin.js`
- Test: `amana__Backend/tests/userSoftPermanentDelete.test.js`

**Step 1: Write failing tests for permanent delete and bulk rollback**

Append to `amana__Backend/tests/userSoftPermanentDelete.test.js`:
- Test that `DELETE /api/admin/users/:id/permanent`:
  - Returns 403 if caller is not super_admin.
  - Returns 400 if caller attempts to delete themselves.
  - Captures user, donor, all donations, and all supports into `snapshot`.
  - Deletes user, donor, and donation records from database.
  - Inserts **strictly one** `PERMANENT_USER_DELETE` audit log row.
- Test that `POST /api/admin/audit-log/:id/revert`:
  - Reverts `PERMANENT_USER_DELETE`: restores the user, linked donor, and all donations using original IDs and timestamps.
  - Marks original audit log as reversed.

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: FAIL

**Step 3: Implement permanent delete and audit reversal in `admin.js`**

- Add `DELETE /users/:id/permanent` handler.
- Extend `POST /audit-log/:id/revert` to handle `PERMANENT_USER_DELETE` and `SOFT_DELETE_USER`.

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/userSoftPermanentDelete.test.js
```
Expected: PASS (all backend tests green)

**Step 5: Commit**

```bash
cd amana_frontend-main
git add ../amana__Backend/routes/admin.js ../amana__Backend/tests/userSoftPermanentDelete.test.js
git commit -m "feat(backend): implement permanent user delete and bulk audit reversal"
```

---

### Task 4: Frontend API Service & TypeScript Types

**Files:**
- Modify: `amana_frontend-main/src/types/api.ts`
- Modify: `amana_frontend-main/src/services/api.service.ts`

**Step 1: Update TypeScript interfaces**

In `amana_frontend-main/src/types/api.ts`:
- Update `AdminUser`:
  ```typescript
  export interface AdminUser extends User {
    lastLoginAt?: string;
    createdAt: string;
    updatedAt: string;
    isDeleted?: boolean;
    deletedAt?: string;
    deletedBy?: string;
  }
  ```

**Step 2: Add API methods to `adminApi`**

In `amana_frontend-main/src/services/api.service.ts`:
```typescript
  softDeleteUser: (id: string) =>
    api.delete<{ message: string; user: AdminUser }>(`/admin/users/${id}/soft`),
  restoreUser: (id: string) =>
    api.put<{ message: string; user: AdminUser }>(`/admin/users/${id}/restore`),
  permanentDeleteUser: (id: string) =>
    api.delete<{ message: string; auditLogId: string }>(`/admin/users/${id}/permanent`),
```

**Step 3: Verify TypeScript compilation**

Run:
```powershell
cd amana_frontend-main
npm run build
```
Expected: Compilation succeeds with 0 errors.

**Step 4: Commit**

```bash
cd amana_frontend-main
git add src/types/api.ts src/services/api.service.ts
git commit -m "feat(frontend): add soft and permanent delete API contracts"
```

---

### Task 5: Emil Kowalski Hold-to-Delete Modal Component

**Files:**
- Create: `amana_frontend-main/src/components/dashboard/HoldToDeleteModal.tsx`
- Create: `amana_frontend-main/src/components/dashboard/__tests__/HoldToDeleteModal.test.tsx`

**Step 1: Write component test**

Test that:
- Modal renders user summary and record impact warning.
- Pressing button starts progress fill.
- Releasing before 2000ms does NOT trigger `onConfirm`.
- Holding for 2000ms triggers `onConfirm` and fires haptic feedback.
- Pressing Escape or Cancel closes modal without deleting.

**Step 2: Run test to verify it fails**

Run:
```powershell
cd amana_frontend-main
npm test -- HoldToDeleteModal.test.tsx
```
Expected: FAIL (component not found)

**Step 3: Implement `HoldToDeleteModal.tsx`**

Implement component adhering to Emil Kowalski's craft specifications:
- 2000ms linear hold progress fill (`clip-path`).
- 200ms ease-out snap back on premature release.
- Centered modal scaling (`transform-origin: center`).
- Tactile haptics integration.

**Step 4: Run test to verify it passes**

Run:
```powershell
cd amana_frontend-main
npm test -- HoldToDeleteModal.test.tsx
```
Expected: PASS

**Step 5: Commit**

```bash
cd amana_frontend-main
git add src/components/dashboard/HoldToDeleteModal.tsx src/components/dashboard/__tests__/HoldToDeleteModal.test.tsx
git commit -m "feat(frontend): create Emil Kowalski hold-to-delete confirmation modal"
```

---

### Task 6: Frontend UserManagement Table & Audit Log Integration

**Files:**
- Modify: `amana_frontend-main/src/pages/dashboard/UserManagement.tsx`
- Test: `amana_frontend-main/src/pages/dashboard/__tests__/UserManagementDelete.test.tsx`

**Step 1: Write integration tests**

Test that:
- `DELETED` filter tab correctly displays soft-deleted users.
- Soft-deleted row has `opacity-60` styling and `Deleted` badge.
- Soft-deleted row displays `Restore` and `Delete Permanently` buttons for Super Admins.
- Active/disabled users show a soft-delete button for Super Admins.
- Audit log renders `PERMANENT_USER_DELETE` with distinctive badge and handles bulk revert.

**Step 2: Run test to verify it fails**

Run:
```powershell
cd amana_frontend-main
npm test -- UserManagementDelete.test.tsx
```
Expected: FAIL

**Step 3: Implement UI updates in `UserManagement.tsx`**

- Add `DELETED` status filter option in toolbar and filter logic.
- Add soft-delete row styling (`opacity-60 bg-muted/20`) and `Deleted` badge.
- Add `Restore` button triggering `adminApi.restoreUser`.
- Add `Delete Permanently` button opening `HoldToDeleteModal`.
- Wire `HoldToDeleteModal.onConfirm` to `adminApi.permanentDeleteUser`.
- Add `PERMANENT_USER_DELETE` badge in `renderChanges` and handle bulk revert toast.

**Step 4: Run test to verify it passes**

Run:
```powershell
cd amana_frontend-main
npm test -- UserManagementDelete.test.tsx
```
Expected: PASS

**Step 5: Run full frontend test suite & production build**

Run:
```powershell
cd amana_frontend-main
npm test
npm run build
```
Expected: All tests pass, build completes with 0 errors.

**Step 6: Commit**

```bash
cd amana_frontend-main
git add src/pages/dashboard/UserManagement.tsx src/pages/dashboard/__tests__/UserManagementDelete.test.tsx
git commit -m "feat(frontend): integrate soft delete, permanent delete modal, and bulk audit log UI"
```

---

### Task 7: Knowledge Graph Update & Full Verification

**Step 1: Update knowledge graph**

Run:
```powershell
graphify update .
```

**Step 2: Final Verification**
- Run all backend tests: `node --test amana__Backend/tests/userSoftPermanentDelete.test.js`
- Run all frontend tests: `npm test` inside `amana_frontend-main`
- Run frontend build: `npm run build` inside `amana_frontend-main`
