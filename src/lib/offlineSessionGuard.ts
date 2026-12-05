/**
 * offlineSessionGuard.ts
 *
 * Classifies errors from authApi.getCurrentUser() so AuthContext.checkAuth()
 * can distinguish a true server-side deauthentication (401) from a transient
 * network failure (offline, timeout, 5xx) that should NOT destroy the local
 * auth session.
 *
 * Rule: only a 401 response from the server proves the token is invalid.
 * Any other failure — including total connectivity loss — means we cannot
 * determine auth state, so we preserve what we know and let the user continue.
 */

/** Axios-shaped error with an HTTP response */
interface ResponseError {
  response?: { status: number };
  code?: string;
  message?: string;
}

/**
 * Returns true only when the server replied with 401 Unauthorized.
 * This is the single authoritative signal that the token is invalid.
 */
export function isAuthoritativeDeauth(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as ResponseError;
  return e.response?.status === 401;
}

/**
 * Returns true for errors where the client never received a response —
 * i.e. the network was unavailable, the connection timed out, or the
 * request was aborted before the server replied.
 *
 * Axios sets `code` for these cases; we also check for the absence of
 * `response` (no server reply at all) as a fallback, since custom fetch
 * wrappers may not set the code.
 */
export function isNetworkError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as ResponseError;

  // No response from the server at all → definitely a network-level failure
  if (e.response === undefined || e.response === null) {
    // A plain JS Error that happened to have no response (e.g. JSON parse failure)
    // should NOT be treated as a network error — only Axios-shaped objects with
    // a recognisable offline code or a bare "Network Error" message qualify.
    if (e.code) {
      const offlineCodes = [
        "ERR_NETWORK",
        "ECONNABORTED",    // Axios timeout
        "ECONNREFUSED",
        "ECONNRESET",
        "ERR_INTERNET_DISCONNECTED",
        "ERR_NAME_NOT_RESOLVED",
        "ERR_ADDRESS_UNREACHABLE",
        "ETIMEDOUT",
      ];
      if (offlineCodes.includes(e.code)) return true;
    }
    // Axios also sets message = "Network Error" for offline requests
    if (typeof e.message === "string" && e.message.toLowerCase().includes("network error")) {
      return true;
    }
  }

  return false;
}

/**
 * Decision gate for AuthContext.checkAuth().
 *
 * @returns true  — the session should be cleared (server confirmed token invalid)
 * @returns false — the session should be preserved (network failure, server error, or unknown)
 */
export function shouldClearSessionOnCheckAuthError(error: unknown): boolean {
  return isAuthoritativeDeauth(error);
}
