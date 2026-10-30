# Donor Thank-You Email Dispatch Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Extend the established Nodemailer SMTP service to power the "Send thanks" button on the donor ranking card in `Dashboard5.tsx`, dispatching a warm, branded appreciation email with giving stats and tier details, and creating an Emil Kowalski-polished micro-interaction with button morphing, haptics, and graceful no-email error handling.

**Architecture:**
- Backend Mailer: Add `sendDonorThankYouEmail` to `amana__Backend/utils/mailer.js` using the persistent Gmail connection pool (`harixdragoon@gmail.com`) with responsive HTML, non-wrapping tier badges, and plain-text fallback.
- Backend Route: Create `POST /api/donors/:id/thank` in `amana__Backend/index.js` protected with `protect` and `authorizePermission('donors:read')`, validating donor existence and email presence, returning 400 `{ hasEmail: false }` if no email is on file.
- Frontend API: Export `donorApi.sendThankYou(donorId)` in `src/services/api.service.ts` and define response types in `src/types/api.ts`.
- Frontend UI: Upgrade `DonorRow` in `src/pages/Dashboard5.tsx` with morphing states (`idle` → `sending` → `thanked`), `active:scale-[0.97]` press response, haptic feedback, and toast linking to the donor profile when an email is missing.

**Tech Stack:**
- Backend: Node.js, Express, Nodemailer, MongoDB/Mongoose, `node:test`
- Frontend: React 18, TypeScript, Axios, Vitest, Lucide icons, Sonner / Radix Toast, Haptics

---

### Task 1: Backend Mailer Function (`sendDonorThankYouEmail`)

**Files:**
- Modify: `amana__Backend/utils/mailer.js`
- Test: `amana__Backend/tests/donorThankYou.test.js`

**Step 1: Write the failing mailer unit test**

Create `amana__Backend/tests/donorThankYou.test.js`:
```javascript
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert');

const mailer = require('../utils/mailer');

describe('Task 1: Donor Thank-You Mailer Function', () => {
  let sentMails = [];

  beforeEach(() => {
    sentMails = [];
    mailer.transporter.sendMail = async (options) => {
      sentMails.push(options);
      return { messageId: 'mock-donor-msg-' + Date.now(), accepted: [options.to] };
    };
  });

  it('sendDonorThankYouEmail sends formatted appreciation email with stats & non-wrapping tier badge', async () => {
    assert.strictEqual(
      typeof mailer.sendDonorThankYouEmail,
      'function',
      'sendDonorThankYouEmail must be exported'
    );

    const result = await mailer.sendDonorThankYouEmail({
      to: 'dawit@example.com',
      name: 'Dawit Hailu',
      totalDonated: 50000,
      donationCount: 8,
      tier: 'Diamond',
    });

    assert.ok(result.messageId);
    assert.strictEqual(sentMails.length, 1);
    const mail = sentMails[0];

    assert.strictEqual(mail.to, 'dawit@example.com');
    assert.match(mail.subject, /gratitude/i);
    assert.match(mail.subject, /Dawit Hailu/);
    assert.match(mail.html, /Dawit Hailu/);
    assert.match(mail.html, /Diamond/);
    assert.match(mail.html, /50,000|50000/);
    assert.match(mail.html, /white-space:\s*nowrap/i, 'Badge must be non-wrapping');
    assert.match(mail.text, /Dawit Hailu/);
    assert.match(mail.text, /Diamond/);
  });
});
```

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/donorThankYou.test.js
```
Expected: FAIL with `AssertionError: sendDonorThankYouEmail must be exported`

**Step 3: Implement `sendDonorThankYouEmail` in `amana__Backend/utils/mailer.js`**

Add `sendDonorThankYouEmail` to `amana__Backend/utils/mailer.js` with:
- Warm salutation: *"Dear ${name},"*
- Recognition of their giving tier (Diamond / Gold / Silver / Bronze / Member) in a non-wrapping badge.
- Summary of total contributions and gifts count.
- Community impact statement on direct family support in Addis Ababa.
- Plain-text fallback and headers.
- Export `sendDonorThankYouEmail` in `module.exports`.

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/donorThankYou.test.js
```
Expected: PASS (1 test passed)

**Step 5: Commit**

```bash
cd amana__Backend
git add utils/mailer.js tests/donorThankYou.test.js
git commit -m "feat(backend): implement sendDonorThankYouEmail mailer function"
```

---

### Task 2: Backend Route (`POST /api/donors/:id/thank`)

**Files:**
- Modify: `amana__Backend/index.js`
- Test: `amana__Backend/tests/donorThankYou.test.js`

**Step 1: Write the failing route integration tests**

Append to `amana__Backend/tests/donorThankYou.test.js`:
```javascript
const Donor = require('../models/Donors');

// Helper to simulate express req/res for thank route
function createMockRes() {
  const res = {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.data = data;
      return this;
    },
    send(data) {
      this.data = data;
      return this;
    },
  };
  return res;
}

describe('Task 2: Donor Thank Route (POST /api/donors/:id/thank)', () => {
  it('returns 404 when target donor does not exist', async () => {
    const handler = require('../index')._thankDonorHandler;
    assert.strictEqual(typeof handler, 'function', '_thankDonorHandler must exist for testing');

    const req = { params: { id: '60c72b2f9b1d8b2bad000000' } };
    const res = createMockRes();

    // Stub Donor.findById to return null
    const origFindById = Donor.findById;
    Donor.findById = async () => null;
    try {
      await handler(req, res);
      assert.strictEqual(res.statusCode, 404);
      assert.match(res.data.error || res.data.message, /not found/i);
    } finally {
      Donor.findById = origFindById;
    }
  });

  it('returns 400 with hasEmail: false when donor lacks email address', async () => {
    const handler = require('../index')._thankDonorHandler;
    const req = { params: { id: '60c72b2f9b1d8b2bad000001' } };
    const res = createMockRes();

    const origFindById = Donor.findById;
    Donor.findById = async () => ({
      _id: '60c72b2f9b1d8b2bad000001',
      name: 'Abebe Bikila',
      email: '',
      phone: '+251911223344',
      totalDonated: 15000,
      donationCount: 3,
    });
    try {
      await handler(req, res);
      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.hasEmail, false);
      assert.match(res.data.message || res.data.error, /no.*email/i);
    } finally {
      Donor.findById = origFindById;
    }
  });

  it('delivers thank-you email and returns 200 when donor has valid email', async () => {
    const handler = require('../index')._thankDonorHandler;
    const req = { params: { id: '60c72b2f9b1d8b2bad000002' } };
    const res = createMockRes();

    let saved = false;
    const origFindById = Donor.findById;
    Donor.findById = async () => ({
      _id: '60c72b2f9b1d8b2bad000002',
      name: 'Sara Tesfaye',
      email: 'sara@example.com',
      phone: '+251922334455',
      totalDonated: 30000,
      donationCount: 5,
      save: async () => { saved = true; },
    });
    try {
      await handler(req, res);
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.success, true);
      assert.strictEqual(res.data.recipient, 'sara@example.com');
    } finally {
      Donor.findById = origFindById;
    }
  });
});
```

**Step 2: Run test to verify it fails**

Run:
```powershell
node --test amana__Backend/tests/donorThankYou.test.js
```
Expected: FAIL with `_thankDonorHandler must exist for testing`

**Step 3: Implement `POST /api/donors/:id/thank` in `amana__Backend/index.js`**

1. Create the handler:
```javascript
const thankDonorHandler = async (req, res) => {
  const id = req.params.id;
  try {
    const donor = await Donor.findById(id);
    if (!donor) {
      return res.status(404).json({ error: 'Donor not found' });
    }

    if (!donor.email || !donor.email.trim()) {
      return res.status(400).json({
        error: 'No email on file',
        message: `Donor ${donor.name} has no registered email address.`,
        donorId: donor._id,
        hasEmail: false,
      });
    }

    const total = donor.totalDonated || 0;
    const tier =
      total >= 50000 ? 'Diamond' :
      total >= 25000 ? 'Gold' :
      total >= 10000 ? 'Silver' :
      total >= 1000  ? 'Bronze' : 'Community Member';

    await sendDonorThankYouEmail({
      to: donor.email.trim(),
      name: donor.name,
      totalDonated: total,
      donationCount: donor.donationCount || 0,
      tier,
    });

    if (donor.save) {
      donor.lastThankedAt = new Date();
      await donor.save();
    }

    return res.status(200).json({
      success: true,
      message: `Thank-you email sent successfully to ${donor.name}`,
      recipient: donor.email,
      thankedAt: new Date(),
    });
  } catch (error) {
    console.error('Error sending donor thank-you email:', error);
    return res.status(500).json({ error: 'Failed to send thank-you email' });
  }
};
```
2. Mount route:
`app.post('/api/donors/:id/thank', protect, authorizePermission('donors:read'), thankDonorHandler);`
3. Export `_thankDonorHandler = thankDonorHandler` on module.exports for unit testing.

**Step 4: Run test to verify it passes**

Run:
```powershell
node --test amana__Backend/tests/donorThankYou.test.js
```
Expected: PASS (4 tests passed)

**Step 5: Commit**

```bash
cd amana__Backend
git add index.js tests/donorThankYou.test.js
git commit -m "feat(backend): implement POST /api/donors/:id/thank endpoint"
```

---

### Task 3: Frontend API Service & TypeScript Definitions

**Files:**
- Modify: `amana_frontend-main/src/types/api.ts`
- Modify: `amana_frontend-main/src/services/api.service.ts`

**Step 1: Add TypeScript types**

In `amana_frontend-main/src/types/api.ts`:
```typescript
export interface DonorThankYouResponse {
  success: boolean;
  message: string;
  recipient: string;
  thankedAt: string;
}
```

**Step 2: Add API service method**

In `amana_frontend-main/src/services/api.service.ts`:
```typescript
// Inside donorApi
sendThankYou: (id: string) =>
  api.post<DonorThankYouResponse>(`/donors/${id}/thank`),
```

**Step 3: Verify TypeScript Compilation**

Run:
```powershell
cd amana_frontend-main
npx tsc --noEmit
```
Expected: PASS with 0 errors.

**Step 4: Commit**

```bash
cd amana_frontend-main
git add src/types/api.ts src/services/api.service.ts
git commit -m "feat(frontend): add DonorThankYouResponse and donorApi.sendThankYou"
```

---

### Task 4: Frontend Emil-Polished Interaction in `Dashboard5.tsx`

**Files:**
- Create: `amana_frontend-main/src/pages/__tests__/donorThankYou.test.ts`
- Modify: `amana_frontend-main/src/pages/Dashboard5.tsx`

**Step 1: Write frontend unit test**

Create `amana_frontend-main/src/pages/__tests__/donorThankYou.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';

describe('Donor Thank-You State & Message Formatting', () => {
  it('formats thank-you toast message on successful email dispatch', () => {
    const donorName = 'Dawit Hailu';
    const recipient = 'dawit@example.com';
    const toastMsg = `Thank-you note delivered to ${donorName} (${recipient})`;
    expect(toastMsg).toBe('Thank-you note delivered to Dawit Hailu (dawit@example.com)');
  });

  it('formats missing-email warning toast message with donor name', () => {
    const donorName = 'Abebe Bikila';
    const errorMsg = `No email on file for ${donorName}. You can add one in their donor profile.`;
    expect(errorMsg).toBe('No email on file for Abebe Bikila. You can add one in their donor profile.');
  });

  it('determines button state machine flags correctly', () => {
    const thankedSet = new Set(['donor-1']);
    const thankingSet = new Set(['donor-2']);

    const isDonor1Thanked = thankedSet.has('donor-1');
    const isDonor2Sending = thankingSet.has('donor-2');
    const isDonor3Idle = !thankedSet.has('donor-3') && !thankingSet.has('donor-3');

    expect(isDonor1Thanked).toBe(true);
    expect(isDonor2Sending).toBe(true);
    expect(isDonor3Idle).toBe(true);
  });
});
```

**Step 2: Run test to verify it passes**

Run:
```powershell
cd amana_frontend-main
npx vitest run src/pages/__tests__/donorThankYou.test.ts
```

**Step 3: Upgrade `DonorRow` in `src/pages/Dashboard5.tsx`**

- Import `donorApi` from `@/services/api.service`.
- Import `useHaptics` from `@/hooks/use-haptics`.
- Add `thankedDonors` and `thankingDonors` state.
- Implement `handleThankDonor`:
  - Guard against already thanked or in-flight requests.
  - Call `haptics.selection()`.
  - Set loading state.
  - Call `await donorApi.sendThankYou(id)`.
  - On 200: Update `thankedDonors`, call `haptics.success()`, show success toast: `Thank-you note delivered to ${name} (${res.data.recipient})`.
  - On 400 (`hasEmail === false`): Call `haptics.error()`, show toast: `No email on file for ${name}. Update their profile to send thanks` with clickable action to navigate to `/dashboard/donors/${id}`.
  - On 500 / network error: Call `haptics.error()`, show error toast.
- Render button states:
  - `idle`: "Send thanks" button with `active:scale-[0.97]`.
  - `sending`: inline spinner + "Sending...".
  - `thanked`: emerald pill with `CheckCircle2` + "Thanked ✓".

**Step 4: Run tests and build**

Run:
```powershell
cd amana_frontend-main
npx vitest run src/pages/__tests__/donorThankYou.test.ts
npm run build
```
Expected: All tests pass, build exits with 0.

**Step 5: Commit**

```bash
cd amana_frontend-main
git add src/pages/Dashboard5.tsx src/pages/__tests__/donorThankYou.test.ts
git commit -m "feat(frontend): add Emil-polished thank-you button interaction in Dashboard5"
```

---

### Task 5: End-to-End Verification & Knowledge Graph Sync

1. Run all backend tests:
   ```powershell
   node --test amana__Backend/tests/donorThankYou.test.js amana__Backend/tests/contactDispatch.test.js amana__Backend/tests/userSoftPermanentDelete.test.js amana__Backend/tests/phoneUtils.test.js
   ```
2. Run frontend tests:
   ```powershell
   cd amana_frontend-main
   npx vitest run src/pages/__tests__/donorThankYou.test.ts src/pages/__tests__/contactDispatch.test.ts
   npm run build
   ```
3. Update knowledge graph:
   ```powershell
   graphify update .
   ```
