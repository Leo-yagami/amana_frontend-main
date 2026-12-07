import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Draft autosave indicator beside Cancel across forms and non-sticky modals", () => {
  const read = (relPath: string) =>
    fs.readFileSync(path.resolve(__dirname, relPath), "utf-8");

  const donorForm = read("../DonorForm.tsx");
  const familyCreateForm = read("../components/ComprehensiveFamilyForm.tsx");
  const familyEditForm = read("../components/ComprehensiveFamilyEditForm.tsx");
  const eventModal = read("../components/EventFormModal.tsx");
  const recordEventSupportModal = read("../components/RecordEventSupportModal.tsx");
  const recordSupportModal = read("../components/RecordSupportModal.tsx");
  const donationForm = read("../DonationForm.tsx");
  const unsavedChangesDialog = read("../../../components/form/UnsavedChangesDialog.tsx");

  it("keeps sticky FormActionsBar with draftStatus in DonorForm and FamilyForm subforms", () => {
    for (const code of [donorForm, familyCreateForm, familyEditForm]) {
      expect(code).toContain("<FormActionsBar");
      expect(code).toContain("isSticky");
      expect(code).toContain("draftStatus={{");
      expect(code).toContain("isDraftSaving");
      expect(code).toContain("hasDraft");
    }
  });

  it("wires non-sticky FormActionsBar with draftStatus beside Cancel in EventFormModal, RecordEventSupportModal, and RecordSupportModal", () => {
    for (const code of [eventModal, recordEventSupportModal, recordSupportModal]) {
      expect(code).toContain("<FormActionsBar");
      expect(code).toContain("isSticky={false}");
      expect(code).toContain("isSaving: isDraftSaving");
      expect(code).toContain("hasDraft");
      expect(code).toContain("lastSaved: draftTimestamp");
    }
  });

  it("applies /emil-design-eng FormActionsBar buttons in RecordSupportModal without legacy outline cancel", () => {
    expect(recordSupportModal).not.toContain('variant="outline"');
    expect(recordSupportModal).not.toContain("text-rose-300");
    expect(recordSupportModal).toContain("submitIcon={<Heart className=\"mr-2 h-4 w-4 text-current\" />}");
    expect(recordSupportModal).toContain("isDirty,");
  });

  it("clears autosaved drafts on discard across all forms and modals", () => {
    for (const code of [
      donationForm,
      donorForm,
      familyCreateForm,
      familyEditForm,
      eventModal,
      recordEventSupportModal,
      recordSupportModal,
    ]) {
      const discardMatch = code.match(/^[ \t]*onConfirmDiscard:\s*\(\)\s*=>\s*\{[\s\S]*?\}/m);
      expect(discardMatch).not.toBeNull();
      expect(discardMatch![0]).toContain("clearDraft()");
    }
  });

  it("polishes UnsavedChangesDialog with /emil-design-eng surfaces, safe-area footer, and plain buttons", () => {
    expect(unsavedChangesDialog).toContain("AlertDialogPrimitive.Cancel");
    expect(unsavedChangesDialog).toContain("AlertDialogPrimitive.Action");
    expect(unsavedChangesDialog).toContain("form-btn-cancel");
    expect(unsavedChangesDialog).toContain("form-btn-destructive");
    expect(unsavedChangesDialog).toContain("pb-[max(0.875rem,env(safe-area-inset-bottom))]");
    expect(unsavedChangesDialog).not.toContain("<AlertDialogCancel");
    expect(unsavedChangesDialog).not.toContain("<AlertDialogAction");
  });
});
