/**
 * TDD — Offline Session Guard
 *
 * Root cause: AuthContext.checkAuth() cleared localStorage auth tokens on ANY
 * error from authApi.getCurrentUser(), including pure network failures (ECONNREFUSED,
 * ERR_INTERNET_DISCONNECTED, Axios ECONNABORTED). Offline ≠ unauthenticated.
 * Only a 401 response from the server is authoritative proof of deauthentication.
 *
 * These tests assert the classifier that the fixed AuthContext must use to decide
 * whether to clear or preserve the session.
 */

import { describe, it, expect } from "vitest";
import {
  isAuthoritativeDeauth,
  isNetworkError,
  shouldClearSessionOnCheckAuthError,
} from "../offlineSessionGuard";

// ---------------------------------------------------------------------------
// 1. isAuthoritativeDeauth — only true for server-emitted 401
// ---------------------------------------------------------------------------
describe("isAuthoritativeDeauth", () => {
  it("returns true for an Axios-shaped 401 response error", () => {
    const err = { response: { status: 401 } };
    expect(isAuthoritativeDeauth(err)).toBe(true);
  });

  it("returns false for 403 (forbidden, not unauthenticated)", () => {
    expect(isAuthoritativeDeauth({ response: { status: 403 } })).toBe(false);
  });

  it("returns false for 500 (server error — session may still be valid)", () => {
    expect(isAuthoritativeDeauth({ response: { status: 500 } })).toBe(false);
  });

  it("returns false when there is no response object (network-level failure)", () => {
    expect(isAuthoritativeDeauth({ code: "ERR_NETWORK" })).toBe(false);
    expect(isAuthoritativeDeauth({ message: "Network Error" })).toBe(false);
    expect(isAuthoritativeDeauth(new Error("timeout"))).toBe(false);
    expect(isAuthoritativeDeauth(null)).toBe(false);
    expect(isAuthoritativeDeauth(undefined)).toBe(false);
  });

  it("returns false for Axios timeout (ECONNABORTED)", () => {
    expect(isAuthoritativeDeauth({ code: "ECONNABORTED", message: "timeout of 10000ms exceeded" })).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. isNetworkError — true for offline / timeout / CORS / connection refused
// ---------------------------------------------------------------------------
describe("isNetworkError", () => {
  it("returns true for ERR_NETWORK code", () => {
    expect(isNetworkError({ code: "ERR_NETWORK" })).toBe(true);
  });

  it("returns true for ECONNABORTED (Axios timeout)", () => {
    expect(isNetworkError({ code: "ECONNABORTED" })).toBe(true);
  });

  it("returns true for ERR_INTERNET_DISCONNECTED", () => {
    expect(isNetworkError({ code: "ERR_INTERNET_DISCONNECTED" })).toBe(true);
  });

  it("returns true when navigator.onLine is false (checked at call time)", () => {
    // Simulate offline via error without response (the typical shape Axios uses when offline)
    expect(isNetworkError({ message: "Network Error", response: undefined })).toBe(true);
  });

  it("returns false for errors that do have a response (server replied = online)", () => {
    expect(isNetworkError({ response: { status: 500 } })).toBe(false);
    expect(isNetworkError({ response: { status: 401 } })).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 3. shouldClearSessionOnCheckAuthError — the decision gate for AuthContext
// ---------------------------------------------------------------------------
describe("shouldClearSessionOnCheckAuthError", () => {
  it("clears session on a 401 (server says you are not authenticated)", () => {
    expect(shouldClearSessionOnCheckAuthError({ response: { status: 401 } })).toBe(true);
  });

  it("preserves session on a network error (device is offline)", () => {
    expect(shouldClearSessionOnCheckAuthError({ code: "ERR_NETWORK" })).toBe(false);
    expect(shouldClearSessionOnCheckAuthError({ code: "ECONNABORTED" })).toBe(false);
    expect(shouldClearSessionOnCheckAuthError({ message: "Network Error", response: undefined })).toBe(false);
  });

  it("preserves session on a 500 (server is broken, not the user's fault)", () => {
    expect(shouldClearSessionOnCheckAuthError({ response: { status: 500 } })).toBe(false);
  });

  it("preserves session on a 503 (server unavailable)", () => {
    expect(shouldClearSessionOnCheckAuthError({ response: { status: 503 } })).toBe(false);
  });

  it("preserves session on a 504 (gateway timeout — network issue)", () => {
    expect(shouldClearSessionOnCheckAuthError({ response: { status: 504 } })).toBe(false);
  });

  it("preserves session on generic JS Error (unexpected throw, not a server reply)", () => {
    expect(shouldClearSessionOnCheckAuthError(new Error("unexpected"))).toBe(false);
  });
});
