# HopeBridge (AMĀNA) End-to-End Bulk Family Import & Amharic Document Extraction Pipeline Design

**Date:** 2026-10-16  
**Status:** Approved for Implementation  
**Target Systems:** `amana__Backend` (Node.js/Express/MongoDB), `amana_frontend-main` (`Families2.tsx`, `ImportFamiliesModal.tsx`, React/Vite/Tailwind/shadcn/ui), and `amana-family-import-template.xlsx`

---

## 1. Executive Summary & Root-Cause Resolutions

This design specifies the end-to-end architecture and implementation details for ingesting ~3,000 photographed Amharic family intake forms into HopeBridge (AMĀNA). It provides an in-app photo batch extraction flow, fixes schema bugs and data loss, resolves the classification metric gating discrepancies, and provides two seamless output pathways: an annotated `.xlsx` download and direct in-app preview/commit.

> [!NOTE]
> The active production route `/dashboard/families` imports and renders [`Families2.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/dashboard/Families2.tsx). All page-level metrics, filters, and import modal interactions reside in `Families2.tsx` and its child [`ImportFamiliesModal.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/dashboard/components/ImportFamiliesModal.tsx).

### Root-Cause Fixes Addressed
1. **In-App Extraction UI**: Added a Two-Tab modal to `Families2.tsx` / `ImportFamiliesModal.tsx` allowing multi-image and folder drops of Amharic paper forms, live SSE/polling progress tracking, error/confidence tagging, generated `.xlsx` download, and direct preview/import into the database.
2. **Duplicate `familyClassification` in `Family.js`**: Removed duplicate single-string definition (lines 58–65); standardized on `type: [String]` across the schema, backend importer, and frontend.
3. **Classification Table & Metrics Gate**: Resolved the `registrationStatus: 'verified'` filter barrier by implementing a database-wide aggregation for member classifications in `Family.statics.getFamiliesPageStats()`, adding bidirectional pre-save classification syncing, and introducing a Smart Hybrid import status policy.
4. **Schema Alignment Across Forms, Excel & MongoDB**: Added structured `address` and `addressDetails`, `housingStatus`, `monthlyRentAmount`, `secondaryPhone`, and all beneficiary member fields (`age`, `relationshipToHead`, `isFamilyHead`, `education`, `healthStatus`, `occupation`, `monthlyIncome`, `notes`) into `Family.js`.
5. **Frontend Escaped HTML Bug**: Replaced raw string interpolation with `react-i18next`'s `<Trans>` component to properly render `<strong>Families</strong>`, `<strong>Members</strong>`, and `<strong>Guidelines</strong>` as bold elements.

---

## 2. End-to-End Architecture & Data Flow

```mermaid
flowchart TD
    User["Caseworker in Families.tsx"] -->|1. Drop Batch of Form Photos| Modal["Bulk Import Families Modal<br/>(Tab 1: Amharic OCR)"]
    Modal -->|2. Multipart POST /api/families/import/extract-batch| Controller["Node.js Batch Controller (Multer)"]
    Controller -->|3. Stage files in uploads/forms/ & Create Job| JobDB[("MongoDB: ExtractionJob Collection")]
    Controller -->|4. Return jobId| Modal
    Modal -->|5. Poll / SSE /api/families/import/extract-status/:jobId| Controller
    
    subgraph WorkerPool ["Worker Queue (Concurrency: 3–5)"]
        JobDB -->|Fetch Staged Images| Worker["Worker Instance"]
        Worker -->|Multimodal Prompt + Image Stream| Gemini["Google Gemini 2.5/1.5 Flash API"]
        Gemini -->|Structured Amharic Transliteration JSON| Rules["Deterministic Rules Engine"]
        Rules -->|Validate Phone, Check Child Counts, Derive Classifications| ItemResult["Item Result (Clean / Flagged)"]
    end
    
    ItemResult --> JobDB
    JobDB -->|6. Job 100% Complete| Modal
    
    Modal -->|Action A: Download| Excel["amana-family-import.xlsx<br/>(With Needs_Review column)"]
    Modal -->|Action B: Direct Import| Preview["Interactive Preview & Quick-Edit Table"]
    Preview -->|7. Chunked POST /api/families/import/commit-batch| DB[("MongoDB: Family & Member Collection")]
    DB -->|8. Automatic Query Invalidation| StatsCard["Families.tsx Classification Card<br/>(Global DB Aggregated Counts)"]
```

---

## 3. Schema & Data Model Specifications

### 3.1 `amana__Backend/models/Family.js`
- **Family Schema Updates**:
  - `familyClassification`: `{ type: [String], enum: ["orphan", "disabled_disease", "old_age", "single_mother"], default: [] }` (deduplicated).
  - `primaryPhone`: `{ type: String, required: true, trim: true, validate: phoneRegex }`.
  - `secondaryPhone`: `{ type: String, trim: true, default: "" }`.
  - `address`: `{ type: String, default: "" }` (human-readable string for display).
  - `addressDetails`:
    - `subCity`: `{ type: String, default: "" }` (`ክ/ከተማ`)
    - `woreda`: `{ type: String, default: "" }` (`ወረዳ`)
    - `landmark`: `{ type: String, default: "" }` (`ልዩ የሰፈሩ ስም`)
    - `zone`: `{ type: String, default: "" }` (`ቀጠና`)
    - `block`: `{ type: String, default: "" }` (`ብሎክ`)
    - `houseNumber`: `{ type: String, default: "" }` (`የቤት ቁጥር`)
    - `localMosque`: `{ type: String, default: "" }` (`የአካባቢው መስጂድ ስም`)
  - `housingStatus`: `{ type: String, enum: ["rent", "own", "sublet", "other", ""], default: "" }`.
  - `monthlyRentAmount`: `{ type: Number, default: 0 }`.
  - `registrationStatus`: `{ type: String, enum: ["incomplete", "pending", "verified", "rejected"], default: "pending" }`.
  - `isVerified`: `{ type: Boolean, default: false }`.
  - `description`: `{ type: String, default: "" }`.

- **Member Schema (`MemberSchema`) Updates**:
  - `fullName`: `{ type: String, required: true, trim: true }`.
  - `age`: `{ type: Number, default: null }` (exact age in years from paper form).
  - `ageGroup`: `{ type: String, enum: ["child", "teen", "adult"], required: true }`.
  - `gender`: `{ type: String, enum: ["male", "female", "other"], default: "other" }`.
  - `isFamilyHead`: `{ type: Boolean, default: false }`.
  - `relationshipToHead`: `{ type: String, enum: ["self", "spouse", "child", "parent", "sibling", "other"], default: "other" }`.
  - `isOrphan`: `{ type: Boolean, default: false }`.
  - `orphanType`: `{ type: String, enum: ["none", "mother", "father", "both"], default: "none" }`.
  - `memberClassification`: `{ type: String, enum: ["orphan", "disabled_disease", "old_age", "single_mother", null], default: null }`.
  - `education`: `{ type: String, default: "" }`.
  - `healthStatus`: `{ type: String, default: "healthy" }`.
  - `occupation`: `{ type: String, default: "" }`.
  - `monthlyIncome`: `{ type: Number, default: 0 }`.
  - `photoUrl`: `{ type: String, default: "" }`.
  - `notes`: `{ type: String, default: "" }`.

- **Pre-Validate & Pre-Save Mongoose Hooks**:
  - Compute `familyClassification` as the deduplicated union of all `members[].memberClassification` plus any household health/elderly triggers.
  - Automatically keep `isVerified = (this.registrationStatus === 'verified')`. If verified and `verifiedAt` is missing, set `verifiedAt = new Date()`.

- **Global Statics in `Family.js`**:
  - `countMemberClassifications()`: MongoDB aggregation running `$unwind: "$members"` matching `{ registrationStatus: "verified" }` to tally global member classifications.
  - `getFamiliesPageStats()`: Returns both family-level `classifications` and member-level `memberClassifications` across the entire database.

### 3.2 `amana__Backend/models/ExtractionJob.js`
- `jobId`: `{ type: String, required: true, unique: true, index: true }`.
- `status`: `{ type: String, enum: ["queued", "processing", "completed", "failed"], default: "queued" }`.
- `totalCount`: `{ type: Number, default: 0 }`.
- `processedCount`: `{ type: Number, default: 0 }`.
- `cleanCount`: `{ type: Number, default: 0 }`.
- `flaggedCount`: `{ type: Number, default: 0 }`.
- `errorCount`: `{ type: Number, default: 0 }`.
- `items`: Array of:
  - `originalFileName`: String
  - `formUrl`: String
  - `status`: String (`"clean" | "flagged" | "failed"`)
  - `extractedData`: Family + Member payload ready for DB or Excel
  - `flags`: `[{ code: String, message: String, severity: "warning" | "error" }]`
  - `rawAiResponse`: Object

---

## 4. Extraction Engine & Deterministic Normalization Rules

### 4.1 Gemini Multimodal System Prompt
- Receives the intake form image.
- Transcribes and transliterates handwritten Amharic to Latin characters (e.g. `ሽምሱ ከተማው` $\rightarrow$ *"Shamsu Ketemaw"*, `አሚና ጀማል` $\rightarrow$ *"Amina Jemal"*, `ኮልፌ` $\rightarrow$ *"Kolfe"*).
- Extracts declared child count (`የልጆች ብዛት [N] ወንድ [M] ሴት [F]`), children list with ages and education, housing condition checkboxes, and disease/elderly notes.
- Outputs typed, valid JSON adhering to the extraction schema.

### 4.2 Deterministic Rules Engine
1. **Phone Normalization**:
   - Strips whitespace and ensures standard format (`+2519...` or `09...`).
   - If father's phone is present, it is set as `primaryPhone`; mother's phone is saved to `secondaryPhone`.
   - If father is absent or has no phone, mother's phone becomes `primaryPhone`.
2. **Household Head Assignment**:
   - If father is present: father is marked `isFamilyHead: true`, `family.familyHead = father.fullName`, and mother is `relationshipToHead: 'spouse'`.
   - If father is absent/deceased: mother is marked `isFamilyHead: true`, `family.familyHead = mother.fullName`, `relationshipToHead: 'self'`.
3. **Age & Classification Derivation**:
   - Age 0–12 $\rightarrow$ `ageGroup: 'child'`.
   - Age 13–17 $\rightarrow$ `ageGroup: 'teen'`.
   - Age 18–59 $\rightarrow$ `ageGroup: 'adult'`.
   - Age 60+ $\rightarrow$ `ageGroup: 'adult'`, `memberClassification: 'old_age'`.
   - Chronic illness or disability noted $\rightarrow$ `memberClassification: 'disabled_disease'`.
   - Missing/deceased father $\rightarrow$ mother gets `memberClassification: 'single_mother'`, children/teens get `isOrphan: true`, `orphanType: 'father'` (or `'both'`), and `memberClassification: 'orphan'`.
4. **Soft Cross-Checks & Flagging**:
   - **Child Count Mismatch**: If extracted child row count $\ne$ header `[N]`, flag with `warning: Declared N children, extracted K rows`.
   - **Gender Mismatch**: If inferred name genders $\ne$ header `[M]/[F]`, tag with `warning: Header 2M/2F vs Inferred 3M/1F`.
   - **Phone Error**: If phone fails regex, flag with `error: Invalid phone number format`.
   - Clean items default to `verified`; flagged items default to `pending`.

---

## 5. Webapp UI/UX Specifications (`Families.tsx` & Modals)

### 5.1 Bulk Import Modal Tabs
- **Tab 1: Extract from Form Photos**:
  - Drag-and-drop zone accepting hundreds of image files or directories (`accept="image/*"`).
  - Upload triggers `POST /api/families/import/extract-batch`.
  - Real-time progress bar: `Processed X / Y forms • Z Clean • W Flagged`.
  - Dual action completion buttons:
    1. **Download Generated Excel (.xlsx)**: Generates complete workbook with highlighted `Needs_Review` cells and reasons.
    2. **Preview & Import Directly $\rightarrow$**: Transitions immediately to the validation and preview screen.
- **Tab 2: Upload Excel File**:
  - File picker for `.xlsx`/`.csv` files.

### 5.2 Interactive Review Table
- Displays summary banner: *X Orphan families • Y Disabled • Z Single Mother • W Old Age*.
- Flagged rows show warning badges with one-click fixes:
  - Clickable gender pills to switch child gender (Male $\leftrightarrow$ Female) with instant count recalculation.
  - Inline phone input for invalid numbers.
  - Row-level status toggle (`verified` vs `pending`).
- Master import button: **"Import Clean as Verified, Flagged as Pending"** (with dropdown option to **"Import All as Verified"**).
- Submits chunked payloads via `POST /api/families/import/commit-batch`.

### 5.3 Global Metrics Card & Table Fix
- In `Families.tsx`, the `CLASSIFICATIONS: X fam • Y/Z mem` card and filter tabs read from `overview.families.classifications` and `overview.families.memberClassifications`.
- The paginated 20-row client-side calculation is completely replaced by the global backend stats.
- Fixes the escaped `<strong>` tags in `ImportFamiliesModal.tsx` using `<Trans>` from `react-i18next`.

---

## 6. Verification & Testing Strategy

1. **Unit & Logic Tests**:
   - Test Amharic transliteration and phone regex normalizer on sample numbers (`0920815925`, `+251970220719`).
   - Test age group and classification rule engine against sample form (`photo_2026-07-24_23-34-51.jpg`).
2. **Integration Tests**:
   - Test `POST /api/families/import/extract-batch` and worker execution with sample form photos.
   - Test `GET /api/families/import/extract-status/:jobId` polling/SSE.
   - Test `POST /api/families/import/commit-batch` for batch persistence and document attachment.
3. **End-to-End UI Verification**:
   - Verify modal tab switching, photo drop, and progress bar animation.
   - Verify Excel export formatting and direct preview transition.
   - Verify `Families.tsx` top classification card accurately reflects global counts immediately after import.
