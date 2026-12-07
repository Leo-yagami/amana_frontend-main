import type { ExportProofPayload } from '@/types/export';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ProofType = 'single-receipt' | 'annual-statement';
export type ProofStatus = 'issued' | 'void' | 'superseded';

// What the server returns: the same shape the studio already renders, plus lifecycle fields.
export type IssuedProof = ExportProofPayload & { status: ProofStatus; hasPdf: boolean };

export type IssueInput =
  | { type: 'single-receipt'; donorId: string; donationId: string }
  | { type: 'annual-statement'; donorId: string; taxYear: string };

export interface VerifyResult {
  valid: boolean;
  status?: ProofStatus;
  serial?: string;
  type?: ProofType;
  taxYear?: string;
  issuedAt?: string;
  issuer?: string;
  total?: string;
}

export class ProofApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message?: string) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

/* ------------------------------------------------------------------ */
/* Transport                                                           */
/* ------------------------------------------------------------------ */

// Same-origin `/api` (your Vercel / Pages proxy) unless VITE_API_URL says otherwise.
// Cookies ride along because auth is the JWT cookie. Swap this for your axios instance if you prefer.
const RAW_API_URL: string =
  (((import.meta as any).env?.VITE_API_URL as string | undefined)?.trim() ?? '').replace(/\/$/, '');
const BASE: string = RAW_API_URL.endsWith('/api') ? RAW_API_URL : `${RAW_API_URL}/api`;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      ...init,
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new ProofApiError(0, 'network', 'Network error. Check your connection and try again.');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ProofApiError(res.status, body?.code ?? 'error', body?.message);
  return body as T;
}

/* ------------------------------------------------------------------ */
/* Calls                                                               */
/* ------------------------------------------------------------------ */

// Idempotent: `created: false` means a live proof for this scope already existed.
export const issueProof = (input: IssueInput) =>
  request<{ created: boolean; proof: IssuedProof }>('/proofs/issue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

export const getProof = (serial: string) =>
  request<{ proof: IssuedProof }>(`/proofs/${encodeURIComponent(serial)}`);

// Ready for when vectorPdfCompiler can hand back a Blob (see notes): stores the PDF once.
export const attachProofPdf = (serial: string, pdf: Blob) =>
  request<{ proof: IssuedProof }>(`/proofs/${encodeURIComponent(serial)}/pdf`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/pdf' },
    body: pdf,
  });

// Public, no auth needed. Always 200; read `valid`.
export const verifyProof = (serial: string, token: string, signal?: AbortSignal) =>
  request<VerifyResult>(`/verify/${encodeURIComponent(serial)}?t=${encodeURIComponent(token)}`, { signal });

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export const describeProofError = (err: unknown): string => {
  if (!(err instanceof ProofApiError)) return 'Could not issue this proof.';
  switch (err.code) {
    case 'no_donations_in_period':
      return 'There are no received donations in that tax year.';
    case 'donation_not_found':
      return "That donation isn't marked received, or isn't linked to this donor.";
    case 'donor_not_found':
      return 'The donor record could not be found.';
    case 'network':
      return err.message;
    default:
      if (err.status === 401 || err.status === 403) return "You don't have permission to issue proofs.";
      return 'Could not issue this proof. Try again.';
  }
};
