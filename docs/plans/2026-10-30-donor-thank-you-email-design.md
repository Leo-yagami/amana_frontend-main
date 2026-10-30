# Donor Thank-You Email Dispatch Feature — Design Document

Date: 2026-10-30  
Status: Approved  

---

## 1. Overview & Objective

In [`Dashboard5.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/Dashboard5.tsx#L653), the **Top Donors Ranking** card displays ranked contributors with a `"Send thanks"` button. Currently, clicking this button triggers a dummy client-side toast (`Thank-you note queued for ${name}`) without sending any communication.

The objective is to extend our established Nodemailer Gmail SMTP infrastructure (`harixdragoon@gmail.com`) to power this feature:
1. When staff clicks `"Send thanks"` next to a ranked contributor on the dashboard, the backend dispatches a warm, branded gratitude email acknowledging their specific giving tier, contribution total, and community impact.
2. The UI interaction embodies **Emil Kowalski's Design Engineering philosophy**:
   - Immediate feedback with haptics (`active:scale-[0.97]`).
   - Morphing state machine: `idle` ("Send thanks") → `sending` (spinner + "Sending...") → `thanked` (Check icon + "Thanked ✓").
   - Clear session persistence to avoid accidental double-thanking.
   - Graceful error handling if a donor lacks an email on file (with an action toast linking directly to their donor profile to add an email).

---

## 2. Architecture & Component Design

### 2.1 Backend Architecture (`amana__Backend`)

#### 1. Mailer Function: `sendDonorThankYouEmail` in `utils/mailer.js`
Reuses the persistent Gmail connection pool (`transporter`) and formats a responsive, high-deliverability HTML email:
- **Recipient (`to`)**: Donor email address.
- **Sender (`from`)**: `process.env.EMAIL_FROM || "Amana Direct Aid" <harixdragoon@gmail.com>`
- **Reply-To (`replyTo`)**: `process.env.CONTACT_EMAIL || process.env.SMTP_USER`
- **Subject**: `With heartfelt gratitude from Amana Direct Aid Network, ${donorName}`
- **Content Highlights**:
  - Warm salutation: *"Dear ${donorName},"*
  - Organization gratitude statement recognizing their active contribution towards direct humanitarian relief.
  - **Giving Highlights Card**:
    - **Donor Tier Pill**: Diamond, Gold, Silver, Bronze, or Community Member (with non-wrapping styles).
    - **Total Contribution**: Formatted cleanly in Ethiopian Birr (`formatEtb`).
    - **Recorded Gifts**: Number of lifetime/active contributions.
  - Direct Community Impact note: Explains how their generosity directly funds emergency food parcels, medical assistance, and child welfare in Addis Ababa woredas.
  - ACSO Statutory Stamp & Registration details in footer.
  - Plain-text fallback for 100% email client compatibility.

#### 2. REST Endpoint: `POST /api/donors/:id/thank` (or `/api/dashboard/top-donors/:id/thank`)
- **Route**: `POST /api/donors/:id/thank` (in `routes/donors.js` or `index.js`, mounted under authenticated `/api/donors` or `/api/dashboard`).
- **Middleware**: `protect`, `authorizePermission('reports:view')` or `authorizePermission('donations:view')`.
- **Logic**:
  1. Finds donor document by ID: `const donor = await Donor.findById(req.params.id);`
  2. If donor not found, returns `404 Not Found` with `{ error: 'Donor not found' }`.
  3. Validates email presence: If `!donor.email || !donor.email.trim()`, returns `400 Bad Request`:
     ```json
     {
       "error": "No email on file",
       "message": "Donor has no registered email address.",
       "donorId": donor._id,
       "hasEmail": false
     }
     ```
  4. Computes tier from `donor.totalDonated` (or `topDonors` calculation) and dispatches `sendDonorThankYouEmail`.
  5. Updates `donor.lastThankedAt = new Date()` on the document (optional tracking).
  6. Responds with `200 OK`:
     ```json
     {
       "success": true,
       "message": "Thank-you email sent successfully.",
       "recipient": donor.email,
       "thankedAt": new Date()
     }
     ```

---

### 2.2 Frontend Architecture (`amana_frontend-main`)

#### 1. API Service: `donorApi.sendThankYou` in `src/services/api.service.ts`
```typescript
export const donorApi = {
  // ... existing methods
  sendThankYou: (donorId: string) =>
    api.post<{ success: boolean; message: string; recipient: string }>(`/donors/${donorId}/thank`),
};
```

#### 2. UI Component: `DonorRow` in `src/pages/Dashboard5.tsx`
- **Session Thanked Tracking**: State `thankedDonorIds` (a `Set<string>` or record) tracking which donors have been thanked during the current dashboard session.
- **Button Micro-Interaction**:
  - `active:scale-[0.97]` on click with `haptics.selection()`.
  - While submitting: Displays `isThanking[id]` spinner with `"Sending..."` (`disabled`, `aria-busy="true"`).
  - On success: Adds `id` to `thankedDonorIds`, triggers `haptics.success()`, and shows toast: *"Thank-you note delivered to ${name} (${recipient})"*.
  - Rendered button state:
    ```tsx
    {isThanked ? (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Thanked ✓</span>
      </span>
    ) : isSending ? (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
        <span className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Sending...</span>
      </span>
    ) : (
      <button
        type="button"
        className="ops-text ops-above ops-thanks hover:text-emerald-500 transition-all active:scale-[0.97]"
        onClick={() => handleThankDonor(donor)}
      >
        Send thanks
      </button>
    )}
    ```
- **Missing Email Handling**:
  If the API returns `400` with `hasEmail: false`:
  - Triggers `haptics.error()`.
  - Pops an action toast:
    *"No email on file for ${donor.name}."* with action *"Update profile"* linking to `/dashboard/donors/${id}`.

---

## 3. Test-Driven Development (TDD) Strategy

1. **Backend Tests (`amana__Backend/tests/donorThankYou.test.js`)**:
   - `sendDonorThankYouEmail sends formatted appreciation email with stats & non-wrapping tier badge`.
   - `POST /api/donors/:id/thank rejects requests for nonexistent donors (404)`.
   - `POST /api/donors/:id/thank returns 400 when donor has no email on file`.
   - `POST /api/donors/:id/thank delivers thank-you email and returns 200 with delivery details`.

2. **Frontend Tests (`amana_frontend-main/src/pages/__tests__/donorThankYou.test.ts`)**:
   - Formats donor thank-you payload and detects email presence.
   - Handles morphing state transitions and button state guards.

3. **End-to-End Build & Knowledge Graph Sync**:
   - `node --test` across all test suites.
   - `npm run build` in `amana_frontend-main`.
   - `graphify update .`.
