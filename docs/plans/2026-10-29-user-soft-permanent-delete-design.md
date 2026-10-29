# Super Admin User Soft Delete, Permanent Delete & Bulk Audit Reversion — Design

Date: 2026-10-29  
Status: Approved  

---

## 1. Overview & Problem Statement

In the Super Admin User Management module ([`UserManagement.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/dashboard/UserManagement.tsx)), administrators currently can only modify roles or toggle an `isActive` flag. There is no capability to delete users.

When deleting a user, the system requires two distinct tiers of deletion with strict data integrity:
1. **Soft Delete**: Marks the user as deleted without destroying records. Suppresses the user's personal and financial records (linked Donor profile, Donations, and Support entries) from appearing across public and administrative queries throughout the system. The user remains visible to Super Admins in the User Directory, displayed with muted styling (`opacity-60`) and a `Deleted` badge, with an instant option to **Restore** (undo soft delete), bringing all their related records back into view.
2. **Permanent Deletion**: Completely removes the user, their linked Donor profile, and all their associated Donations and Support entries from the database.
3. **Single Bulk Audit Log Entry**: Crucially, permanent deletion must NOT flood the audit log with dozens or hundreds of individual donation deletion rows. Instead, it writes **exactly one** high-level audit log entry (`PERMANENT_USER_DELETE`) capturing a serialized snapshot of the user and every cascading deleted entity. Reverting this single audit log entry atomically restores the user and every related donation/donor record back to its exact prior state.
4. **Deliberate Friction & Craft (Emil Kowalski Design Engineering)**: High-consequence permanent deletion uses a tactile **Hold-to-Delete** button requiring a deliberate 2.0-second hold with smooth progress fill and haptic feedback to prevent accidental destructive actions.

---

## 2. Architecture & Data Schema Changes

### 2.1 Model Updates

Four Mongoose models are augmented with query suppression and audit metadata:

* **[`amana__Backend/models/User.js`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana__Backend/models/User.js)**
  * `isDeleted`: `{ type: Boolean, default: false, index: true }`
  * `deletedAt`: `{ type: Date, default: null }`
  * `deletedBy`: `{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }`

* **[`amana__Backend/models/Donors.js`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana__Backend/models/Donors.js)**
  * `isDeleted`: `{ type: Boolean, default: false, index: true }`
  * `deletedAt`: `{ type: Date, default: null }`
  * `userSoftDeleted`: `{ type: Boolean, default: false }`

* **[`amana__Backend/models/Donations.js`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana__Backend/models/Donations.js)**
  * `isDeleted`: `{ type: Boolean, default: false, index: true }`
  * `deletedAt`: `{ type: Date, default: null }`
  * `userSoftDeleted`: `{ type: Boolean, default: false }`

* **[`amana__Backend/models/Support.js`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana__Backend/models/Support.js)**
  * `isDeleted`: `{ type: Boolean, default: false, index: true }`
  * `deletedAt`: `{ type: Date, default: null }`
  * `userSoftDeleted`: `{ type: Boolean, default: false }`

> **Note on `userSoftDeleted`**: When soft-deleting a user, child records are tagged with `userSoftDeleted: true`. This ensures that if a donation was independently deleted/archived earlier, restoring the user does NOT inadvertently restore unrelated items.

### 2.2 System-Wide Query Suppression

All retrieval endpoints for donations, donors, support records, and dashboard reporting append `{ isDeleted: { $ne: true } }` to their database queries:
* `GET /api/donations` and `GET /api/donations/:id`
* `GET /api/donors` and `GET /api/donors/:id`
* `GET /api/support-history`
* `GET /api/dashboard/overview`, `/api/dashboard/analytics`, `/api/hero-stats`

**Exception**: `GET /api/admin/users` deliberately does NOT suppress `isDeleted: true` records so that Super Admins can inspect, filter, restore, or permanently purge them.

---

## 3. Backend API Endpoints & Logic

All routes are mounted in [`amana__Backend/routes/admin.js`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana__Backend/routes/admin.js) and guarded by `protect` and `req.user.role === 'super_admin'`.

### 3.1 `DELETE /api/admin/users/:id/soft`
* **Safeguards**:
  * Prevents self-deletion (`req.user._id.toString() === req.params.id`).
  * Prevents deleting the last remaining Super Admin.
* **Cascade**:
  * Sets `User.isDeleted = true, User.deletedAt = new Date(), User.deletedBy = req.user._id`.
  * Finds linked `Donor` via `user.donorId` or `Donor.findOne({ userId: user._id })`.
  * If Donor exists:
    * Updates Donor: `{ isDeleted: true, userSoftDeleted: true, deletedAt: new Date() }`.
    * Updates all linked `Donations`: `Donation.updateMany({ donorId: donor._id }, { $set: { isDeleted: true, userSoftDeleted: true, deletedAt: new Date() } })`.
    * Updates all linked `Support`: `Support.updateMany({ donorId: donor._id }, { $set: { isDeleted: true, userSoftDeleted: true, deletedAt: new Date() } })`.
* **Audit Entry**:
  * Action: `SOFT_DELETE_USER`
  * Entity: `User`
  * `snapshot: { wasDonor: !!donor, donationCount: count }`
  * `isReversible: true`

### 3.2 `PUT /api/admin/users/:id/restore`
* Resets `User.isDeleted = false, User.deletedAt = null, User.deletedBy = null`.
* Finds linked Donor and resets `{ isDeleted: false, deletedAt: null, userSoftDeleted: false }`.
* Resets `Donation.updateMany({ donorId: donor._id, userSoftDeleted: true }, { $set: { isDeleted: false, deletedAt: null, userSoftDeleted: false } })`.
* Resets `Support.updateMany({ donorId: donor._id, userSoftDeleted: true }, { $set: { isDeleted: false, deletedAt: null, userSoftDeleted: false } })`.
* Logs `RESTORE_USER` in `AuditLog`.

### 3.3 `DELETE /api/admin/users/:id/permanent`
* Safeguards: Super Admin only, not self, not last super admin.
* Reads user, linked donor, all donations where `donorId == donor._id`, and all supports where `donorId == donor._id`.
* Compiles unified snapshot:
  ```json
  {
    "user": userDoc.toObject(),
    "donor": donorDoc ? donorDoc.toObject() : null,
    "donations": donationDocs.map(d => d.toObject()),
    "supports": supportDocs.map(s => s.toObject())
  }
  ```
* Deletes records across all collections (`User.findByIdAndDelete`, `Donor.findByIdAndDelete`, `Donation.deleteMany`, `Support.deleteMany`).
* Writes **one single** `AuditLog` row:
  * `action: 'PERMANENT_USER_DELETE'`
  * `entityType: 'User'`
  * `entityId: user._id`
  * `entityName: user.name || user.email`
  * `targetUserId: user._id`
  * `performedBy: req.user._id`
  * `previousValue: { email: user.email, role: user.role, donorCode: donor?.donorCode, donationsCount: donationDocs.length }`
  * `newValue: 'Permanently deleted user and all associated records'`
  * `snapshot: bulkSnapshot`
  * `isReversible: true`

### 3.4 Bulk Reversal Handler (`POST /api/admin/audit-log/:id/revert`)
* Extends `amana__Backend/routes/admin.js`:
  * If `action === 'SOFT_DELETE_USER'`: Calls restore logic.
  * If `action === 'PERMANENT_USER_DELETE'`:
    * Reads `log.snapshot`.
    * Restores `User.create(log.snapshot.user)`.
    * If `log.snapshot.donor`: restores `Donor.create(log.snapshot.donor)`.
    * If `log.snapshot.donations?.length`: restores `Donation.insertMany(log.snapshot.donations)`.
    * If `log.snapshot.supports?.length`: restores `Support.insertMany(log.snapshot.supports)`.
    * Marks original log `isReversed = true` and records `REVERT_ACTION` log.

---

## 4. Frontend UI/UX & Emil Kowalski Design Engineering

### 4.1 User Directory ([`UserManagement.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/dashboard/UserManagement.tsx))
* **Status Filter**: Toolbar options: `ALL`, `ACTIVE`, `DISABLED`, `DELETED`.
* **Soft-Deleted Row Visual State**:
  * Class: `opacity-60 bg-muted/20 dark:bg-muted/10 hover:opacity-80 transition-opacity duration-200`.
  * Status Badge: Outline badge in crimson/muted gray with `Trash2` icon (`Deleted`).
  * Role Select & Active Switch: Disabled with tooltip indication.
  * Inline Action Buttons:
    * **Restore Button**: `<Button variant="outline" size="sm">` with `RotateCcw` icon.
    * **Delete Permanently Button**: `<Button variant="destructive" size="sm">` with `Trash2` icon.

### 4.2 Emil Kowalski Hold-to-Delete Modal
* Standard modals scale from center (`transform-origin: center`) over 200ms (`ease-out`).
* Displays explicit impact summary:
  * User Name & Email
  * Linked Donor profile
  * Number of donations permanently wiped
  * Confirmation that a single reversible audit snapshot will be saved.
* **Hold-to-Delete Interaction**:
  * 2.0-second continuous press requirement.
  * Linear progress fill overlay (`clip-path: inset(0 100% 0 0)` transitioning to `inset(0 0 0 0)` over 2000ms).
  * Releasing before 2s triggers immediate 200ms spring/ease-out snap-back.
  * Tactile haptic feedback: `medium()` on press start, `success()` upon completion.

### 4.3 Audit Log View & Bulk Revert
* `PERMANENT_USER_DELETE` rendered with distinct badge: `User + N Records Purged`.
* Reverting this log opens a confirmation detailing bulk restoration of user and all related records.

---

## 5. Testing & Verification Plan

1. **Backend Tests (`amana__Backend/tests/userSoftPermanentDelete.test.js`)**:
   * Soft delete sets `isDeleted: true` and cascades to Donor and Donations.
   * Query suppression filters out soft-deleted records from `/api/donations` and `/api/donors`.
   * Restoring user resets `isDeleted: false` on user and only `userSoftDeleted: true` records.
   * Permanent delete removes records and produces exactly 1 `PERMANENT_USER_DELETE` log.
   * Reverting `PERMANENT_USER_DELETE` atomically recreates user, donor, and all donations with matching IDs.
   * Non-super-admin and self-deletion safeguards enforce `403` / `400`.
2. **Frontend Component & Build Verification**:
   * Vitest component tests verifying table rendering, filter behaviors, and Hold-to-Delete button logic.
   * TypeScript check and production build (`npm run build`).
