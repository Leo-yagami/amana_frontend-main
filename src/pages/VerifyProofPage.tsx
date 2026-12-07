import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { verifyProof, type VerifyResult } from '@/services/proof.service';
import { cn } from '@/lib/utils';

// Public page, no auth. Register it at the path your verificationBaseUrl points to:
//   <Route path="/verify/receipt/:serial" element={<VerifyProofPage />} />
// The QR / link is  https://amana.org/verify/receipt/<serial>?t=<token>

type View =
  | { kind: 'loading' }
  | { kind: 'result'; result: VerifyResult }
  | { kind: 'error'; message: string };

const TYPE_LABEL: Record<string, string> = {
  'single-receipt': 'Official tax receipt',
  'annual-statement': 'Annual contribution statement',
};

const fmtDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Africa/Addis_Ababa',
      })
    : '—';

const Emblem: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="1 1 42 42" fill="none" aria-hidden="true" className={className}>
    <path
      d="M24.828 5.828L38.172 19.172A4 4 0 0 1 38.172 24.828L24.828 38.172A4 4 0 0 1 19.172 38.172L5.828 24.828A4 4 0 0 1 5.828 19.172L19.172 5.828A4 4 0 0 1 24.828 5.828Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <circle cx="22" cy="22" r="3.75" fill="currentColor" />
  </svg>
);

const VerifyProofPage: React.FC = () => {
  const { serial = '' } = useParams<{ serial: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('t') ?? '';

  const [view, setView] = useState<View>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setView({ kind: 'loading' });
    verifyProof(serial, token, ctrl.signal)
      .then((result) => setView({ kind: 'result', result }))
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setView({
          kind: 'error',
          message: err?.code === 'network' ? err.message : "We couldn't reach the verification service.",
        });
      });
    return () => ctrl.abort();
  }, [serial, token, attempt]);

  const result = view.kind === 'result' ? view.result : null;
  const state: 'valid' | 'void' | 'invalid' | null = !result
    ? null
    : result.valid
    ? 'valid'
    : result.status === 'void' || result.status === 'superseded'
    ? 'void'
    : 'invalid';

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
        <div className="mb-6 flex items-center gap-3">
          <Emblem className="size-9 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium tracking-tight">Document verification</p>
            <p className="truncate text-xs text-muted-foreground">{result?.issuer ?? 'Amana Humanitarian Aid Foundation'}</p>
          </div>
        </div>

        <section className="rounded-2xl border border-border/40 p-6">
          {view.kind === 'loading' && (
            <div role="status" aria-live="polite" className="space-y-4">
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Checking this document…
              </div>
              <div className="space-y-2.5 animate-pulse">
                <div className="h-3 w-2/3 rounded-full bg-muted" />
                <div className="h-3 w-1/2 rounded-full bg-muted" />
                <div className="h-3 w-3/5 rounded-full bg-muted" />
              </div>
            </div>
          )}

          {view.kind === 'error' && (
            <div className="space-y-4">
              <p className="text-sm font-medium">Couldn't check this document</p>
              <p className="text-sm text-muted-foreground">{view.message}</p>
              <button
                type="button"
                onClick={() => setAttempt((a) => a + 1)}
                className="h-10 rounded-xl border border-border/40 px-4 text-sm font-medium transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
              >
                Try again
              </button>
            </div>
          )}

          {result && state && (
            <div className="space-y-5" role="status" aria-live="polite">
              <div className="flex items-start gap-3">
                {state === 'valid' && <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#0D9488]" />}
                {state === 'void' && <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" />}
                {state === 'invalid' && <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />}
                <div>
                  <h1 className="text-base font-medium tracking-tight">
                    {state === 'valid' && 'Authentic document'}
                    {state === 'void' && 'This document was voided'}
                    {state === 'invalid' && "We can't verify this document"}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {state === 'valid' && `Issued by ${result.issuer} and unchanged since it was issued.`}
                    {state === 'void' && "It's no longer valid. Ask the donor or the foundation for the current one."}
                    {state === 'invalid' &&
                      "This link doesn't match an issued document. Check the QR code or the link and try again."}
                  </p>
                </div>
              </div>

              {state !== 'invalid' && (
                <dl className="space-y-2 border-t border-border/30 pt-4 text-sm">
                  {[
                    ['Serial', result.serial, true],
                    ['Type', result.type ? TYPE_LABEL[result.type] ?? result.type : '—', false],
                    ['Tax year', result.taxYear ?? '—', false],
                    ['Issued', fmtDate(result.issuedAt), false],
                    ['Total', result.total ?? '—', true],
                  ].map(([label, value, mono]) => (
                    <div key={label as string} className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className={cn('text-right tabular-nums', mono && 'font-mono text-[13px]')}>
                        {value as string}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
        </section>

        <p className="mt-4 text-xs text-muted-foreground">
          This page confirms that the document was issued and hasn't been altered. It shows no donor
          information.
        </p>
      </div>
    </main>
  );
};

export default VerifyProofPage;
