import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("MemberProfileModal (/emil-design-eng)", () => {
  const modalCode = fs.readFileSync(
    path.resolve(__dirname, "../components/MemberProfileModal.tsx"),
    "utf-8"
  );

  it("pins header and footer around a scrollable body on both desktop Dialog and mobile Sheet so actions are never clipped", () => {
    expect(modalCode).toContain('id="member-edit-form"');
    expect(modalCode).toContain('form="member-edit-form"');
    expect(modalCode).toContain("max-h-[min(88dvh,760px)]");
    expect(modalCode).toContain("min-h-0 flex-1 overflow-y-auto overscroll-contain");
    expect(modalCode).toContain("pb-[max(0.875rem,env(safe-area-inset-bottom))]");
    expect(modalCode).toContain("<SheetHandle onClose={() => onOpenChange(false)} />");
  });

  it("stacks Full Legal Name full-width separately from Photo upload and hides native number spinners", () => {
    expect(modalCode).not.toContain("flex-col sm:flex-row gap-4 items-start sm:items-center");
    expect(modalCode).toContain("appearance-none");
    expect(modalCode).toContain('inputMode="numeric"');
    expect(modalCode).toContain("tabular-nums");
    expect(modalCode).not.toContain("autoFocus");
  });

  it("uses Emil button classes (form-btn-primary/cancel/ghost) without outline hover flashes and honors reduced motion", () => {
    expect(modalCode).not.toMatch(/variant="outline"/);
    expect(modalCode).toContain("form-btn-primary");
    expect(modalCode).toContain("form-btn-cancel");
    expect(modalCode).toContain("form-btn-ghost");
    expect(modalCode).toContain("motion-reduce:animate-none");
    expect(modalCode).toContain("touch-manipulation");
  });
});
