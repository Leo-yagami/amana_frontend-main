import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Families2 Mobile Bulk Dock Dismissal & /emil-design-eng Polish", () => {
  const families2Code = fs.readFileSync(
    path.resolve(__dirname, "../Families2.tsx"),
    "utf-8"
  );

  it("hides bulk dock whenever a verification, batch wizard, pending, filter, or add/import modal is open and snapshots batch families", () => {
    expect(families2Code).toContain("const [batchWizardFamilies, setBatchWizardFamilies] = useState<Family[]>([]);");
    expect(families2Code).toContain("<BatchVerificationWizardModal");
    expect(families2Code).toContain("families={batchWizardFamilies}");

    expect(families2Code).toContain("verifyDialogOpen");
    expect(families2Code).toContain("batchWizardOpen");
    expect(families2Code).toContain("!hasBlockingModalOpen");

    // Verify, Pending, and Export dismiss the dock immediately when an action is picked
    const handleDockVerifyStart = families2Code.indexOf("const handleDockVerify = useCallback");
    const handleDockVerifyEnd = families2Code.indexOf("const handleBulkStatusUpdate", handleDockVerifyStart);
    expect(handleDockVerifyStart).toBeGreaterThan(-1);
    expect(handleDockVerifyEnd).toBeGreaterThan(handleDockVerifyStart);
    const verifyBlock = families2Code.slice(handleDockVerifyStart, handleDockVerifyEnd);
    expect(verifyBlock).toContain("clearBulkSelection()");
    expect(verifyBlock).toContain("setBatchWizardFamilies(selectedFamilies)");

    const exportStart = families2Code.indexOf("const handleExportExcel = async");
    const exportEnd = families2Code.indexOf("const handleExportCSV", exportStart);
    const exportBlock = families2Code.slice(exportStart, exportEnd);
    expect(exportBlock).toContain("clearBulkSelection()");
  });

  it("dismisses mobile bulk dock on outside tap without interfering with scroll drags, card multi-select, or close button", () => {
    expect(families2Code).toContain("window.addEventListener(\"pointerdown\", onPointerDown, true)");
    expect(families2Code).toContain("window.addEventListener(\"pointerup\", onPointerUp, true)");
    expect(families2Code).toContain("target.closest(\"[data-bulk-select-control]\")");
    expect(families2Code).toContain("selectionMode && target.closest(\".family-row\")");
    // Keeps explicit X close button on mobile dock as an option
    const dockStart = families2Code.indexOf("{isBulkDockMounted && (");
    const dockEnd = families2Code.indexOf("DESKTOP RIGHT-CLICK CONTEXT DOCK", dockStart);
    const dockSection = families2Code.slice(dockStart, dockEnd);
    expect(dockSection).toContain('aria-label="Clear selection"');
    expect(dockSection).toContain("onClick={clearBulkSelection}");
  });

  it("opens the family support form from the action list and context dock", () => {
    expect(families2Code).toContain('import RecordSupportModal from "./components/RecordSupportModal";');
    expect(families2Code).toContain("const [supportFamily, setSupportFamily] = useState<Family | null>(null);");

    const actionsStart = families2Code.lastIndexOf("const buildActions = useCallback");
    const actionsEnd = families2Code.indexOf("const incomplete =", actionsStart);
    const actionsBlock = families2Code.slice(actionsStart, actionsEnd);
    expect(actionsBlock).toContain("run: () => handleAddSupport(family)");

    const contextDockStart = families2Code.lastIndexOf("{isContextDockMounted && displayContextFamily && (");
    const contextDockEnd = families2Code.indexOf("TOUCH LONG-PRESS ACTION SHEET", contextDockStart);
    const contextDockSection = families2Code.slice(contextDockStart, contextDockEnd);
    expect(contextDockSection).toContain("onClick={() => handleAddSupport(displayContextFamily)}");

    expect(families2Code).toContain("<RecordSupportModal");
    expect(families2Code).toContain('targetType="family"');
    expect(families2Code).toContain("targetId={supportFamily._id}");
    expect(families2Code).toContain("targetName={supportFamily.familyName}");
  });

  it("layers bulk dock below modals/sheets (z-[44]) and uses Emil-crisp <= 300ms ease-out enter/exit without back.out overshoot or outline flash", () => {
    const dockAnimStart = families2Code.indexOf("/* ── Bulk dock entrance & reverse exit");
    const dockAnimEnd = families2Code.indexOf("/* ── Right-click context dock", dockAnimStart);
    const dockAnimBlock = families2Code.slice(dockAnimStart, dockAnimEnd);

    expect(dockAnimBlock).not.toContain("back.out");
    expect(dockAnimBlock).not.toContain("power2.in");
    expect(dockAnimBlock).toContain('ease: "power3.out"');
    expect(dockAnimBlock).toContain("duration: 0.24");
    expect(dockAnimBlock).toContain("duration: 0.16");
    expect(dockAnimBlock).toContain("showBulkDockRef.current");

    const dockStart = families2Code.indexOf("{isBulkDockMounted && (");
    const dockEnd = families2Code.indexOf("DESKTOP RIGHT-CLICK CONTEXT DOCK", dockStart);
    const dockSection = families2Code.slice(dockStart, dockEnd);

    expect(dockSection).toContain("z-[44]");
    expect(dockSection).not.toContain("z-[100]");
    expect(dockSection).toContain("[@media(hover:hover)_and_(pointer:fine)]");
    expect(dockSection).toContain("active:scale-[0.97]");
    expect(dockSection).not.toContain('variant="outline"');
  });
});
