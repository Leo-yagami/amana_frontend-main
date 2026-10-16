# End-to-End Bulk Family Import & Amharic Extraction Implementation Plan

> **For Claude / AI Assistant:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> **Constraint:** Always comment out replaced code rather than deleting it outright, for easy restoration and comparison.

**Goal:** Build a robust, production-grade end-to-end Bulk Family Import and Amharic Intake Form Extraction pipeline for HopeBridge (AMĀNA), processing photographed Amharic intake forms, translating and compiling into Excel, and importing cleanly with accurate Family & Member classification metrics.

**Architecture:** Node.js backend (`amana__Backend`) provides an asynchronous `ExtractionJob` queue backed by MongoDB and Gemini Flash Multimodal Vision, generating Excel files and chunked batch commits. React frontend (`amana_frontend-main`) features a two-tab modal in `Families2.tsx` with live progress, interactive review, and global database-aggregated metrics in `ExpandableClassificationCard`.

**Tech Stack:** Node.js, Express, MongoDB/Mongoose, Multer, Google Generative AI / Gemini API, xlsx (SheetJS), React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, GSAP, react-i18next.

---

### Task 1: Fix `Family.js` Schema & Statics

**Files:**
- Modify: `amana__Backend/models/Family.js`
- Test: `amana__Backend/tests/familySchema.test.js`

**Step 1: Write the failing unit test**
Create `amana__Backend/tests/familySchema.test.js` to verify:
- `familyClassification` is an array of strings.
- Added structured address, housing, phone, and member fields (`age`, `relationshipToHead`, `isFamilyHead`, etc.) persist correctly.
- Pre-save hook automatically syncs `familyClassification` as the union of `members[].memberClassification`.
- `countMemberClassifications()` and `getFamiliesPageStats()` return accurate global member and family counts.

**Step 2: Run test to verify it fails**
Run: `node amana__Backend/tests/familySchema.test.js`
Expected: FAIL (missing fields / duplicate familyClassification / missing static methods).

**Step 3: Implement minimal code in `Family.js`**
- Comment out duplicate lines 58–65 (`familyClassification: String`).
- Standardize on `familyClassification: { type: [String], enum: ["orphan", "disabled_disease", "old_age", "single_mother"], default: [] }`.
- Add `secondaryPhone`, `address`, `addressDetails`, `housingStatus`, `monthlyRentAmount`, `description`.
- Add member fields: `age`, `isFamilyHead`, `relationshipToHead`, `education`, `healthStatus`, `occupation`, `monthlyIncome`, `notes`.
- Add Mongoose pre-validate hook to sync `familyClassification` with member classifications and keep `isVerified = (registrationStatus === 'verified')`.
- Add `FamilySchema.statics.countMemberClassifications` and upgrade `getFamiliesPageStats()` to return `memberClassifications`.

**Step 4: Run test to verify it passes**
Run: `node amana__Backend/tests/familySchema.test.js`
Expected: PASS.

**Step 5: Commit**
`git add amana__Backend/models/Family.js amana__Backend/tests/familySchema.test.js`
`git commit -m "feat(backend): fix Family schema, add sync hook and member classification aggregation"`

---

### Task 2: Backend Bulk Import Parser, Validator, and Batch Commit Controller

**Files:**
- Create: `amana__Backend/controllers/familyImportController.js`
- Create: `amana__Backend/routes/familyImportRoutes.js`
- Modify: `amana__Backend/index.js`
- Test: `amana__Backend/tests/bulkImport.test.js`

**Step 1: Write the failing test**
Create `amana__Backend/tests/bulkImport.test.js` testing:
- Validating phone regex (`/^(?:\+251|0)(?:9|7)\d{8}$/`).
- Validating member age-group rules (orphans only child/teen; old_age/single_mother only adult).
- High-performance chunked bulk commit (`POST /api/families/import/commit-batch`) using `insertMany` or `bulkWrite` handling up to thousands of records cleanly.
- Smart Hybrid status assignment (`verified` vs `pending`).

**Step 2: Run test to verify it fails**
Run: `node amana__Backend/tests/bulkImport.test.js`
Expected: FAIL (endpoints/controller not found).

**Step 3: Implement controller and routes**
- Create `familyImportController.js` with `commitBatch` handler using MongoDB `insertMany` with transactions/chunks of 50–100 families.
- Mount routes in `familyImportRoutes.js` under `/api/families/import`.
- Register router in `amana__Backend/index.js` with authentication & permissions.

**Step 4: Run test to verify it passes**
Run: `node amana__Backend/tests/bulkImport.test.js`
Expected: PASS.

**Step 5: Commit**
`git commit -m "feat(backend): add high-performance batch commit importer and validation controller"`

---

### Task 3: Backend Vision-OCR & Amharic Intake Form Extraction Service

**Files:**
- Create: `amana__Backend/models/ExtractionJob.js`
- Create: `amana__Backend/services/extractionService.js`
- Modify: `amana__Backend/controllers/familyImportController.js`
- Modify: `amana__Backend/routes/familyImportRoutes.js`
- Test: `amana__Backend/tests/extractionJob.test.js`

**Step 1: Write the failing test**
Create `amana__Backend/tests/extractionJob.test.js` testing:
- Job creation and queueing (`POST /api/families/import/extract-batch`).
- Status and progress retrieval (`GET /api/families/import/extract-status/:jobId`).
- Extraction normalization and cross-validation against `የልጆች ብዛት [N] ወንድ [M] ሴት [F]`.
- Excel sheet generation (`GET /api/families/import/extract-download/:jobId`) conforming to `amana-family-import-template.xlsx` with `Needs_Review` annotations.

**Step 2: Run test to verify it fails**
Run: `node amana__Backend/tests/extractionJob.test.js`
Expected: FAIL.

**Step 3: Implement `ExtractionJob.js` and `extractionService.js`**
- Create Mongoose `ExtractionJob` model with status, items, counters, and error logs.
- Implement Gemini Vision multimodal extraction prompt with structured JSON schema output and name transliteration.
- Implement deterministic normalization, head assignment (father vs mother), phone normalization, and soft cross-check flagging.
- Implement background worker queue with concurrency limit (3–5 concurrent calls).
- Implement Excel generator building `Guidelines`, `Families`, and `Members` sheets.

**Step 4: Run test to verify it passes**
Run: `node amana__Backend/tests/extractionJob.test.js`
Expected: PASS.

**Step 5: Commit**
`git commit -m "feat(backend): implement multimodal Amharic extraction job service with Excel generator"`

---

### Task 4: Upgrade `Families2.tsx` and the `Bulk Import Families` Modal

**Files:**
- Modify: `amana_frontend-main/src/pages/dashboard/components/ImportFamiliesModal.tsx`
- Modify: `amana_frontend-main/src/pages/dashboard/Families2.tsx`
- Modify: `amana_frontend-main/src/services/api.service.ts`
- Modify: `amana_frontend-main/src/types/api.ts`
- Modify: `amana_frontend-main/src/i18n/locales/en.json`, `am.json`, `ar.json`
- Test: Frontend build & UI verification (`npm run build`)

**Step 1: Fix i18n & HTML escaping bug**
- Use `<Trans>` from `react-i18next` in `ImportFamiliesModal.tsx` for `instruction1` and `instruction3` so `<strong>` tags render as bold JSX elements.

**Step 2: Upgrade `ImportFamiliesModal.tsx` to Two-Tab Interface**
- Add Tab 1 ("Extract from Form Photos") with multi-image/folder dropzone.
- Wire to `POST /api/families/import/extract-batch` with live progress indicator (`Processed X/Y • Z Clean • W Flagged`).
- Add "Download Generated Excel (.xlsx)" and "Preview & Import Directly →" actions.
- Upgrade Review Table to show classification breakdown, gender quick-toggle pills, inline phone fixes, and hybrid import button ("Import Clean as Verified, Flagged as Pending").
- Use chunked `POST /api/families/import/commit-batch` for fast batch commit.

**Step 3: Update `Families2.tsx` Metrics & Statics Wiring**
- Wire `stats.classifications` and `classificationStats.memberCounts` to global values from `overview.families`.
- Invalidate `families` and `['dashboard', 'overview']` queries upon import completion.

**Step 4: Verify frontend build & run end-to-end verification**
Run: `npm run build` in `amana_frontend-main`
Expected: Clean build with 0 TypeScript/lint errors.

**Step 5: Commit**
`git commit -m "feat(frontend): upgrade Bulk Import modal with photo extraction tab, live progress, and fix classification metrics"`
