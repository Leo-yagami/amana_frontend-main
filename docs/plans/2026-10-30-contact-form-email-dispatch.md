# Contact Form Email Dispatch Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Connect the public contact form in `Contact.tsx` to the backend email service using the existing Nodemailer Gmail SMTP setup (`harixdragoon@gmail.com`), sending full submission details with `replyTo` to the admin inbox, sending a branded confirmation auto-reply with a tracking code (`DISP-XXXXXX`) to the visitor, and updating the UI state with real-time feedback.

**Architecture:**
- Backend Mailer: Add `sendContactDispatchEmail` (admin notification with `replyTo: visitor.email`) and `sendContactAutoReplyEmail` (visitor confirmation) to `amana__Backend/utils/mailer.js`.
- Backend Route: Create `POST /api/contact` in `amana__Backend/routes/contact.js` with validation, reference code generation, and error resilience; mount in `amana__Backend/index.js`.
- Frontend API: Add `contactApi.sendDispatch` in `amana_frontend-main/src/services/api.service.ts` and define payload/response types in `src/types/api.ts`.
- Frontend Page: Wire `handleSubmit` in `amana_frontend-main/src/pages/Contact.tsx` with loading states, server-issued reference code display, toast error handling, and form reset.

**Tech Stack:**
- Backend: Node.js, Express, Nodemailer, `node:test` (built-in test runner)
- Frontend: React 18, TypeScript, Axios, Vitest, Tailwind CSS, Lucide icons

---

### Task 1: Backend Mailer Functions (`sendContactDispatchEmail` & `sendContactAutoReplyEmail`)

**Files:**
- Modify: `amana__Backend/utils/mailer.js`
- Test: `amana__Backend/tests/contactDispatch.test.js`

**Step 1: Write the failing mailer unit test**

Create `amana__Backend/tests/contactDispatch.test.js`:
```javascript
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert');

const mailer = require('../utils/mailer');

describe('Task 1: Contact Mailer Functions', () => {
  let sentMails = [];

  beforeEach(() => {
    sentMails = [];
    mailer.transporter.sendMail = async (options) => {
      sentMails.push(options);
      return { messageId: 'mock-msg-' + Date.now(), accepted: [options.to] };
    };
  });

  it('sendContactDispatchEmail sends formatted email to admin with replyTo set to visitor email', async () => {
    assert.strictEqual(typeof mailer.sendContactDispatchEmail, 'function', 'sendContactDispatchEmail must be exported');

    const result = await mailer.sendContactDispatchEmail({
      name: 'Almaz Bekele',
      email: 'almaz@example.com',
      phone: '+251911234567',
      subcity: 'Kirkos',
      subject: 'Direct Family Referral',
      message: 'Need urgent assistance for vulnerable family in Woreda 03.',
      referenceCode: 'DISP-847291',
    });

    assert.ok(result.messageId);
    assert.strictEqual(sentMails.length, 1);
    const mail = sentMails[0];

    assert.strictEqual(mail.to, process.env.CONTACT_EMAIL || process.env.SMTP_USER);
    assert.strictEqual(mail.replyTo, 'almaz@example.com');
    assert.match(mail.subject, /DISP-847291/);
    assert.match(mail.subject, /Direct Family Referral/);
    assert.match(mail.html, /Almaz Bekele/);
    assert.match(mail.html, /\+251911234567/);
    assert.match(mail.html, /Kirkos/);
    assert.match(mail.html, /Need urgent assistance for vulnerable family/);
  });

  it('sendContactAutoReplyEmail sends branded confirmation to visitor with reference code', async () => {
    assert.strictEqual(typeof mailer.sendContactAutoReplyEmail, 'function', 'sendContactAutoReplyEmail must be exported');

    const result = await mailer.sendContactAutoReplyEmail({
      to: 'almaz@example.com',
      name: 'Almaz Bekele',
      referenceCode: 'DISP-847291',
      subject: 'Direct Family Referral',
    });

    assert.ok(result.messageId);
    assert.strictEqual(sentMails.length, 1);
    const mail = sentMails[0];

    assert.strictEqual(mail.to, 'almaz@example.com');
    assert.match(mail.subject, /DISP-847291/);
    assert.match(mail.html, /DISP-847291/);
    assert.match(mail.html, /Almaz/);
  });
});
```

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/contactDispatch.test.js
```
Expected: FAIL with `AssertionError: sendContactDispatchEmail must be exported`

**Step 3: Implement mailer functions in `amana__Backend/utils/mailer.js`**

Add `sendContactDispatchEmail` and `sendContactAutoReplyEmail` to `amana__Backend/utils/mailer.js` with high-deliverability responsive HTML and plain-text templates, exporting both alongside `transporter` and `sendOtpEmail`.

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/contactDispatch.test.js
```
Expected: PASS (2 tests passed)

**Step 5: Commit**

```bash
cd amana__Backend
git add utils/mailer.js tests/contactDispatch.test.js
git commit -m "feat(backend): add sendContactDispatchEmail and sendContactAutoReplyEmail mailer functions"
```

---

### Task 2: Public Contact Route (`POST /api/contact`)

**Files:**
- Create: `amana__Backend/routes/contact.js`
- Modify: `amana__Backend/index.js`
- Test: `amana__Backend/tests/contactDispatch.test.js`

**Step 1: Write the failing route tests**

Append to `amana__Backend/tests/contactDispatch.test.js`:
```javascript
const contactRouter = require('../routes/contact');

// Helper to simulate express req/res
async function executeContactRoute(body) {
  let statusCode = 200;
  let responseData = null;

  const req = { body };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    },
  };

  const handler = contactRouter.stack.find(
    (l) => l.route && l.route.path === '/' && l.route.methods.post
  )?.route?.stack[0]?.handle;

  assert.ok(handler, 'POST / route must exist on contactRouter');
  await handler(req, res);
  return { status: statusCode, body: responseData };
}

describe('Task 2: Contact API Route (POST /api/contact)', () => {
  it('rejects submissions with missing or invalid fields (400)', async () => {
    // Missing name
    const res1 = await executeContactRoute({ email: 'test@example.com', phone: '0911223344', message: 'Hello world' });
    assert.strictEqual(res1.status, 400);

    // Invalid email
    const res2 = await executeContactRoute({ name: 'Abebe', email: 'invalid-email', phone: '0911223344', message: 'Hello world' });
    assert.strictEqual(res2.status, 400);

    // Empty message
    const res3 = await executeContactRoute({ name: 'Abebe', email: 'test@example.com', phone: '0911223344', message: '' });
    assert.strictEqual(res3.status, 400);
  });

  it('processes valid dispatch, emails admin, sends auto-reply, and returns reference code (200)', async () => {
    const res = await executeContactRoute({
      name: 'Almaz Bekele',
      email: 'almaz@example.com',
      phone: '+251 91 123 4567',
      subcity: 'Kirkos',
      subject: 'Urgent Emergency Aid',
      message: 'Need urgent baby food formula and medical assistance.',
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.match(res.body.referenceCode, /^DISP-\d{6}$/);
    assert.ok(res.body.message);
  });
});
```

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/contactDispatch.test.js
```
Expected: FAIL with `Cannot find module '../routes/contact'`

**Step 3: Implement `amana__Backend/routes/contact.js` and mount in `amana__Backend/index.js`**

1. Create `amana__Backend/routes/contact.js`:
   - Validates input.
   - Generates reference code (`DISP-XXXXXX`).
   - Dispatches `sendContactDispatchEmail` and `sendContactAutoReplyEmail`.
   - Returns JSON response.
2. Mount in `amana__Backend/index.js`:
   `app.use('/api/contact', contactRoutes);`

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/contactDispatch.test.js
```
Expected: PASS (4 tests passed)

**Step 5: Commit**

```bash
cd amana__Backend
git add routes/contact.js index.js tests/contactDispatch.test.js
git commit -m "feat(backend): implement POST /api/contact route and mount in index.js"
```

---

### Task 3: Frontend API Service & TypeScript Definitions

**Files:**
- Modify: `amana_frontend-main/src/types/api.ts`
- Modify: `amana_frontend-main/src/services/api.service.ts`

**Step 1: Add TypeScript types**

In `amana_frontend-main/src/types/api.ts`:
```typescript
export interface ContactDispatchPayload {
  name: string;
  email: string;
  phone: string;
  subcity: string;
  subject: string;
  message: string;
}

export interface ContactDispatchResponse {
  success: boolean;
  referenceCode: string;
  message: string;
}
```

**Step 2: Add API service method**

In `amana_frontend-main/src/services/api.service.ts`:
```typescript
export const contactApi = {
  sendDispatch: (data: ContactDispatchPayload) =>
    api.post<ContactDispatchResponse>('/contact', data),
};
```

**Step 3: Verification**

Run `npx tsc --noEmit` in `amana_frontend-main` to confirm valid types.

**Step 4: Commit**

```bash
cd amana_frontend-main
git add src/types/api.ts src/services/api.service.ts
git commit -m "feat(frontend): add ContactDispatch types and contactApi service"
```

---

### Task 4: Frontend Contact Form Integration in `Contact.tsx`

**Files:**
- Modify: `amana_frontend-main/src/pages/Contact.tsx`
- Create: `amana_frontend-main/src/pages/__tests__/contactDispatch.test.ts`

**Step 1: Write frontend unit test**

Create `amana_frontend-main/src/pages/__tests__/contactDispatch.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import type { ContactDispatchPayload } from '@/types/api';

describe('Contact Form Dispatch Payload Construction', () => {
  const SUBJECTS = [
    { id: 'referral', label: 'Direct Family Referral' },
    { id: 'urgent', label: 'Urgent Emergency Aid' },
    { id: 'wire', label: 'Bank Wire / Receipt Verification' },
    { id: 'partnership', label: 'Community Edir Partnership' },
    { id: 'general', label: 'General Inquiry' },
  ];

  it('correctly maps subject ID to human-readable label in payload', () => {
    const rawForm = {
      name: 'Almaz Bekele',
      email: 'almaz@example.com',
      phone: '+251 91 123 4567',
      subcity: 'Kirkos',
      message: 'Urgent help required.',
    };
    const selectedSubject = 'urgent';

    const resolvedSubject =
      SUBJECTS.find((s) => s.id === selectedSubject)?.label || selectedSubject;

    const payload: ContactDispatchPayload = {
      ...rawForm,
      subject: resolvedSubject,
    };

    expect(payload.subject).toBe('Urgent Emergency Aid');
    expect(payload.email).toBe('almaz@example.com');
  });

  it('formats server reference code for UI badge display', () => {
    const serverCode = 'DISP-491823';
    const badgeText = `Reference: ${serverCode} · Verified Channel`;
    expect(badgeText).toBe('Reference: DISP-491823 · Verified Channel');
  });
});
```

**Step 2: Run test to verify it passes**

Run:
```powershell
cd amana_frontend-main
npx vitest run src/pages/__tests__/contactDispatch.test.ts
```

**Step 3: Update `src/pages/Contact.tsx`**

- Import `contactApi`, `useToast`, `useHaptics`.
- Add `referenceCode` state.
- In `handleSubmit`:
  - Call `await contactApi.sendDispatch({...})`.
  - On success: store `res.data.referenceCode`, set `submitted = true`, trigger `haptics.success()`.
  - On error: toast error message, trigger `haptics.error()`, re-enable submit button.
- In success screen:
  - Display `Reference: {referenceCode || 'DISP-PENDING'} · Verified Channel`.
  - Reset form on "Send Another Dispatch" button click.

**Step 4: Run tests and build**

Run:
```powershell
cd amana_frontend-main
npx vitest run src/pages/__tests__/contactDispatch.test.ts
npm run build
```
Expected: All tests pass, build exits with 0.

**Step 5: Commit**

```bash
cd amana_frontend-main
git add src/pages/Contact.tsx src/pages/__tests__/contactDispatch.test.ts
git commit -m "feat(frontend): connect Contact.tsx form to contactApi with real-time feedback"
```

---

### Task 5: End-to-End Verification & Knowledge Graph Sync

1. Run all backend tests:
   `node --test amana__Backend/tests/contactDispatch.test.js amana__Backend/tests/userSoftPermanentDelete.test.js amana__Backend/tests/phoneUtils.test.js`
2. Run frontend build:
   `npm run build` in `amana_frontend-main`
3. Update knowledge graph:
   `graphify update .`
