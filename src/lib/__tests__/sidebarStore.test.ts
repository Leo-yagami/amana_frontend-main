import { describe, it, expect } from "vitest";
import { mobileSidebarStore, sidebarCollapsedStore } from "../sidebarStore";

describe("mobileSidebarStore", () => {
  it("defaults to false", () => {
    expect(mobileSidebarStore.getSnapshot()).toBe(false);
  });

  it("updates state and notifies subscribers on setOpen", () => {
    let notifiedValue: boolean | null = null;
    const unsubscribe = mobileSidebarStore.subscribe(() => {
      notifiedValue = mobileSidebarStore.getSnapshot();
    });

    mobileSidebarStore.setOpen(true);
    expect(mobileSidebarStore.getSnapshot()).toBe(true);
    expect(notifiedValue).toBe(true);

    mobileSidebarStore.setOpen(false);
    expect(mobileSidebarStore.getSnapshot()).toBe(false);
    expect(notifiedValue).toBe(false);

    unsubscribe();
  });
});
