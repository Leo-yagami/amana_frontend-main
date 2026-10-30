# Contact Form Email Dispatch via Nodemailer — Design Document

Date: 2026-10-30  
Status: Approved  

---

## 1. Overview & Problem Statement

In [`Contact.tsx`](file:///c:/Users/Leo/Desktop/amana_frontend-main/amana_frontend-main/src/pages/Contact.tsx), the contact form submission handler currently runs a mock `setTimeout` and does not transmit inquiries to the organization.

The objective is to connect this form to the backend email infrastructure using our existing pooled Gmail SMTP transporter configured via Nodemailer (`harixdragoon@gmail.com`). 

When a visitor submits an inquiry:
1. **Admin Dispatch Notification**: An email containing the complete submission details (Full Name, Email, Phone, Sub-City/Woreda, Dispatch Classification, and Detailed Message) is sent to `process.env.CONTACT_EMAIL || process.env.SMTP_USER` (`harixdragoon@gmail.com`) with `replyTo` set directly to the visitor's email address so the administration team can reply immediately.
2. **Visitor Auto-Reply**: An automated branded confirmation email is sent back to the visitor acknowledging receipt, providing their unique tracking reference code (`DISP-XXXXXX`), and stating response time expectations (within 4 business hours).
3. **Frontend Feedback**: The form displays real-time loading feedback, error handling with toasts, and renders the server-issued reference code upon successful transmission.

---

## 2. Architecture & Component Design

### 2.1 Backend Architecture (`amana__Backend`)

#### `utils/mailer.js`
Reuses the active Gmail connection pool (`transporter`) and exports two dedicated functions:

1. **`sendContactDispatchEmail({ name, email, phone, subcity, subject, message, referenceCode })`**:
   - `to`: `process.env.CONTACT_EMAIL || process.env.SMTP_USER` (`harixdragoon@gmail.com`)
   - `replyTo`: `email` (visitor's email)
   - `subject`: `[Amana Dispatch ${referenceCode}] ${subject} - ${name}`
   - `html`: High-contrast, responsive HTML email table detailing:
     - Reference Code Badge
     - Dispatch Classification
     - Sender Full Name & Direct Phone
     - Sender Email (clickable `mailto:`)
     - Target Sub-City / Woreda
     - Monograph / Message details
     - Timestamp in East Africa Time (EAT, UTC+3)

2. **`sendContactAutoReplyEmail({ to, name, referenceCode, subject })`**:
   - `to`: `to` (visitor)
   - `subject`: `Dispatch Received [${referenceCode}] - Amana Direct Aid`
   - `html`: Branded confirmation letter confirming registration into the field coordination queue, providing the direct emergency hotline (`+251 911 234 567`) for acute life-safety emergencies.

#### `routes/contact.js` & `index.js`
- **Route**: `POST /api/contact`
- **Controller**:
  1. Validates required fields: `name` (min 2 chars), `email` (valid email regex), `phone` (non-empty), `message` (min 5 chars).
  2. Generates unique 6-digit reference code: `DISP-${Math.floor(100000 + Math.random() * 900000)}`.
  3. Sends admin notification via `sendContactDispatchEmail`.
  4. Asynchronously sends visitor auto-reply via `sendContactAutoReplyEmail` (wrapped in try/catch so typos in visitor email don't abort successful delivery to admin).
  5. Responds with `200 OK`:
     ```json
     {
       "success": true,
       "referenceCode": "DISP-847291",
       "message": "Dispatch transmitted successfully"
     }
     ```

---

## 3. Frontend Architecture (`amana_frontend-main`)

### 3.1 Type Definitions & API Client
- **`src/types/api.ts`**:
  - `ContactDispatchPayload`: `{ name, email, phone, subcity, subject, message }`
  - `ContactDispatchResponse`: `{ success: boolean, referenceCode: string, message: string }`
- **`src/services/api.service.ts`**:
  - `contactApi.sendDispatch(payload)` calling `POST /contact`.

### 3.2 Form Experience in `src/pages/Contact.tsx`
- Replace mock `setTimeout` with `contactApi.sendDispatch`.
- Store returned `referenceCode` in component state.
- Display server reference code in the success banner: `Reference: ${referenceCode} · Verified Channel`.
- Add comprehensive error handling using `useToast` (`variant: "destructive"`) and tactile haptics (`haptics.error()` / `haptics.success()`).
- Provide seamless reset when clicking "Send Another Dispatch".

---

## 4. Verification & Testing Strategy

1. **Backend Tests (`amana__Backend/tests/contactDispatch.test.js`)**:
   - Input validation (missing name, invalid email, empty message).
   - Admin email dispatch with correct recipient, `replyTo`, and HTML content.
   - Visitor auto-reply delivery and reference code generation format (`/^DISP-\d{6}$/`).
   - Resilient error handling when visitor email delivery fails.
2. **Frontend Tests (`src/pages/__tests__/contactDispatch.test.ts`)**:
   - Payload formation and human-readable subject label resolution.
3. **Production Build**:
   - Verify `npm run build` exits with code 0.
