import * as XLSX from "xlsx";
import type { Family } from "@/types/api";

export const EXPORT_FAMILY_HEADERS = [
  "Family Key",
  "Family Name",
  "Phone Number",
  "Secondary Phone",
  "Family Head",
  "Urgency Level",
  "Registration Status",
  "Registration Type",
  "Housing Status",
  "Monthly Rent (ETB)",
  "Sub-city",
  "Woreda",
  "Landmark",
  "Zone",
  "Block",
  "House No",
  "Local Mosque",
  "Family Classification",
  "Address",
  "Description",
  "Notes",
] as const;

export const EXPORT_MEMBER_HEADERS = [
  "Family Key",
  "Full Name",
  "Gender",
  "Age",
  "Age Group",
  "Relationship to Head",
  "Is Family Head",
  "Is Orphan",
  "Orphan Type",
  "Member Classification",
  "Education",
  "Health Status",
  "Occupation",
  "Monthly Income (ETB)",
  "Photo URL",
  "Notes",
] as const;

/**
 * Builds a structured, 3-sheet Excel workbook matching amana-family-import-template.xlsx.
 * This matches the import specification so it serves as a complete backup and can be re-imported.
 */
export function buildFamilyBackupWorkbook(families: Family[]): XLSX.WorkBook {
  let totalMembersCount = 0;

  // 1. Build Families Sheet Rows
  const famRows = families.map((f: any) => {
    const addr = f.addressDetails || {};
    const famKey = f.familyCode || f.familyKey || f._id || "";
    const primaryPhone = f.primaryPhone || "";
    const secondaryPhone = f.secondaryPhone || "";
    const urgency = f.urgencyLevel || "medium";
    const regStatus = f.registrationStatus || (f.isVerified ? "verified" : "pending");
    const regType = f.registrationType || "complete";
    const rentAmount = typeof f.monthlyRentAmount === "number" ? f.monthlyRentAmount : Number(f.monthlyRentAmount) || 0;
    const housingStatus = f.housingStatus || "";

    const rawClasses = Array.isArray(f.familyClassification)
      ? f.familyClassification
      : f.familyClassification
      ? [f.familyClassification]
      : [];
    const classificationStr = rawClasses.join(", ");

    const members: any[] = (f.members && f.members.length > 0) ? f.members : (f.beneficiaries || []);
    totalMembersCount += members.length;

    return [
      famKey,
      f.familyName || "",
      primaryPhone,
      secondaryPhone,
      f.familyHead || "",
      urgency,
      regStatus,
      regType,
      housingStatus,
      rentAmount,
      addr.subCity || "",
      addr.woreda || "",
      addr.landmark || "",
      addr.zone || "",
      addr.block || "",
      addr.houseNumber || "",
      addr.localMosque || "",
      classificationStr,
      f.address || "",
      f.description || "",
      f.notes || "",
    ];
  });

  // 2. Build Members Sheet Rows
  const memRows: (string | number)[][] = [];
  families.forEach((f: any) => {
    const famKey = f.familyCode || f.familyKey || f._id || "";
    const members: any[] = (f.members && f.members.length > 0) ? f.members : (f.beneficiaries || []);

    members.forEach((m: any, idx: number) => {
      const age = m.age !== null && m.age !== undefined && m.age !== "" ? Number(m.age) : "";
      let ageGroup = m.ageGroup || "";
      if (!ageGroup) {
        if (typeof age === "number" && !isNaN(age)) {
          ageGroup = age < 13 ? "child" : age < 18 ? "teen" : "adult";
        } else {
          ageGroup = "adult";
        }
      }

      const isHead = Boolean(m.isFamilyHead || (idx === 0 && !f.familyHead));
      const relationship = m.relationshipToHead || (isHead ? "self" : "other");
      const isOrphan = Boolean(m.isOrphan);
      const orphanType = isOrphan ? (m.orphanType || "both") : "none";
      const memberClass = m.memberClassification || "";
      const income = typeof m.monthlyIncome === "number" ? m.monthlyIncome : Number(m.monthlyIncome) || 0;

      memRows.push([
        famKey,
        m.fullName || "",
        m.gender || "other",
        age,
        ageGroup,
        relationship,
        isHead ? "yes" : "no",
        isOrphan ? "yes" : "no",
        orphanType,
        memberClass,
        m.education || "",
        m.healthStatus || "",
        m.occupation || "",
        income,
        m.photoUrl || "",
        m.notes || "",
      ]);
    });
  });

  // 3. Build Guidelines Sheet
  const guidelines: (string | number)[][] = [
    ["AMĀNA (HopeBridge) — Bulk Family Export & Backup", ""],
    ["Export Date", new Date().toLocaleString()],
    ["Total Families", families.length],
    ["Total Household Members", totalMembersCount],
    ["", ""],
    ["SHEET INSTRUCTIONS", ""],
    ["1. Families", "Contains household details. Each family is identified by 'Family Key'."],
    ["2. Members", "Contains individual household members linked by 'Family Key'."],
    ["", ""],
    ["BACKUP & RESTORE COMPATIBILITY", "This workbook matches the amana-family-import-template format and can be used directly for bulk re-importing."],
    ["", ""],
    ["ALLOWED CLASSIFICATIONS", "orphan, disabled_disease, old_age, single_mother"],
  ];

  const wsGuide = XLSX.utils.aoa_to_sheet(guidelines);
  wsGuide["!cols"] = [{ wch: 32 }, { wch: 80 }];

  const wsFam = XLSX.utils.aoa_to_sheet([EXPORT_FAMILY_HEADERS as unknown as string[], ...famRows]);
  wsFam["!cols"] = EXPORT_FAMILY_HEADERS.map((h) => ({ wch: Math.max(14, h.length + 3) }));
  wsFam["!freeze"] = { xSplit: 0, ySplit: 1 };

  const wsMem = XLSX.utils.aoa_to_sheet([EXPORT_MEMBER_HEADERS as unknown as string[], ...memRows]);
  wsMem["!cols"] = EXPORT_MEMBER_HEADERS.map((h) => ({ wch: Math.max(14, h.length + 3) }));
  wsMem["!freeze"] = { xSplit: 0, ySplit: 1 };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsGuide, "Guidelines");
  XLSX.utils.book_append_sheet(wb, wsFam, "Families");
  XLSX.utils.book_append_sheet(wb, wsMem, "Members");

  return wb;
}

/**
 * Triggers client-side download of the families Excel workbook.
 */
export function exportFamiliesToExcel(families: Family[], filename?: string): void {
  const wb = buildFamilyBackupWorkbook(families);
  const dateStr = new Date().toISOString().split("T")[0];
  const finalName = filename || `amana-families-backup-${dateStr}.xlsx`;

  const opts: XLSX.WritingOptions = { bookType: "xlsx" };
  try {
    XLSX.writeFile(wb, finalName, { ...opts, cellStyles: true } as XLSX.WritingOptions);
  } catch {
    XLSX.writeFile(wb, finalName, opts);
  }
}
