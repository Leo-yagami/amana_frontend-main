import { useState, useEffect, useRef, useCallback, useMemo } from "react";

interface UseFormDraftOptions<T> {
  key: string;
  data: T;
  enabled?: boolean;
  isDirty?: boolean;
  debounceMs?: number;
  onRestore?: (restoredData: T) => void;
}

interface UseFormDraftReturn<T> {
  hasDraft: boolean;
  showRestoreBanner: boolean;
  draftTimestamp: Date | null;
  restoreDraft: () => T | null;
  dismissRestoreBanner: () => void;
  clearDraft: () => void;
  saveDraftNow: () => void;
  isSaving: boolean;
  lastSaved: Date | null;
}

function isValueEmpty(val: unknown): boolean {
  if (val === undefined || val === null || val === "") return true;
  if (typeof val === "boolean") return false;
  if (typeof val === "number") return false;
  if (Array.isArray(val)) {
    return val.length === 0 || val.every(isValueEmpty);
  }
  if (typeof val === "object") {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return true;
    return entries.every(([key, v]) => {
      // Default initial form values that should NOT count as dirty/filled
      if (key === "urgencyLevel" && (v === "medium" || v === "")) return true;
      if (key === "beneficiaryType" && (v === "child" || v === "")) return true;
      if (key === "orphanType" && (v === "none" || v === "")) return true;
      if (key === "isOrphan" && v === false) return true;
      if (key === "isFamilyHead" && v === false) return true;
      if (key === "donorType" && (v === "Individual" || v === "")) return true;
      if (key === "currency" && (v === "ETB" || v === "")) return true;
      if (key === "donationType" && (v === "monetary" || v === "")) return true;
      if (key === "status" && (v === "received" || v === "draft" || v === "")) return true;
      return isValueEmpty(v);
    });
  }
  return false;
}

export function useFormDraft<T>({
  key,
  data,
  enabled = true,
  isDirty,
  debounceMs = 600,
  onRestore,
}: UseFormDraftOptions<T>): UseFormDraftReturn<T> {
  const [hasDraft, setHasDraft] = useState(false);
  const [showRestoreBanner, setShowRestoreBanner] = useState(false);
  const [draftTimestamp, setDraftTimestamp] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // ── Stable refs to track lifecycle & prevent infinite render/save loops ──
  const mountCheckDone = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const explicitlyClearedRef = useRef(false);
  const lastSavedSerializedRef = useRef<string>("");
  const dataRef = useRef(data);
  const isDirtyRef = useRef(isDirty);
  const onRestoreRef = useRef(onRestore);

  // Keep refs in sync
  dataRef.current = data;
  isDirtyRef.current = isDirty;
  onRestoreRef.current = onRestore;

  const storageKey = `amana_form_draft_${key}`;

  // Serialize data to a string primitive for value-based change detection.
  // Passing object literals directly into useEffect dependencies causes
  // continuous re-execution on every render because { a } !== { a }.
  const serializedData = useMemo(() => {
    try {
      return JSON.stringify(data);
    } catch {
      return "";
    }
  }, [data]);

  // ─── 1. CHECK FOR EXISTING DRAFT ON MOUNT (runs once per storageKey) ───
  useEffect(() => {
    if (typeof window === "undefined" || !enabled) return;

    if (mountCheckDone.current) return;
    mountCheckDone.current = true;

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.data && !isValueEmpty(parsed.data)) {
          setHasDraft(true);
          const ts = parsed.timestamp ? new Date(parsed.timestamp) : new Date();
          setDraftTimestamp(ts);
          setShowRestoreBanner(true);
          lastSavedSerializedRef.current = JSON.stringify(parsed.data);
        } else {
          // Stale/empty draft — clean up
          localStorage.removeItem(storageKey);
        }
      }
    } catch (e) {
      console.warn("[useFormDraft] Failed to read draft:", e);
    }
  }, [storageKey, enabled]);

  // ─── 2. DEBOUNCED AUTO-SAVE (only triggers when serializedData ACTUALLY changes) ───
  useEffect(() => {
    if (typeof window === "undefined" || !enabled || !mountCheckDone.current) return;

    const shouldSave = isDirty !== undefined ? isDirty : !isValueEmpty(dataRef.current);
    if (!shouldSave) return;

    // CRITICAL: Do not save if serialized content has NOT changed from what is currently saved!
    // This stops the infinite loop where saving causes a state update, which re-renders the component,
    // which triggers another save.
    if (serializedData === lastSavedSerializedRef.current) {
      return;
    }

    explicitlyClearedRef.current = false;
    setIsSaving(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      try {
        const now = new Date();
        localStorage.setItem(
          storageKey,
          JSON.stringify({ data: dataRef.current, timestamp: now.toISOString() })
        );
        lastSavedSerializedRef.current = serializedData;
        setHasDraft(true);
        setDraftTimestamp(now);
      } catch (err) {
        console.warn("[useFormDraft] Failed to save draft:", err);
      } finally {
        setIsSaving(false);
      }
    }, debounceMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [serializedData, storageKey, enabled, isDirty, debounceMs]);

  // ─── 3. FLUSH ON UNMOUNT ───
  useEffect(() => {
    return () => {
      if (typeof window === "undefined") return;
      if (explicitlyClearedRef.current) return;

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const shouldSave =
        isDirtyRef.current !== undefined
          ? isDirtyRef.current
          : !isValueEmpty(dataRef.current);

      if (shouldSave) {
        try {
          const currentSerialized = JSON.stringify(dataRef.current);
          if (currentSerialized !== lastSavedSerializedRef.current) {
            localStorage.setItem(
              storageKey,
              JSON.stringify({
                data: dataRef.current,
                timestamp: new Date().toISOString(),
              })
            );
          }
        } catch (e) {
          console.warn("[useFormDraft] Failed to flush draft on unmount:", e);
        }
      }
    };
  }, [storageKey]);

  // ─── RESTORE DRAFT ───
  const restoreDraft = useCallback((): T | null => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.data) {
        lastSavedSerializedRef.current = JSON.stringify(parsed.data);
        onRestoreRef.current?.(parsed.data);
        setShowRestoreBanner(false);
        setHasDraft(true);
        if (parsed.timestamp) setDraftTimestamp(new Date(parsed.timestamp));
        return parsed.data as T;
      }
    } catch (err) {
      console.warn("[useFormDraft] Failed to restore draft:", err);
    }
    return null;
  }, [storageKey]);

  // ─── DISMISS BANNER ───
  const dismissRestoreBanner = useCallback(() => {
    setShowRestoreBanner(false);
  }, []);

  // ─── CLEAR DRAFT ───
  const clearDraft = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      explicitlyClearedRef.current = true;
      lastSavedSerializedRef.current = "";
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      localStorage.removeItem(storageKey);
      setHasDraft(false);
      setShowRestoreBanner(false);
      setDraftTimestamp(null);
      setIsSaving(false);
    } catch (err) {
      console.warn("[useFormDraft] Failed to clear draft:", err);
    }
  }, [storageKey]);

  // ─── FORCE SAVE NOW (Synchronous / Immediate) ───
  const saveDraftNow = useCallback(() => {
    if (typeof window === "undefined" || !enabled) return;
    const shouldSave =
      isDirtyRef.current !== undefined
        ? isDirtyRef.current
        : !isValueEmpty(dataRef.current);
    if (!shouldSave) return;

    try {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      const now = new Date();
      localStorage.setItem(
        storageKey,
        JSON.stringify({ data: dataRef.current, timestamp: now.toISOString() })
      );
      lastSavedSerializedRef.current = JSON.stringify(dataRef.current);
      setHasDraft(true);
      setDraftTimestamp(now);
    } catch (err) {
      console.warn("[useFormDraft] Failed to force save draft:", err);
    }
  }, [storageKey, enabled]);

  return {
    hasDraft,
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    dismissRestoreBanner,
    clearDraft,
    saveDraftNow,
    isSaving,
    lastSaved: draftTimestamp,
  };
}
