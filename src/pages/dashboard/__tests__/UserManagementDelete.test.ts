import { describe, it, expect } from "vitest";
import type { AdminUser, AuditLogEntry } from "@/types/api";

describe("User Management Soft & Permanent Delete Logic", () => {
  const mockUsers: AdminUser[] = [
    {
      id: "u-1",
      _id: "u-1",
      email: "active@amana.org",
      fullName: "Active User",
      role: "admin",
      isActive: true,
      isDeleted: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "u-2",
      _id: "u-2",
      email: "disabled@amana.org",
      fullName: "Disabled User",
      role: "donor",
      isActive: false,
      isDeleted: false,
      createdAt: "2026-02-01T00:00:00.000Z",
      updatedAt: "2026-02-01T00:00:00.000Z",
    },
    {
      id: "u-3",
      _id: "u-3",
      email: "deleted@amana.org",
      fullName: "Deleted User",
      role: "donor",
      isActive: true,
      isDeleted: true,
      deletedAt: "2026-03-01T00:00:00.000Z",
      createdAt: "2026-02-15T00:00:00.000Z",
      updatedAt: "2026-03-01T00:00:00.000Z",
    },
  ];

  function filterUsers(users: AdminUser[], statusFilter: string, searchQuery: string = ""): AdminUser[] {
    return users.filter((user) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const nameMatch = (user.fullName || user.name || "").toLowerCase().includes(query);
        const emailMatch = (user.email || "").toLowerCase().includes(query);
        if (!nameMatch && !emailMatch) return false;
      }

      if (statusFilter === "ACTIVE") {
        if (!user.isActive || user.isDeleted) return false;
      } else if (statusFilter === "DISABLED") {
        if (user.isActive || user.isDeleted) return false;
      } else if (statusFilter === "DELETED") {
        if (!user.isDeleted) return false;
      }

      return true;
    });
  }

  it("filters correctly for ACTIVE status (excludes disabled and soft-deleted)", () => {
    const active = filterUsers(mockUsers, "ACTIVE");
    expect(active.length).toBe(1);
    expect(active[0].email).toBe("active@amana.org");
  });

  it("filters correctly for DISABLED status (excludes active and soft-deleted)", () => {
    const disabled = filterUsers(mockUsers, "DISABLED");
    expect(disabled.length).toBe(1);
    expect(disabled[0].email).toBe("disabled@amana.org");
  });

  it("filters correctly for DELETED status (isolates soft-deleted users)", () => {
    const deleted = filterUsers(mockUsers, "DELETED");
    expect(deleted.length).toBe(1);
    expect(deleted[0].email).toBe("deleted@amana.org");
    expect(deleted[0].isDeleted).toBe(true);
  });

  it("ALL status includes active, disabled, and soft-deleted users for Super Admin review", () => {
    const all = filterUsers(mockUsers, "ALL");
    expect(all.length).toBe(3);
  });
});

describe("Emil Kowalski Hold-to-Delete Progress Math", () => {
  const HOLD_DURATION_MS = 2000;

  function calculateProgress(elapsedMs: number): number {
    return Math.min(Math.max((elapsedMs / HOLD_DURATION_MS) * 100, 0), 100);
  }

  function calculateClipPath(progress: number): string {
    return `inset(0 ${100 - progress}% 0 0)`;
  }

  it("starts at 0% and inset(0 100% 0 0)", () => {
    const progress = calculateProgress(0);
    expect(progress).toBe(0);
    expect(calculateClipPath(progress)).toBe("inset(0 100% 0 0)");
  });

  it("reaches 50% progress at 1000ms", () => {
    const progress = calculateProgress(1000);
    expect(progress).toBe(50);
    expect(calculateClipPath(progress)).toBe("inset(0 50% 0 0)");
  });

  it("reaches 100% progress and full inset at 2000ms", () => {
    const progress = calculateProgress(2000);
    expect(progress).toBe(100);
    expect(calculateClipPath(progress)).toBe("inset(0 0% 0 0)");
  });

  it("clamps progress to 100% if elapsed exceeds 2000ms", () => {
    const progress = calculateProgress(2500);
    expect(progress).toBe(100);
  });

  it("formats countdown seconds smoothly with 1 decimal place", () => {
    function formatCountdown(progress: number): string {
      return `${Math.max(0, 2 - (progress / 100) * 2).toFixed(1)}s`;
    }
    expect(formatCountdown(0)).toBe("2.0s");
    expect(formatCountdown(50)).toBe("1.0s");
    expect(formatCountdown(75)).toBe("0.5s");
    expect(formatCountdown(100)).toBe("0.0s");
  });
});

describe("Hold-to-Delete Synchronous State Machine & Pointer Capture Simulation", () => {
  const HOLD_DURATION_MS = 2000;

  class HoldStateMachine {
    progress = 0;
    isHolding = false;
    hasTriggered = false;
    startTime: number | null = null;
    isPointerCaptured = false;
    onConfirmCalled = 0;

    pointerDown(time: number) {
      if (this.hasTriggered) return;
      this.isPointerCaptured = true;
      this.isHolding = true;
      this.hasTriggered = false;
      this.startTime = time;
    }

    tick(currentTime: number) {
      if (!this.startTime || this.hasTriggered) return;
      const elapsed = currentTime - this.startTime;
      this.progress = Math.min((elapsed / HOLD_DURATION_MS) * 100, 100);
      if (this.progress >= 100) {
        this.hasTriggered = true;
        this.isHolding = false;
        this.startTime = null;
        this.onConfirmCalled++;
      }
    }

    pointerLeave() {
      // If pointer is captured, leave event does not cancel
      if (this.isPointerCaptured) return;
      this.cancel();
    }

    pointerUp() {
      this.isPointerCaptured = false;
      if (this.hasTriggered) return; // Do NOT cancel if already triggered
      this.cancel();
    }

    cancel() {
      this.startTime = null;
      this.isHolding = false;
      this.progress = 0;
    }
  }

  it("does not abort on pointerleave when pointer is captured during hold", () => {
    const machine = new HoldStateMachine();
    machine.pointerDown(1000);
    machine.tick(1500); // 500ms elapsed (25%)
    expect(machine.progress).toBe(25);
    expect(machine.isHolding).toBe(true);

    // Minor finger / mouse twitch outside button boundary
    machine.pointerLeave();
    expect(machine.progress).toBe(25);
    expect(machine.isHolding).toBe(true);

    // Continue holding past 2000ms
    machine.tick(3000); // 2000ms elapsed
    expect(machine.progress).toBe(100);
    expect(machine.hasTriggered).toBe(true);
    expect(machine.onConfirmCalled).toBe(1);

    // Release after trigger
    machine.pointerUp();
    expect(machine.progress).toBe(100); // Progress preserved at 100, not wiped to 0
    expect(machine.onConfirmCalled).toBe(1);
  });

  it("cancels and resets progress to 0 if released prematurely before 2 seconds", () => {
    const machine = new HoldStateMachine();
    machine.pointerDown(1000);
    machine.tick(1800); // 800ms elapsed (40%)
    expect(machine.progress).toBe(40);
    expect(machine.hasTriggered).toBe(false);

    // Released early
    machine.pointerUp();
    expect(machine.progress).toBe(0);
    expect(machine.isHolding).toBe(false);
    expect(machine.onConfirmCalled).toBe(0);
  });

  it("resolves targetId whether user has _id or id", () => {
    const userWithUnderscore = { _id: "mongo-123", email: "test@amana.org" } as any;
    const userWithPlainId = { id: "plain-456", email: "test2@amana.org" } as any;

    const getId = (u: any) => u._id || u.id;

    expect(getId(userWithUnderscore)).toBe("mongo-123");
    expect(getId(userWithPlainId)).toBe("plain-456");
  });
});
