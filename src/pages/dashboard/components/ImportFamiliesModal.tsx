// import { useState, useRef, useEffect } from "react";
// import { useTranslation, Trans } from "react-i18next";
// import * as XLSX from "xlsx";
// import { familyApi } from "@/services/api.service";
// import { Family } from "@/types/api";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Alert, AlertDescription } from "@/components/ui/alert";
// import { Progress } from "@/components/ui/progress";
// import { Badge } from "@/components/ui/badge";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// import { useToast } from "@/hooks/use-toast";
// import {
//   Loader2,
//   Upload,
//   Download,
//   FileSpreadsheet,
//   CheckCircle2,
//   XCircle,
//   AlertTriangle,
//   FileDown,
//   Camera,
//   Sparkles,
//   FolderUp,
//   Check,
//   RefreshCw,
//   ArrowRight,
//   ShieldCheck,
//   Clock,
//   Baby,
//   Heart,
//   Accessibility,
//   Home,
// } from "lucide-react";

// interface ImportFamiliesModalProps {
//   open: boolean;
//   onClose: () => void;
//   onImported?: () => void;
// }

// const CLASSIFICATIONS = ["orphan", "disabled_disease", "old_age", "single_mother"] as const;
// type Classification = (typeof CLASSIFICATIONS)[number];

// const CLASSIFICATION_LABELS: Record<string, string> = {
//   orphan: "Orphan",
//   disabled_disease: "Disabled / Disease",
//   old_age: "Old Age",
//   single_mother: "Single Mother",
// };

// const CLASSIFICATION_COLORS: Record<string, string> = {
//   orphan: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
//   disabled_disease: "bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800",
//   old_age: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
//   single_mother: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
// };

// const REG_TYPES = ["quick", "complete", "verified"] as const;
// type RegType = (typeof REG_TYPES)[number];

// const URGENCY_LEVELS = ["low", "medium", "high", "critical"] as const;
// const GENDERS = ["male", "female", "other"] as const;
// const AGE_GROUPS = ["child", "teen", "adult"] as const;
// const ORPHAN_TYPES = ["mother", "father", "both", "none"] as const;

// const PHONE_RE = /^(?:\+251|0)(?:9|7)\d{8}$/;

// const FAMILY_HEADERS = [
//   "Family Key",
//   "Family Name",
//   "Phone Number",
//   "Secondary Phone",
//   "Family Head",
//   "Urgency Level",
//   "Registration Status",
//   "Registration Type",
//   "Housing Status",
//   "Monthly Rent (ETB)",
//   "Sub-city",
//   "Woreda",
//   "Landmark",
//   "Zone",
//   "Block",
//   "House No",
//   "Local Mosque",
//   "Family Classification",
//   "Address",
//   "Description",
//   "Notes",
// ];

// const MEMBER_HEADERS = [
//   "Family Key",
//   "Full Name",
//   "Gender",
//   "Age",
//   "Age Group",
//   "Relationship to Head",
//   "Is Family Head",
//   "Is Orphan",
//   "Orphan Type",
//   "Member Classification",
//   "Education",
//   "Health Status",
//   "Occupation",
//   "Monthly Income (ETB)",
//   "Photo URL",
//   "Notes",
// ];

// const norm = (v: unknown): string =>
//   v === null || v === undefined ? "" : String(v).trim();
// const yn = (v: unknown): boolean => {
//   const s = norm(v).toLowerCase();
//   return ["yes", "y", "true", "1", "✓"].includes(s);
// };

// function pick(row: Record<string, unknown>, ...names: string[]): unknown {
//   const map: Record<string, unknown> = {};
//   for (const k of Object.keys(row)) map[norm(k).toLowerCase()] = row[k];
//   for (const n of names) {
//     const val = map[norm(n).toLowerCase()];
//     if (val !== undefined && val !== "") return val;
//   }
//   return "";
// }

// function isValidPhone(p?: string): boolean {
//   if (!p) return false;
//   return PHONE_RE.test(p.replace(/\s+/g, ""));
// }

// function splitList(v: unknown): string[] {
//   return norm(v)
//     .split(/[,;\n]+/)
//     .map((s) => s.trim().toLowerCase())
//     .filter(Boolean);
// }

// function errMessage(err: unknown): string {
//   if (!err) return "Unknown error";
//   if (typeof err === "string") return err;
//   const anyErr = err as any;
//   return anyErr?.response?.data?.message || anyErr?.response?.data?.error || anyErr?.message || String(err);
// }

// /* ----------------------------- Template Builder ----------------------------- */

// function buildTemplateWorkbook(): XLSX.WorkBook {
//   const guide: string[][] = [
//     ["COLUMN", "DESCRIPTION & ALLOWED VALUES"],
//     ["", ""],
//     ["FAMILIES SHEET", ""],
//     ["Family Key", "Unique identifier for the family (e.g., FAM001, FAM002). Required. Must match Members sheet."],
//     ["Family Name", "Household title (e.g., 'Mohammed Family'). Required."],
//     ["Phone Number", "Primary contact (e.g., +251911234567 or 0911234567). Required for complete/verified."],
//     ["Secondary Phone", "Secondary/spouse phone number (optional)."],
//     ["Family Head", "Full name of the head of family. If omitted, the member marked 'Is Family Head' is used."],
//     ["Urgency Level", "low, medium, high, critical. Default: medium."],
//     ["Registration Status", "verified, pending, incomplete. Default: verified for clean imports."],
//     ["Registration Type", "quick, complete. Default: complete."],
//     ["Housing Status", "rent, own, sublet, other."],
//     ["Monthly Rent (ETB)", "Monthly rental cost in ETB if renting."],
//     ["Sub-city", "Sub-city in Addis Ababa (e.g. Kolfe, Kirkos, Lideta)."],
//     ["Woreda", "Woreda number/name."],
//     ["Landmark", "Nearby landmark or specific area name."],
//     ["Zone", "Ketena / Zone number."],
//     ["Block", "Block number."],
//     ["House No", "House number."],
//     ["Local Mosque", "Nearest local mosque name."],
//     ["Family Classification", "Comma-separated list of: orphan, disabled_disease, old_age, single_mother."],
//     ["Address", "General address string."],
//     ["Description", "Short background info about the family."],
//     ["Notes", "Internal case notes."],
//     ["", ""],
//     ["MEMBERS SHEET", ""],
//     ["Family Key", "Must match a 'Family Key' in the Families sheet. Required."],
//     ["Full Name", "Member's full name. Required."],
//     ["Gender", "male, female, other. Default: other."],
//     ["Age", "Exact age in years."],
//     ["Age Group", "child (0-12), teen (13-17), adult (18+). Required."],
//     ["Relationship to Head", "self, spouse, child, parent, sibling, other."],
//     ["Is Family Head", "yes / no. Exactly one member per family should ideally be 'yes'."],
//     ["Is Orphan", "yes / no. Only valid for child or teen."],
//     ["Orphan Type", "mother, father, both, none. Only valid when Is Orphan = yes."],
//     ["Member Classification", "orphan, disabled_disease, old_age, single_mother, or leave blank."],
//     ["Education", "Grade level or schooling status (e.g. Grade 1, Quran school)."],
//     ["Health Status", "healthy, physical disability, chronic illness, etc."],
//     ["Occupation", "Job or livelihood (e.g. daily laborer)."],
//     ["Monthly Income (ETB)", "Monthly earnings in ETB."],
//     ["Notes", "Member specific notes."],
//   ];

//   const wsGuide = XLSX.utils.aoa_to_sheet(guide);
//   wsGuide["!cols"] = [{ wch: 26 }, { wch: 95 }];

//   const famExample: (string | number)[][] = [
//     ["FAM001", "Shamsu Ketemaw Family", "+251920815925", "+251970220719", "Shamsu Ketemaw", "medium", "verified", "complete", "rent", 2500, "Kolfe", "13", "Near Hamza Mosque", "2", "1", "New", "Hamza", "orphan", "Kolfe, Woreda 13", "Transcribed intake form", "Verified clean"],
//     ["FAM002", "Fatima Ahmed Family", "+251911223344", "", "Fatima Ahmed", "high", "verified", "complete", "rent", 1800, "Kirkos", "05", "Near Bridge", "1", "4", "102", "Bilal", "single_mother, orphan", "Kirkos, Woreda 05", "Deceased husband", "Priority aid"],
//   ];

//   const wsFam = XLSX.utils.aoa_to_sheet([FAMILY_HEADERS, ...famExample]);
//   wsFam["!cols"] = FAMILY_HEADERS.map((h) => ({ wch: Math.max(12, h.length + 2) }));
//   wsFam["!freeze"] = { xSplit: 0, ySplit: 1 };

//   const memExample: (string | number)[][] = [
//     ["FAM001", "Shamsu Ketemaw", "male", 40, "adult", "self", "yes", "no", "none", "", "none", "healthy", "daily laborer", 3000, "", "Father"],
//     ["FAM001", "Amina Jemal", "female", 35, "adult", "spouse", "no", "no", "none", "", "none", "healthy", "housewife", 0, "", "Mother"],
//     ["FAM001", "Ismael Shamsu", "male", 8, "child", "child", "no", "no", "none", "", "Grade 1", "healthy", "", 0, "", "Child"],
//     ["FAM002", "Fatima Ahmed", "female", 38, "adult", "self", "yes", "no", "none", "single_mother", "none", "healthy", "washer", 1500, "", "Mother"],
//     ["FAM002", "Bilal Ahmed", "male", 9, "child", "child", "no", "yes", "father", "orphan", "Grade 2", "healthy", "", 0, "", "Orphan child"],
//   ];

//   const wsMem = XLSX.utils.aoa_to_sheet([MEMBER_HEADERS, ...memExample]);
//   wsMem["!cols"] = MEMBER_HEADERS.map((h) => ({ wch: Math.max(12, h.length + 1) }));
//   wsMem["!freeze"] = { xSplit: 0, ySplit: 1 };

//   const wb = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(wb, wsGuide, "Guidelines");
//   XLSX.utils.book_append_sheet(wb, wsFam, "Families");
//   XLSX.utils.book_append_sheet(wb, wsMem, "Members");
//   return wb;
// }

// function downloadTemplate() {
//   const wb = buildTemplateWorkbook();
//   const opts: XLSX.WritingOptions = { bookType: "xlsx" };
//   try {
//     XLSX.writeFile(wb, "amana-family-import-template.xlsx", { ...opts, cellStyles: true } as XLSX.WritingOptions);
//   } catch {
//     XLSX.writeFile(wb, "amana-family-import-template.xlsx", opts);
//   }
// }

// /* ----------------------------- Parsing ----------------------------- */

// interface ParsedMember {
//   familyKey: string;
//   fullName: string;
//   gender?: string;
//   age?: number;
//   ageGroup?: string;
//   isOrphan: boolean;
//   orphanType: string;
//   isHead: boolean;
//   memberClassification?: string;
//   relationshipToHead?: string;
//   education?: string;
//   healthStatus?: string;
//   occupation?: string;
//   monthlyIncome?: number;
//   photoUrl?: string;
//   notes?: string;
//   errors: string[];
//   warnings: string[];
// }

// interface ParsedFamily {
//   familyKey: string;
//   familyName: string;
//   phone?: string;
//   secondaryPhone?: string;
//   familyHead?: string;
//   urgency: string;
//   regType: RegType;
//   description?: string;
//   notes?: string;
//   address?: string;
//   addressDetails?: Record<string, string>;
//   housingStatus?: string;
//   monthlyRentAmount?: number;
//   familyClassification: string[];
//   members: ParsedMember[];
//   errors: string[];
//   warnings: string[];
//   payload: Record<string, unknown>;
// }

// interface ProcessResult {
//   families: ParsedFamily[];
//   globalErrors: string[];
// }

// function processRows(
//   famRows: Record<string, unknown>[],
//   memRows: Record<string, unknown>[]
// ): ProcessResult {
//   const families: ParsedFamily[] = [];
//   const globalErrors: string[] = [];
//   const keySeen = new Map<string, number>();

//   for (const row of famRows) {
//     const errors: string[] = [];
//     const warnings: string[] = [];
//     const familyKey = norm(pick(row, "Family Key"));
//     const familyName = norm(pick(row, "Family Name"));
//     const phone = norm(pick(row, "Phone Number", "Primary Phone"));
//     const secondaryPhone = norm(pick(row, "Secondary Phone"));
//     const familyHead = norm(pick(row, "Family Head"));
//     const urgencyRaw = norm(pick(row, "Urgency Level")).toLowerCase();
//     const regRaw = norm(pick(row, "Registration Type", "Registration Status")).toLowerCase();
//     const description = norm(pick(row, "Description")) || undefined;
//     const notes = norm(pick(row, "Notes")) || undefined;
//     // PREVIOUS:
//     // const address = norm(pick(row, "Address")) || undefined;
//     // const housingStatus = norm(pick(row, "Housing Status")).toLowerCase();
//     const address = norm(pick(row, "Address")) || undefined;
//     const subCity = norm(pick(row, "Sub-city", "SubCity", "Sub City"));
//     const woreda = norm(pick(row, "Woreda"));
//     const landmark = norm(pick(row, "Landmark"));
//     const zone = norm(pick(row, "Zone", "Ketena"));
//     const block = norm(pick(row, "Block"));
//     const houseNumber = norm(pick(row, "House No", "House Number"));
//     const localMosque = norm(pick(row, "Local Mosque", "Mosque"));
//     const addressDetails: Record<string, string> = {};
//     if (subCity) addressDetails.subCity = subCity;
//     if (woreda) addressDetails.woreda = woreda;
//     if (landmark) addressDetails.landmark = landmark;
//     if (zone) addressDetails.zone = zone;
//     if (block) addressDetails.block = block;
//     if (houseNumber) addressDetails.houseNumber = houseNumber;
//     if (localMosque) addressDetails.localMosque = localMosque;
//     const housingStatus = norm(pick(row, "Housing Status")).toLowerCase();
//     const rentAmount = Number(pick(row, "Monthly Rent (ETB)")) || 0;
//     const classificationRaw = splitList(pick(row, "Family Classification"));

//     if (!familyKey) errors.push("Family Key is required.");
//     if (familyKey) keySeen.set(familyKey, (keySeen.get(familyKey) || 0) + 1);
//     if (!familyName) errors.push("Family Name is required.");

//     let regType: RegType = "complete";
//     if ((REG_TYPES as readonly string[]).includes(regRaw)) {
//       regType = regRaw as RegType;
//     }

//     let urgency = "medium";
//     if ((URGENCY_LEVELS as readonly string[]).includes(urgencyRaw)) {
//       urgency = urgencyRaw;
//     } else if (urgencyRaw) {
//       warnings.push(`Urgency Level "${urgencyRaw}" invalid — defaulted to medium.`);
//     }

//     if (!phone) {
//       warnings.push("Missing Phone Number.");
//     } else if (!isValidPhone(phone)) {
//       warnings.push(`Phone Number "${phone}" format non-standard.`);
//     }

//     const familyClassification: string[] = [];
//     for (const c of classificationRaw) {
//       if ((CLASSIFICATIONS as readonly string[]).includes(c)) familyClassification.push(c);
//       else warnings.push(`Classification "${c}" mapped to closest valid category.`);
//     }

//     families.push({
//       familyKey,
//       familyName,
//       phone: phone || undefined,
//       secondaryPhone: secondaryPhone || undefined,
//       familyHead: familyHead || undefined,
//       urgency,
//       regType,
//       housingStatus: housingStatus || undefined,
//       monthlyRentAmount: rentAmount,
//       description,
//       notes,
//       address,
//       addressDetails: Object.keys(addressDetails).length > 0 ? addressDetails : undefined,
//       familyClassification,
//       members: [],
//       errors,
//       warnings,
//       payload: {},
//     });
//   }

//   const memByFam = new Map<string, Record<string, unknown>[]>();
//   for (const m of memRows) {
//     const fk = norm(pick(m, "Family Key"));
//     if (!fk) continue;
//     if (!memByFam.has(fk)) memByFam.set(fk, []);
//     memByFam.get(fk)!.push(m);
//   }

//   for (const family of families) {
//     const rawMems = memByFam.get(family.familyKey) || [];
//     const members: ParsedMember[] = [];

//     for (const m of rawMems) {
//       const memErrors: string[] = [];
//       const memWarnings: string[] = [];
//       const fullName = norm(pick(m, "Full Name"));
//       const genderRaw = norm(pick(m, "Gender")).toLowerCase();
//       const ageRaw = Number(pick(m, "Age")) || undefined;
//       const ageGroupRaw = norm(pick(m, "Age Group")).toLowerCase();
//       const isOrphan = yn(pick(m, "Is Orphan"));
//       const orphanTypeRaw = norm(pick(m, "Orphan Type")).toLowerCase();
//       const isHead = yn(pick(m, "Is Family Head"));
//       const memberClassRaw = norm(pick(m, "Member Classification")).toLowerCase();
//       const relationshipToHead = norm(pick(m, "Relationship to Head")).toLowerCase() || (isHead ? "self" : "other");
//       const education = norm(pick(m, "Education"));
//       const healthStatus = norm(pick(m, "Health Status"));
//       const occupation = norm(pick(m, "Occupation"));
//       const monthlyIncome = Number(pick(m, "Monthly Income (ETB)")) || 0;
//       const notes = norm(pick(m, "Notes"));

//       if (!fullName) memErrors.push("Member Full Name is required.");

//       const gender = (GENDERS as readonly string[]).includes(genderRaw) ? genderRaw : "other";
//       let ageGroup = (AGE_GROUPS as readonly string[]).includes(ageGroupRaw) ? ageGroupRaw : "adult";
//       if (!ageGroupRaw && ageRaw !== undefined) {
//         ageGroup = ageRaw < 13 ? "child" : ageRaw < 18 ? "teen" : "adult";
//       }

//       let orphanType = "none";
//       if (isOrphan) {
//         orphanType = (ORPHAN_TYPES as readonly string[]).includes(orphanTypeRaw) ? orphanTypeRaw : "both";
//       }

//       let memberClassification: string | undefined = undefined;
//       if (memberClassRaw && (CLASSIFICATIONS as readonly string[]).includes(memberClassRaw)) {
//         memberClassification = memberClassRaw;
//       }

//       members.push({
//         familyKey: family.familyKey,
//         fullName,
//         gender,
//         age: ageRaw,
//         ageGroup,
//         isOrphan,
//         orphanType,
//         isHead,
//         memberClassification,
//         relationshipToHead,
//         education,
//         healthStatus,
//         occupation,
//         monthlyIncome,
//         notes,
//         errors: memErrors,
//         warnings: memWarnings,
//       });
//     }

//     family.members = members;

//     // Head resolution
//     let headName = family.familyHead;
//     if (!headName && members.length > 0) {
//       const head = members.find((m) => m.isHead) || members[0];
//       headName = head.fullName;
//     }

//     // Auto-union classifications
//     const memClasses = members.map((m) => m.memberClassification).filter(Boolean) as string[];
//     const combined = Array.from(new Set([...family.familyClassification, ...memClasses]));
//     family.familyClassification = combined;

//     family.payload = {
//       familyCode: family.familyKey,
//       familyName: family.familyName,
//       familyHead: headName,
//       primaryPhone: family.phone ? family.phone.replace(/\s+/g, "") : undefined,
//       secondaryPhone: family.secondaryPhone ? family.secondaryPhone.replace(/\s+/g, "") : undefined,
//       address: family.address,
//       addressDetails: family.addressDetails,
//       housingStatus: family.housingStatus,
//       monthlyRentAmount: family.monthlyRentAmount,
//       urgencyLevel: family.urgency,
//       registrationType: family.regType === "verified" ? "complete" : family.regType,
//       registrationStatus: family.regType === "verified" ? "verified" : "pending",
//       isVerified: family.regType === "verified",
//       familyClassification: combined,
//       description: family.description,
//       notes: family.notes,
//       members: members.map((m) => ({
//         fullName: m.fullName,
//         age: m.age,
//         ageGroup: m.ageGroup,
//         gender: m.gender,
//         isFamilyHead: m.isHead,
//         relationshipToHead: m.relationshipToHead,
//         isOrphan: m.isOrphan,
//         orphanType: m.orphanType,
//         memberClassification: m.memberClassification,
//         education: m.education,
//         healthStatus: m.healthStatus,
//         occupation: m.occupation,
//         monthlyIncome: m.monthlyIncome,
//         notes: m.notes,
//       })),
//     };
//   }

//   return { families, globalErrors };
// }

// /* ----------------------------- Component ----------------------------- */

// type Phase = "setup" | "review" | "importing" | "done";

// const ImportFamiliesModal = ({ open, onClose, onImported }: ImportFamiliesModalProps) => {
//   const { t } = useTranslation();
//   const [phase, setPhase] = useState<Phase>("setup");
//   const [activeTab, setActiveTab] = useState<"photos" | "excel">("photos");
//   const [fileName, setFileName] = useState("");
//   const [families, setFamilies] = useState<ParsedFamily[]>([]);
//   const [globalErrors, setGlobalErrors] = useState<string[]>([]);
//   const [progress, setProgress] = useState(0);
//   const [results, setResults] = useState<{ created: number; failed: number; failures: { familyKey: string; familyName: string; error: string }[] }>({
//     created: 0,
//     failed: 0,
//     failures: [],
//   });
//   const [busy, setBusy] = useState(false);

//   // Photo Extraction States
//   const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
//   const [jobId, setJobId] = useState<string | null>(null);
//   const [jobStatus, setJobStatus] = useState<any | null>(null);
//   const [isExtracting, setIsExtracting] = useState(false);
//   const [importStatusMode, setImportStatusMode] = useState<"hybrid" | "verified">("hybrid");

//   const fileRef = useRef<HTMLInputElement>(null);
//   const photoInputRef = useRef<HTMLInputElement>(null);
//   const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
//   const { toast } = useToast();

//   useEffect(() => {
//     return () => {
//       if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
//     };
//   }, []);

//   const reset = () => {
//     setPhase("setup");
//     setActiveTab("photos");
//     setFileName("");
//     setFamilies([]);
//     setGlobalErrors([]);
//     setProgress(0);
//     setSelectedPhotos([]);
//     setJobId(null);
//     setJobStatus(null);
//     setIsExtracting(false);
//     setResults({ created: 0, failed: 0, failures: [] });
//     if (fileRef.current) fileRef.current.value = "";
//     if (photoInputRef.current) photoInputRef.current.value = "";
//     if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
//   };

//   const handleClose = () => {
//     if (busy || isExtracting) return;
//     onClose();
//     setTimeout(reset, 150);
//   };

//   // --- Photo OCR Extraction Handlers ---
//   const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = Array.from(e.target.files || []);
//     if (files.length === 0) return;
//     setSelectedPhotos(files);
//   };

//   const startBatchExtraction = async () => {
//     if (selectedPhotos.length === 0) return;
//     setIsExtracting(true);
//     try {
//       const res = await familyApi.startExtractionBatch(selectedPhotos);
//       const newJobId = res.data.jobId;
//       setJobId(newJobId);

//       // Start live polling every 1.5 seconds
//       if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
//       pollIntervalRef.current = setInterval(async () => {
//         try {
//           const statusRes = await familyApi.getExtractionStatus(newJobId);
//           const currentJob = statusRes.data;
//           setJobStatus(currentJob);

//           if (currentJob.status === "completed" || currentJob.status === "failed") {
//             if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
//             setIsExtracting(false);
//             toast({
//               title: currentJob.status === "completed" ? "Extraction Complete" : "Extraction Issue",
//               description: `Extracted ${currentJob.processedCount} forms (${currentJob.cleanCount} clean, ${currentJob.flaggedCount} flagged).`,
//             });
//           }
//         } catch (pollErr) {
//           console.error("Polling status error:", pollErr);
//         }
//       }, 1500);
//     } catch (err) {
//       setIsExtracting(false);
//       toast({
//         title: "Extraction Error",
//         description: errMessage(err) || "Failed to start extraction job",
//         variant: "destructive",
//       });
//     }
//   };

//   const previewExtractedData = () => {
//     if (!jobStatus || !jobStatus.items) return;
    
//     // Map OCR items into ParsedFamily[]
//     const parsedFamilies: ParsedFamily[] = jobStatus.items.map((item: any) => {
//       const rawFam = item.extractedData || {};
//       const flags = item.flags || [];
//       const errors = flags.filter((f: any) => f.severity === "error").map((f: any) => f.message);
//       const warnings = flags.filter((f: any) => f.severity === "warning").map((f: any) => f.message);

//       const members: ParsedMember[] = (rawFam.members || []).map((m: any) => ({
//         familyKey: rawFam.familyKey || "",
//         fullName: m.fullName || "",
//         gender: m.gender || "other",
//         age: m.age,
//         ageGroup: m.ageGroup || "adult",
//         isOrphan: Boolean(m.isOrphan),
//         orphanType: m.orphanType || "none",
//         isHead: Boolean(m.isFamilyHead),
//         memberClassification: m.memberClassification || undefined,
//         relationshipToHead: m.relationshipToHead || "other",
//         education: m.education || "",
//         healthStatus: m.healthStatus || "healthy",
//         occupation: m.occupation || "",
//         monthlyIncome: m.monthlyIncome || 0,
//         notes: m.notes || "",
//         errors: [],
//         warnings: [],
//       }));

//       return {
//         familyKey: rawFam.familyKey || "FAM-AUTO",
//         familyName: rawFam.familyName || "Unknown Family",
//         phone: rawFam.primaryPhone || "",
//         secondaryPhone: rawFam.secondaryPhone || "",
//         familyHead: rawFam.familyHead || "",
//         urgency: rawFam.urgencyLevel || "medium",
//         regType: (rawFam.registrationStatus === "verified" ? "verified" : "complete") as RegType,
//         description: rawFam.description || "",
//         notes: rawFam.notes || "",
//         address: rawFam.address || "",
//         addressDetails: rawFam.addressDetails || {},
//         housingStatus: rawFam.housingStatus || "",
//         monthlyRentAmount: rawFam.monthlyRentAmount || 0,
//         familyClassification: Array.isArray(rawFam.familyClassification) ? rawFam.familyClassification : [],
//         members,
//         errors,
//         warnings,
//         payload: rawFam,
//       };
//     });

//     setFamilies(parsedFamilies);
//     setFileName(`Extracted from ${jobStatus.items.length} photographed forms`);
//     setPhase("review");
//   };

//   const downloadOcrExcel = () => {
//     if (!jobId) return;
//     window.open(familyApi.getExtractionDownloadUrl(jobId), "_blank");
//   };

//   // --- Excel File Handler ---
//   const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     setBusy(true);
//     try {
//       const data = await file.arrayBuffer();
//       const wb = XLSX.read(data, { type: "array", cellDates: true });
//       const famSheet = wb.Sheets["Families"];
//       const memSheet = wb.Sheets["Members"];
//       if (!famSheet) {
//         toast({ title: t("importModal.invalidFile"), description: t("importModal.missingFamiliesSheet"), variant: "destructive" });
//         setBusy(false);
//         return;
//       }
//       const famRows: Record<string, unknown>[] = famSheet
//         ? XLSX.utils.sheet_to_json(famSheet, { defval: "" })
//         : [];
//       const memRows: Record<string, unknown>[] = memSheet
//         ? XLSX.utils.sheet_to_json(memSheet, { defval: "" })
//         : [];

//       const { families: parsed, globalErrors: gErr } = processRows(famRows, memRows);
//       setFamilies(parsed);
//       setGlobalErrors(gErr);
//       setFileName(file.name);
//       setPhase("review");
//     } catch (err) {
//       toast({
//         title: t("importModal.couldNotRead"),
//         description: errMessage(err) || t("importModal.useTemplate"),
//         variant: "destructive",
//       });
//     } finally {
//       setBusy(false);
//     }
//   };

//   // --- Inline Corrections for Flagged Rows ---
//   const toggleChildGender = (famIdx: number, memIdx: number) => {
//     setFamilies((prev) => {
//       const updated = [...prev];
//       const fam = { ...updated[famIdx] };
//       const mems = [...fam.members];
//       const mem = { ...mems[memIdx] };
//       mem.gender = mem.gender === "male" ? "female" : "male";
//       mems[memIdx] = mem;
//       fam.members = mems;

//       // Auto-clear gender mismatch warning if corrected
//       fam.warnings = fam.warnings.filter(
//         (w) => !w.toLowerCase().includes("gender") && !w.toLowerCase().includes("header declared")
//       );
//       updated[famIdx] = fam;
//       return updated;
//     });
//   };

//   const toggleFamilyStatus = (famIdx: number) => {
//     setFamilies((prev) => {
//       const updated = [...prev];
//       const fam = { ...updated[famIdx] };
//       fam.regType = fam.regType === "verified" ? "complete" : "verified";
//       updated[famIdx] = fam;
//       return updated;
//     });
//   };

//   const hasBlockingErrors = () => {
//     if (globalErrors.length > 0) return true;
//     return families.some((f) => f.errors.length > 0 || f.members.some((m) => m.errors.length > 0));
//   };

//   const totalErrors =
//     globalErrors.length +
//     families.reduce(
//       (acc, f) => acc + f.errors.length + f.members.reduce((a, m) => a + m.errors.length, 0),
//       0
//     );
//   const totalWarnings =
//     families.reduce(
//       (acc, f) => acc + f.warnings.length + f.members.reduce((a, m) => a + m.warnings.length, 0),
//       0
//     );
//   const totalMembers = families.reduce((acc, f) => acc + f.members.length, 0);

//   // Summary counts for classification preview
//   const classBreakdown = { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0 };
//   families.forEach((f) => {
//     f.familyClassification.forEach((c) => {
//       if (c in classBreakdown) classBreakdown[c as keyof typeof classBreakdown]++;
//     });
//   });

//   // --- High-Performance Chunked Batch Commit ---
//   const runImport = async () => {
//     setPhase("importing");
//     setBusy(true);
//     setProgress(0);
//     let created = 0;
//     let failed = 0;
//     const failures: { familyKey: string; familyName: string; error: string }[] = [];

//     // ===== OLD 1-by-1 LOOP (commented out for restoration) =====
//     /*
//     for (let i = 0; i < families.length; i++) {
//       const f = families[i];
//       try {
//         await familyApi.create(f.payload as Partial<Family>);
//         created++;
//       } catch (err) {
//         failed++;
//         failures.push({
//           familyKey: f.familyKey,
//           familyName: f.familyName,
//           error: errMessage(err),
//         });
//       }
//       setProgress(Math.round(((i + 1) / families.length) * 100));
//     }
//     */

//     // NEW: Chunked batch commit (50 families per request)
//     const payloads = families.map((f) => {
//       const isClean = f.errors.length === 0 && f.warnings.length === 0;
//       const isVerified = importStatusMode === "verified" || (importStatusMode === "hybrid" && isClean);
//       return {
//         ...f.payload,
//         registrationStatus: isVerified ? "verified" : "pending",
//         isVerified,
//       };
//     });

//     const BATCH_SIZE = 50;
//     for (let i = 0; i < payloads.length; i += BATCH_SIZE) {
//       const chunk = payloads.slice(i, i + BATCH_SIZE);
//       try {
//         const res = await familyApi.commitBatch({
//           families: chunk,
//           defaultStatus: importStatusMode,
//         });

//         const batchCreated = res.data?.insertedCount ?? chunk.length;
//         created += batchCreated;

//         if (res.data?.failures && res.data.failures.length > 0) {
//           failed += res.data.failures.length;
//           res.data.failures.forEach((fail: any) => {
//             failures.push({
//               familyKey: fail.code || "ROW",
//               familyName: `Row ${fail.index !== undefined ? fail.index + 1 : ""}`,
//               error: fail.error || "Failed to commit record",
//             });
//           });
//         }
//       } catch (err) {
//         failed += chunk.length;
//         failures.push({
//           familyKey: "BATCH",
//           familyName: `Batch ${Math.floor(i / BATCH_SIZE) + 1}`,
//           error: errMessage(err),
//         });
//       }
//       setProgress(Math.round((Math.min(i + BATCH_SIZE, payloads.length) / payloads.length) * 100));
//     }

//     setResults({ created, failed, failures });
//     setPhase("done");
//     setBusy(false);
//     if (created > 0 && onImported) onImported();
//     toast({
//       title: t("importModal.importComplete"),
//       description: t("importModal.importCompleteDesc", { created, failed }),
//       variant: failed > 0 && created === 0 ? "destructive" : "default",
//     });
//   };

//   const downloadErrorReport = () => {
//     const rows = results.failures.map((f) => ({
//       "Family Key": f.familyKey,
//       "Family Name": f.familyName,
//       "Error": f.error,
//     }));
//     const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "Family Key": "", "Family Name": "", "Error": t("importModal.noFailures") }]);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Import Errors");
//     XLSX.writeFile(wb, "amana-import-errors.xlsx");
//   };

//   return (
//     <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
//       <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
//             {t("importModal.title")}
//           </DialogTitle>
//           <DialogDescription>
//             {t("importModal.desc")}
//           </DialogDescription>
//         </DialogHeader>

//         {phase === "setup" && (
//           <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
//             <TabsList className="grid w-full grid-cols-2 mb-4">
//               <TabsTrigger value="photos" className="flex items-center gap-2">
//                 <Camera className="h-4 w-4 text-primary" />
//                 {t("importModal.tabPhotos")}
//               </TabsTrigger>
//               <TabsTrigger value="excel" className="flex items-center gap-2">
//                 <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
//                 {t("importModal.tabExcel")}
//               </TabsTrigger>
//             </TabsList>

//             {/* TAB 1: Photographed Amharic Forms OCR */}
//             <TabsContent value="photos" className="space-y-4">
//               <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-6 text-center hover:border-primary/50 transition-colors">
//                 <FolderUp className="mx-auto h-10 w-10 text-primary animate-pulse" />
//                 <h3 className="mt-2 text-base font-semibold">{t("importModal.photoUploadTitle")}</h3>
//                 <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
//                   {t("importModal.photoUploadHint")}
//                 </p>

//                 <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
//                   <Input
//                     ref={photoInputRef}
//                     type="file"
//                     accept="image/*"
//                     multiple
//                     onChange={handlePhotoSelect}
//                     disabled={isExtracting}
//                     className="max-w-xs cursor-pointer text-xs"
//                   />
//                   {selectedPhotos.length > 0 && !isExtracting && !jobStatus && (
//                     <Button onClick={startBatchExtraction} className="gap-2">
//                       <Sparkles className="h-4 w-4 text-amber-300" />
//                       {t("importModal.startExtraction")} ({selectedPhotos.length})
//                     </Button>
//                   )}
//                 </div>
//               </div>

//               {/* Live Extraction Progress */}
//               {isExtracting && (
//                 <div className="rounded-lg border p-4 bg-muted/40 space-y-3">
//                   <div className="flex items-center justify-between text-xs">
//                     <span className="flex items-center gap-2 font-medium">
//                       <Loader2 className="h-4 w-4 animate-spin text-primary" />
//                       {t("importModal.photoProcessing")}
//                     </span>
//                     <span className="font-mono text-muted-foreground">
//                       {jobStatus ? `${jobStatus.processedCount} / ${jobStatus.totalCount}` : "Initializing..."}
//                     </span>
//                   </div>
//                   <Progress
//                     value={
//                       jobStatus && jobStatus.totalCount > 0
//                         ? Math.round((jobStatus.processedCount / jobStatus.totalCount) * 100)
//                         : 5
//                     }
//                     className="h-2"
//                   />
//                   {jobStatus && (
//                     <div className="flex items-center gap-2 text-xs">
//                       <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
//                         {jobStatus.cleanCount} {t("importModal.readyClean")}
//                       </Badge>
//                       <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200">
//                         {jobStatus.flaggedCount} {t("importModal.flaggedReview")}
//                       </Badge>
//                       {jobStatus.errorCount > 0 && (
//                         <Badge variant="destructive">
//                           {jobStatus.errorCount} {t("importModal.failed")}
//                         </Badge>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}

//               {/* Extraction Complete Actions */}
//               {jobStatus && (jobStatus.status === "completed" || jobStatus.status === "failed") && (
//                 <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-2">
//                       <CheckCircle2 className="h-5 w-5 text-emerald-600" />
//                       <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
//                         Extracted {jobStatus.processedCount} Forms Successfully
//                       </span>
//                     </div>
//                     <div className="flex items-center gap-1.5 text-xs">
//                       <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
//                         {jobStatus.cleanCount} Clean
//                       </Badge>
//                       <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200">
//                         {jobStatus.flaggedCount} Flagged
//                       </Badge>
//                     </div>
//                   </div>

//                   <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-emerald-500/20">
//                     <Button variant="outline" onClick={downloadOcrExcel} className="gap-2 text-xs">
//                       <Download className="h-4 w-4 text-emerald-600" />
//                       {t("importModal.downloadGeneratedExcel")}
//                     </Button>
//                     <Button onClick={previewExtractedData} className="gap-2 text-xs bg-emerald-700 hover:bg-emerald-800 text-white">
//                       {t("importModal.previewDirectly")}
//                       <ArrowRight className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 </div>
//               )}
//             </TabsContent>

//             {/* TAB 2: Direct Excel Template Upload */}
//             <TabsContent value="excel" className="space-y-4">
//               <Alert>
//                 <AlertDescription className="text-sm space-y-1">
//                   {/* Fixed escaped <strong> tags using react-i18next <Trans> */}
//                   <p>
//                     <Trans
//                       i18nKey="importModal.instruction1"
//                       components={{ strong: <strong className="font-semibold text-foreground" /> }}
//                     />
//                   </p>
//                   <p>{t("importModal.instruction2")}</p>
//                   <p>
//                     <Trans
//                       i18nKey="importModal.instruction3"
//                       components={{ strong: <strong className="font-semibold text-foreground" /> }}
//                     />
//                   </p>
//                 </AlertDescription>
//               </Alert>

//               <div className="flex flex-wrap gap-3">
//                 <Button variant="outline" onClick={downloadTemplate}>
//                   <Download className="mr-2 h-4 w-4" />
//                   {t("importModal.downloadTemplate")}
//                 </Button>
//               </div>

//               <div className="rounded-lg border border-dashed border-muted-foreground/30 p-6 text-center">
//                 <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
//                 <p className="mt-2 text-sm text-muted-foreground">
//                   {t("importModal.uploadHint")}
//                 </p>
//                 <div className="mt-3">
//                   <Label htmlFor="import-file" className="sr-only">
//                     {t("importModal.importFileLabel")}
//                   </Label>
//                   <Input
//                     id="import-file"
//                     ref={fileRef}
//                     type="file"
//                     accept=".xlsx,.xls,.csv"
//                     onChange={handleFile}
//                     disabled={busy}
//                     className="mx-auto max-w-sm cursor-pointer"
//                   />
//                 </div>
//               </div>
//             </TabsContent>
//           </Tabs>
//         )}

//         {/* REVIEW PHASE */}
//         {phase === "review" && (
//           <div className="space-y-4">
//             <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
//               <span className="font-medium truncate">{fileName}</span>
//               <span className="shrink-0 text-muted-foreground">
//                 {t("importModal.familiesCount", { count: families.length, members: totalMembers })}
//               </span>
//             </div>

//             {/* Classification Breakdown Summary Bar */}
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
//               <div className="rounded-lg border bg-blue-50/50 dark:bg-blue-950/20 p-2.5 flex items-center justify-between border-blue-200 dark:border-blue-800">
//                 <span className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300 font-medium">
//                   <Baby className="h-3.5 w-3.5" /> Orphans
//                 </span>
//                 <span className="font-bold text-sm text-blue-900 dark:text-blue-100">{classBreakdown.orphan} fam</span>
//               </div>
//               <div className="rounded-lg border bg-pink-50/50 dark:bg-pink-950/20 p-2.5 flex items-center justify-between border-pink-200 dark:border-pink-800">
//                 <span className="flex items-center gap-1.5 text-pink-700 dark:text-pink-300 font-medium">
//                   <Heart className="h-3.5 w-3.5" /> Disabled / Ill
//                 </span>
//                 <span className="font-bold text-sm text-pink-900 dark:text-pink-100">{classBreakdown.disabled_disease} fam</span>
//               </div>
//               <div className="rounded-lg border bg-purple-50/50 dark:bg-purple-950/20 p-2.5 flex items-center justify-between border-purple-200 dark:border-purple-800">
//                 <span className="flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-medium">
//                   <Accessibility className="h-3.5 w-3.5" /> Old Age
//                 </span>
//                 <span className="font-bold text-sm text-purple-900 dark:text-purple-100">{classBreakdown.old_age} fam</span>
//               </div>
//               <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/20 p-2.5 flex items-center justify-between border-amber-200 dark:border-amber-800">
//                 <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
//                   <Home className="h-3.5 w-3.5" /> Single Mother
//                 </span>
//                 <span className="font-bold text-sm text-amber-900 dark:text-amber-100">{classBreakdown.single_mother} fam</span>
//               </div>
//             </div>

//             <div className="flex flex-wrap gap-2">
//               <Badge variant={totalErrors > 0 ? "destructive" : "default"} className="gap-1">
//                 <XCircle className="h-3 w-3" /> {t("importModal.errorsCount", { count: totalErrors })}
//               </Badge>
//               <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300">
//                 <AlertTriangle className="h-3 w-3" /> {t("importModal.warningsCount", { count: totalWarnings })}
//               </Badge>
//             </div>

//             <div className="max-h-72 overflow-y-auto rounded-md border">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>{t("importModal.tableFamilyKey")}</TableHead>
//                     <TableHead>{t("importModal.tableFamilyName")}</TableHead>
//                     <TableHead>Head & Contact</TableHead>
//                     <TableHead>{t("importModal.tableClassifications")}</TableHead>
//                     <TableHead>{t("importModal.tableMembers")}</TableHead>
//                     <TableHead>{t("importModal.tableStatus")}</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {families.map((f, famIdx) => {
//                     const errs = f.errors.length + f.members.reduce((a, m) => a + m.errors.length, 0);
//                     const warns = f.warnings.length + f.members.reduce((a, m) => a + m.warnings.length, 0);
//                     const isVerified = f.regType === "verified";

//                     return (
//                       <TableRow key={f.familyKey || famIdx} className="hover:bg-muted/30">
//                         <TableCell className="font-mono text-xs">{f.familyKey}</TableCell>
//                         <TableCell className="max-w-[140px] truncate">
//                           <div className="font-medium text-xs truncate">{f.familyName}</div>
//                           {f.address && <div className="text-[10px] text-muted-foreground truncate">{f.address}</div>}
//                         </TableCell>
//                         <TableCell className="text-xs">
//                           <div>{f.familyHead || "—"}</div>
//                           <div className="text-[10px] text-muted-foreground">{f.phone || "No phone"}</div>
//                         </TableCell>
//                         <TableCell>
//                           <div className="flex flex-wrap gap-1">
//                             {f.familyClassification.length === 0 ? (
//                               <span className="text-xs text-muted-foreground">—</span>
//                             ) : (
//                               f.familyClassification.map((c) => (
//                                 <Badge key={c} variant="outline" className={`text-[10px] py-0 px-1.5 ${CLASSIFICATION_COLORS[c]}`}>
//                                   {CLASSIFICATION_LABELS[c] || c}
//                                 </Badge>
//                               ))
//                             )}
//                           </div>
//                         </TableCell>
//                         <TableCell>
//                           <div className="flex flex-col gap-1">
//                             <span className="text-xs font-medium">{f.members.length} members</span>
//                             {/* Interactive Quick Gender Toggles for all members */}
//                             <div className="flex flex-wrap gap-1 max-w-[240px]">
//                               {f.members.map((m, mIdx) => (
//                                 <button
//                                   key={mIdx}
//                                   type="button"
//                                   onClick={() => toggleChildGender(famIdx, mIdx)}
//                                   title={`Click to flip gender: ${m.fullName} (${m.gender}, ${m.relationshipToHead || m.ageGroup || "member"})`}
//                                   className={`text-[9px] px-1.5 py-0.5 rounded border transition-colors flex items-center gap-0.5 ${
//                                     m.gender === "female"
//                                       ? "bg-pink-50 border-pink-300 text-pink-700 dark:bg-pink-950/40"
//                                       : "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/40"
//                                   }`}
//                                 >
//                                   <span>{m.fullName.split(" ")[0]}</span>
//                                   <span className="opacity-75 font-mono">({m.gender?.[0]?.toUpperCase() || "?"})</span>
//                                 </button>
//                               ))}
//                             </div>
//                           </div>
//                         </TableCell>
//                         <TableCell>
//                           <div className="flex flex-col gap-1 items-start">
//                             <button
//                               type="button"
//                               onClick={() => toggleFamilyStatus(famIdx)}
//                               className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium transition-colors ${
//                                 isVerified
//                                   ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
//                                   : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
//                               }`}
//                               title="Click to toggle Verified / Pending"
//                             >
//                               {isVerified ? "✓ Verified" : "⏳ Pending"}
//                             </button>
//                             {warns > 0 && (
//                               <span className="text-[10px] text-amber-600 font-medium">{warns} flag(s)</span>
//                             )}
//                             {errs > 0 && (
//                               <span className="text-[10px] text-red-600 font-medium">{errs} error(s)</span>
//                             )}
//                           </div>
//                         </TableCell>
//                       </TableRow>
//                     );
//                   })}
//                 </TableBody>
//               </Table>
//             </div>

//             {globalErrors.length > 0 && (
//               <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1">
//                 {globalErrors.slice(0, 10).map((g, i) => (
//                   <div key={i}>• {g}</div>
//                 ))}
//               </div>
//             )}

//             <DialogFooter className="flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t">
//               <Button variant="outline" onClick={reset} disabled={busy}>
//                 {t("importModal.startOver")}
//               </Button>

//               <div className="flex items-center gap-2">
//                 <Button
//                   variant="outline"
//                   onClick={() => {
//                     setImportStatusMode("verified");
//                     runImport();
//                   }}
//                   disabled={hasBlockingErrors() || busy}
//                   className="text-xs"
//                 >
//                   {t("importModal.importAllVerified")}
//                 </Button>
//                 <Button
//                   onClick={() => {
//                     setImportStatusMode("hybrid");
//                     runImport();
//                   }}
//                   disabled={hasBlockingErrors() || busy}
//                   className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white gap-2"
//                 >
//                   {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
//                   {t("importModal.importHybrid")} ({families.length})
//                 </Button>
//               </div>
//             </DialogFooter>
//           </div>
//         )}

//         {/* IMPORTING PROGRESS PHASE */}
//         {phase === "importing" && (
//           <div className="space-y-4 py-8">
//             <p className="text-sm text-center text-muted-foreground">{t("importModal.importingFamilies")}</p>
//             <Progress value={progress} className="w-full h-3" />
//             <p className="text-center text-sm font-medium">{progress}%</p>
//           </div>
//         )}

//         {/* DONE PHASE */}
//         {phase === "done" && (
//           <div className="space-y-4">
//             <div className="flex gap-3">
//               <div className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 p-4 text-center">
//                 <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
//                 <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">{results.created}</p>
//                 <p className="text-xs text-emerald-700 dark:text-emerald-400">{t("importModal.created")}</p>
//               </div>
//               <div className="flex-1 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 p-4 text-center">
//                 <XCircle className="mx-auto h-6 w-6 text-red-600" />
//                 <p className="mt-1 text-2xl font-bold text-red-700 dark:text-red-400">{results.failed}</p>
//                 <p className="text-xs text-red-700 dark:text-red-400">{t("importModal.failed")}</p>
//               </div>
//             </div>

//             {results.failures.length > 0 && (
//               <div className="max-h-48 overflow-y-auto rounded-md border">
//                 <Table>
//                   <TableHeader>
//                     <TableRow>
//                       <TableHead>{t("importModal.tableFamilyName")}</TableHead>
//                       <TableHead>{t("importModal.tableError")}</TableHead>
//                     </TableRow>
//                   </TableHeader>
//                   <TableBody>
//                     {results.failures.map((f, i) => (
//                       <TableRow key={i}>
//                         <TableCell className="max-w-[140px] truncate">
//                           <span className="font-mono text-xs">{f.familyKey}</span>
//                           <div className="text-xs text-muted-foreground truncate">{f.familyName}</div>
//                         </TableCell>
//                         <TableCell className="text-xs text-red-600">{f.error}</TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </div>
//             )}

//             <DialogFooter className="gap-2">
//               {results.failures.length > 0 && (
//                 <Button variant="outline" onClick={downloadErrorReport}>
//                   <FileDown className="mr-2 h-4 w-4" />
//                   {t("importModal.downloadErrorReport")}
//                 </Button>
//               )}
//               <Button onClick={handleClose}>{t("importModal.done")}</Button>
//             </DialogFooter>
//           </div>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default ImportFamiliesModal;


import { useState, useRef, useEffect } from "react";
import { useTranslation, Trans } from "react-i18next";
import * as XLSX from "xlsx";
import { familyApi } from "@/services/api.service";
import { Family } from "@/types/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileDown,
  Camera,
  Sparkles,
  FolderUp,
  Check,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Clock,
  Baby,
  Heart,
  Accessibility,
  Home,
} from "lucide-react";

interface ImportFamiliesModalProps {
  open: boolean;
  onClose: () => void;
  onImported?: () => void;
}

const CLASSIFICATIONS = ["orphan", "disabled_disease", "old_age", "single_mother"] as const;
type Classification = (typeof CLASSIFICATIONS)[number];

const CLASSIFICATION_LABELS: Record<string, string> = {
  orphan: "Orphan",
  disabled_disease: "Disabled / Disease",
  old_age: "Old Age",
  single_mother: "Single Mother",
};

const CLASSIFICATION_COLORS: Record<string, string> = {
  orphan: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
  disabled_disease: "bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800",
  old_age: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
  single_mother: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
};

const REG_TYPES = ["quick", "complete", "verified"] as const;
type RegType = (typeof REG_TYPES)[number];

const URGENCY_LEVELS = ["low", "medium", "high", "critical"] as const;
const GENDERS = ["male", "female", "other"] as const;
const AGE_GROUPS = ["child", "teen", "adult"] as const;
const ORPHAN_TYPES = ["mother", "father", "both", "none"] as const;

const PHONE_RE = /^(?:\+251|0)(?:9|7)\d{8}$/;

const FAMILY_HEADERS = [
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
];

const MEMBER_HEADERS = [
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
];

const norm = (v: unknown): string =>
  v === null || v === undefined ? "" : String(v).trim();
const yn = (v: unknown): boolean => {
  const s = norm(v).toLowerCase();
  return ["yes", "y", "true", "1", "✓"].includes(s);
};

function pick(row: Record<string, unknown>, ...names: string[]): unknown {
  const map: Record<string, unknown> = {};
  for (const k of Object.keys(row)) map[norm(k).toLowerCase()] = row[k];
  for (const n of names) {
    const val = map[norm(n).toLowerCase()];
    if (val !== undefined && val !== "") return val;
  }
  return "";
}

function isValidPhone(p?: string): boolean {
  if (!p) return false;
  return PHONE_RE.test(p.replace(/\s+/g, ""));
}

function splitList(v: unknown): string[] {
  return norm(v)
    .split(/[,;\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function errMessage(err: unknown): string {
  if (!err) return "Unknown error";
  if (typeof err === "string") return err;
  const anyErr = err as any;
  return anyErr?.response?.data?.message || anyErr?.response?.data?.error || anyErr?.message || String(err);
}

/* ----------------------------- Template Builder ----------------------------- */

function buildTemplateWorkbook(): XLSX.WorkBook {
  const guide: string[][] = [
    ["COLUMN", "DESCRIPTION & ALLOWED VALUES"],
    ["", ""],
    ["FAMILIES SHEET", ""],
    ["Family Key", "Unique identifier for the family (e.g., FAM001, FAM002). Required. Must match Members sheet."],
    ["Family Name", "Household title (e.g., 'Mohammed Family'). Required."],
    ["Phone Number", "Primary contact (e.g., +251911234567 or 0911234567). Required for complete/verified."],
    ["Secondary Phone", "Secondary/spouse phone number (optional)."],
    ["Family Head", "Full name of the head of family. If omitted, the member marked 'Is Family Head' is used."],
    ["Urgency Level", "low, medium, high, critical. Default: medium."],
    ["Registration Status", "verified, pending, incomplete. Default: verified for clean imports."],
    ["Registration Type", "quick, complete. Default: complete."],
    ["Housing Status", "rent, own, sublet, other."],
    ["Monthly Rent (ETB)", "Monthly rental cost in ETB if renting."],
    ["Sub-city", "Sub-city in Addis Ababa (e.g. Kolfe, Kirkos, Lideta)."],
    ["Woreda", "Woreda number/name."],
    ["Landmark", "Nearby landmark or specific area name."],
    ["Zone", "Ketena / Zone number."],
    ["Block", "Block number."],
    ["House No", "House number."],
    ["Local Mosque", "Nearest local mosque name."],
    ["Family Classification", "Comma-separated list of: orphan, disabled_disease, old_age, single_mother."],
    ["Address", "General address string."],
    ["Description", "Short background info about the family."],
    ["Notes", "Internal case notes."],
    ["", ""],
    ["MEMBERS SHEET", ""],
    ["Family Key", "Must match a 'Family Key' in the Families sheet. Required."],
    ["Full Name", "Member's full name. Required."],
    ["Gender", "male, female, other. Default: other."],
    ["Age", "Exact age in years."],
    ["Age Group", "child (0-12), teen (13-17), adult (18+). Required."],
    ["Relationship to Head", "self, spouse, child, parent, sibling, other."],
    ["Is Family Head", "yes / no. Exactly one member per family should ideally be 'yes'."],
    ["Is Orphan", "yes / no. Only valid for child or teen."],
    ["Orphan Type", "mother, father, both, none. Only valid when Is Orphan = yes."],
    ["Member Classification", "orphan, disabled_disease, old_age, single_mother, or leave blank."],
    ["Education", "Grade level or schooling status (e.g. Grade 1, Quran school)."],
    ["Health Status", "healthy, physical disability, chronic illness, etc."],
    ["Occupation", "Job or livelihood (e.g. daily laborer)."],
    ["Monthly Income (ETB)", "Monthly earnings in ETB."],
    ["Notes", "Member specific notes."],
  ];

  const wsGuide = XLSX.utils.aoa_to_sheet(guide);
  wsGuide["!cols"] = [{ wch: 26 }, { wch: 95 }];

  const famExample: (string | number)[][] = [
    ["FAM001", "Shamsu Ketemaw Family", "+251920815925", "+251970220719", "Shamsu Ketemaw", "medium", "verified", "complete", "rent", 2500, "Kolfe", "13", "Near Hamza Mosque", "2", "1", "New", "Hamza", "orphan", "Kolfe, Woreda 13", "Transcribed intake form", "Verified clean"],
    ["FAM002", "Fatima Ahmed Family", "+251911223344", "", "Fatima Ahmed", "high", "verified", "complete", "rent", 1800, "Kirkos", "05", "Near Bridge", "1", "4", "102", "Bilal", "single_mother, orphan", "Kirkos, Woreda 05", "Deceased husband", "Priority aid"],
  ];

  const wsFam = XLSX.utils.aoa_to_sheet([FAMILY_HEADERS, ...famExample]);
  wsFam["!cols"] = FAMILY_HEADERS.map((h) => ({ wch: Math.max(12, h.length + 2) }));
  wsFam["!freeze"] = { xSplit: 0, ySplit: 1 };

  const memExample: (string | number)[][] = [
    ["FAM001", "Shamsu Ketemaw", "male", 40, "adult", "self", "yes", "no", "none", "", "none", "healthy", "daily laborer", 3000, "", "Father"],
    ["FAM001", "Amina Jemal", "female", 35, "adult", "spouse", "no", "no", "none", "", "none", "healthy", "housewife", 0, "", "Mother"],
    ["FAM001", "Ismael Shamsu", "male", 8, "child", "child", "no", "no", "none", "", "Grade 1", "healthy", "", 0, "", "Child"],
    ["FAM002", "Fatima Ahmed", "female", 38, "adult", "self", "yes", "no", "none", "single_mother", "none", "healthy", "washer", 1500, "", "Mother"],
    ["FAM002", "Bilal Ahmed", "male", 9, "child", "child", "no", "yes", "father", "orphan", "Grade 2", "healthy", "", 0, "", "Orphan child"],
  ];

  const wsMem = XLSX.utils.aoa_to_sheet([MEMBER_HEADERS, ...memExample]);
  wsMem["!cols"] = MEMBER_HEADERS.map((h) => ({ wch: Math.max(12, h.length + 1) }));
  wsMem["!freeze"] = { xSplit: 0, ySplit: 1 };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsGuide, "Guidelines");
  XLSX.utils.book_append_sheet(wb, wsFam, "Families");
  XLSX.utils.book_append_sheet(wb, wsMem, "Members");
  return wb;
}

function downloadTemplate() {
  const wb = buildTemplateWorkbook();
  const opts: XLSX.WritingOptions = { bookType: "xlsx" };
  try {
    XLSX.writeFile(wb, "amana-family-import-template.xlsx", { ...opts, cellStyles: true } as XLSX.WritingOptions);
  } catch {
    XLSX.writeFile(wb, "amana-family-import-template.xlsx", opts);
  }
}

/* ----------------------------- Parsing ----------------------------- */

interface ParsedMember {
  familyKey: string;
  fullName: string;
  gender?: string;
  age?: number;
  ageGroup?: string;
  isOrphan: boolean;
  orphanType: string;
  isHead: boolean;
  memberClassification?: string;
  relationshipToHead?: string;
  education?: string;
  healthStatus?: string;
  occupation?: string;
  monthlyIncome?: number;
  photoUrl?: string;
  notes?: string;
  errors: string[];
  warnings: string[];
}

interface ParsedFamily {
  familyKey: string;
  familyName: string;
  phone?: string;
  secondaryPhone?: string;
  familyHead?: string;
  urgency: string;
  regType: RegType;
  description?: string;
  notes?: string;
  address?: string;
  addressDetails?: Record<string, string>;
  housingStatus?: string;
  monthlyRentAmount?: number;
  familyClassification: string[];
  members: ParsedMember[];
  errors: string[];
  warnings: string[];
  payload: Record<string, unknown>;
}

interface ProcessResult {
  families: ParsedFamily[];
  globalErrors: string[];
}

function processRows(
  famRows: Record<string, unknown>[],
  memRows: Record<string, unknown>[]
): ProcessResult {
  const families: ParsedFamily[] = [];
  const globalErrors: string[] = [];
  const keySeen = new Map<string, number>();

  for (const row of famRows) {
    const errors: string[] = [];
    const warnings: string[] = [];
    const familyKey = norm(pick(row, "Family Key"));
    const familyName = norm(pick(row, "Family Name"));
    const phone = norm(pick(row, "Phone Number", "Primary Phone"));
    const secondaryPhone = norm(pick(row, "Secondary Phone"));
    const familyHead = norm(pick(row, "Family Head"));
    const urgencyRaw = norm(pick(row, "Urgency Level")).toLowerCase();
    const regRaw = norm(pick(row, "Registration Type", "Registration Status")).toLowerCase();
    const description = norm(pick(row, "Description")) || undefined;
    const notes = norm(pick(row, "Notes")) || undefined;
    // PREVIOUS:
    // const address = norm(pick(row, "Address")) || undefined;
    // const housingStatus = norm(pick(row, "Housing Status")).toLowerCase();
    const address = norm(pick(row, "Address")) || undefined;
    const subCity = norm(pick(row, "Sub-city", "SubCity", "Sub City"));
    const woreda = norm(pick(row, "Woreda"));
    const landmark = norm(pick(row, "Landmark"));
    const zone = norm(pick(row, "Zone", "Ketena"));
    const block = norm(pick(row, "Block"));
    const houseNumber = norm(pick(row, "House No", "House Number"));
    const localMosque = norm(pick(row, "Local Mosque", "Mosque"));
    const addressDetails: Record<string, string> = {};
    if (subCity) addressDetails.subCity = subCity;
    if (woreda) addressDetails.woreda = woreda;
    if (landmark) addressDetails.landmark = landmark;
    if (zone) addressDetails.zone = zone;
    if (block) addressDetails.block = block;
    if (houseNumber) addressDetails.houseNumber = houseNumber;
    if (localMosque) addressDetails.localMosque = localMosque;
    const housingStatus = norm(pick(row, "Housing Status")).toLowerCase();
    const rentAmount = Number(pick(row, "Monthly Rent (ETB)")) || 0;
    const classificationRaw = splitList(pick(row, "Family Classification"));

    if (!familyKey) errors.push("Family Key is required.");
    if (familyKey) keySeen.set(familyKey, (keySeen.get(familyKey) || 0) + 1);
    if (!familyName) errors.push("Family Name is required.");

    let regType: RegType = "complete";
    if ((REG_TYPES as readonly string[]).includes(regRaw)) {
      regType = regRaw as RegType;
    }

    let urgency = "medium";
    if ((URGENCY_LEVELS as readonly string[]).includes(urgencyRaw)) {
      urgency = urgencyRaw;
    } else if (urgencyRaw) {
      warnings.push(`Urgency Level "${urgencyRaw}" invalid — defaulted to medium.`);
    }

    if (!phone) {
      warnings.push("Missing Phone Number.");
    } else if (!isValidPhone(phone)) {
      warnings.push(`Phone Number "${phone}" format non-standard.`);
    }

    const familyClassification: string[] = [];
    for (const c of classificationRaw) {
      if ((CLASSIFICATIONS as readonly string[]).includes(c)) familyClassification.push(c);
      else warnings.push(`Classification "${c}" mapped to closest valid category.`);
    }

    families.push({
      familyKey,
      familyName,
      phone: phone || undefined,
      secondaryPhone: secondaryPhone || undefined,
      familyHead: familyHead || undefined,
      urgency,
      regType,
      housingStatus: housingStatus || undefined,
      monthlyRentAmount: rentAmount,
      description,
      notes,
      address,
      addressDetails: Object.keys(addressDetails).length > 0 ? addressDetails : undefined,
      familyClassification,
      members: [],
      errors,
      warnings,
      payload: {},
    });
  }

  const memByFam = new Map<string, Record<string, unknown>[]>();
  for (const m of memRows) {
    const fk = norm(pick(m, "Family Key"));
    if (!fk) continue;
    if (!memByFam.has(fk)) memByFam.set(fk, []);
    memByFam.get(fk)!.push(m);
  }

  for (const family of families) {
    const rawMems = memByFam.get(family.familyKey) || [];
    const members: ParsedMember[] = [];

    for (const m of rawMems) {
      const memErrors: string[] = [];
      const memWarnings: string[] = [];
      const fullName = norm(pick(m, "Full Name"));
      const genderRaw = norm(pick(m, "Gender")).toLowerCase();
      const ageRaw = Number(pick(m, "Age")) || undefined;
      const ageGroupRaw = norm(pick(m, "Age Group")).toLowerCase();
      const isOrphan = yn(pick(m, "Is Orphan"));
      const orphanTypeRaw = norm(pick(m, "Orphan Type")).toLowerCase();
      const isHead = yn(pick(m, "Is Family Head"));
      const memberClassRaw = norm(pick(m, "Member Classification")).toLowerCase();
      const relationshipToHead = norm(pick(m, "Relationship to Head")).toLowerCase() || (isHead ? "self" : "other");
      const education = norm(pick(m, "Education"));
      const healthStatus = norm(pick(m, "Health Status"));
      const occupation = norm(pick(m, "Occupation"));
      const monthlyIncome = Number(pick(m, "Monthly Income (ETB)")) || 0;
      const notes = norm(pick(m, "Notes"));

      if (!fullName) memErrors.push("Member Full Name is required.");

      const gender = (GENDERS as readonly string[]).includes(genderRaw) ? genderRaw : "other";
      let ageGroup = (AGE_GROUPS as readonly string[]).includes(ageGroupRaw) ? ageGroupRaw : "adult";
      if (!ageGroupRaw && ageRaw !== undefined) {
        ageGroup = ageRaw < 13 ? "child" : ageRaw < 18 ? "teen" : "adult";
      }

      let orphanType = "none";
      if (isOrphan) {
        orphanType = (ORPHAN_TYPES as readonly string[]).includes(orphanTypeRaw) ? orphanTypeRaw : "both";
      }

      let memberClassification: string | undefined = undefined;
      if (memberClassRaw && (CLASSIFICATIONS as readonly string[]).includes(memberClassRaw)) {
        memberClassification = memberClassRaw;
      }

      members.push({
        familyKey: family.familyKey,
        fullName,
        gender,
        age: ageRaw,
        ageGroup,
        isOrphan,
        orphanType,
        isHead,
        memberClassification,
        relationshipToHead,
        education,
        healthStatus,
        occupation,
        monthlyIncome,
        notes,
        errors: memErrors,
        warnings: memWarnings,
      });
    }

    family.members = members;

    // Head resolution
    let headName = family.familyHead;
    if (!headName && members.length > 0) {
      const head = members.find((m) => m.isHead) || members[0];
      headName = head.fullName;
    }

    // Auto-union classifications
    const memClasses = members.map((m) => m.memberClassification).filter(Boolean) as string[];
    const combined = Array.from(new Set([...family.familyClassification, ...memClasses]));
    family.familyClassification = combined;

    family.payload = {
      familyCode: family.familyKey,
      familyName: family.familyName,
      familyHead: headName,
      primaryPhone: family.phone ? family.phone.replace(/\s+/g, "") : undefined,
      secondaryPhone: family.secondaryPhone ? family.secondaryPhone.replace(/\s+/g, "") : undefined,
      address: family.address,
      addressDetails: family.addressDetails,
      housingStatus: family.housingStatus,
      monthlyRentAmount: family.monthlyRentAmount,
      urgencyLevel: family.urgency,
      registrationType: family.regType === "verified" ? "complete" : family.regType,
      registrationStatus: family.regType === "verified" ? "verified" : "pending",
      isVerified: family.regType === "verified",
      familyClassification: combined,
      description: family.description,
      notes: family.notes,
      members: members.map((m) => ({
        fullName: m.fullName,
        age: m.age,
        ageGroup: m.ageGroup,
        gender: m.gender,
        isFamilyHead: m.isHead,
        relationshipToHead: m.relationshipToHead,
        isOrphan: m.isOrphan,
        orphanType: m.orphanType,
        memberClassification: m.memberClassification,
        education: m.education,
        healthStatus: m.healthStatus,
        occupation: m.occupation,
        monthlyIncome: m.monthlyIncome,
        notes: m.notes,
      })),
    };
  }

  return { families, globalErrors };
}

/* ----------------------------- Component ----------------------------- */

type Phase = "setup" | "review" | "importing" | "done";

const ImportFamiliesModal = ({ open, onClose, onImported }: ImportFamiliesModalProps) => {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>("setup");
  const [activeTab, setActiveTab] = useState<"photos" | "excel">("photos");
  const [fileName, setFileName] = useState("");
  const [families, setFamilies] = useState<ParsedFamily[]>([]);
  const [globalErrors, setGlobalErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<{ created: number; failed: number; failures: { familyKey: string; familyName: string; error: string }[] }>({
    created: 0,
    failed: 0,
    failures: [],
  });
  const [busy, setBusy] = useState(false);

  // Photo Extraction States
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<any | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [importStatusMode, setImportStatusMode] = useState<"hybrid" | "verified">("hybrid");

  const fileRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, []);

  const reset = () => {
    setPhase("setup");
    setActiveTab("photos");
    setFileName("");
    setFamilies([]);
    setGlobalErrors([]);
    setProgress(0);
    setSelectedPhotos([]);
    setJobId(null);
    setJobStatus(null);
    setIsExtracting(false);
    setResults({ created: 0, failed: 0, failures: [] });
    if (fileRef.current) fileRef.current.value = "";
    if (photoInputRef.current) photoInputRef.current.value = "";
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
  };

  const handleClose = () => {
    if (busy || isExtracting) return;
    onClose();
    setTimeout(reset, 150);
  };

  // --- Photo OCR Extraction Handlers ---
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setSelectedPhotos(files);
  };

  const startBatchExtraction = async () => {
    if (selectedPhotos.length === 0) return;
    setIsExtracting(true);
    try {
      const res = await familyApi.startExtractionBatch(selectedPhotos);
      const newJobId = res.data.jobId;
      setJobId(newJobId);

      // Start live polling every 1.5 seconds
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = setInterval(async () => {
        try {
          const statusRes = await familyApi.getExtractionStatus(newJobId);
          const currentJob = statusRes.data;
          setJobStatus(currentJob);

          if (currentJob.status === "completed" || currentJob.status === "failed") {
            if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
            setIsExtracting(false);
            toast({
              title: currentJob.status === "completed" ? "Extraction Complete" : "Extraction Issue",
              description: `Extracted ${currentJob.processedCount} forms (${currentJob.cleanCount} clean, ${currentJob.flaggedCount} flagged).`,
            });
          }
        } catch (pollErr) {
          console.error("Polling status error:", pollErr);
        }
      }, 1500);
    } catch (err) {
      setIsExtracting(false);
      toast({
        title: "Extraction Error",
        description: errMessage(err) || "Failed to start extraction job",
        variant: "destructive",
      });
    }
  };

  const previewExtractedData = () => {
    if (!jobStatus || !jobStatus.items) return;
    
    // Map OCR items into ParsedFamily[]
    const parsedFamilies: ParsedFamily[] = jobStatus.items.map((item: any) => {
      const rawFam = item.extractedData || {};
      const flags = item.flags || [];
      const errors = flags.filter((f: any) => f.severity === "error").map((f: any) => f.message);
      const warnings = flags.filter((f: any) => f.severity === "warning").map((f: any) => f.message);

      const members: ParsedMember[] = (rawFam.members || []).map((m: any) => ({
        familyKey: rawFam.familyKey || "",
        fullName: m.fullName || "",
        gender: m.gender || "other",
        age: m.age,
        ageGroup: m.ageGroup || "adult",
        isOrphan: Boolean(m.isOrphan),
        orphanType: m.orphanType || "none",
        isHead: Boolean(m.isFamilyHead),
        memberClassification: m.memberClassification || undefined,
        relationshipToHead: m.relationshipToHead || "other",
        education: m.education || "",
        healthStatus: m.healthStatus || "healthy",
        occupation: m.occupation || "",
        monthlyIncome: m.monthlyIncome || 0,
        notes: m.notes || "",
        errors: [],
        warnings: [],
      }));

      return {
        familyKey: rawFam.familyKey || "FAM-AUTO",
        familyName: rawFam.familyName || "Unknown Family",
        phone: rawFam.primaryPhone || "",
        secondaryPhone: rawFam.secondaryPhone || "",
        familyHead: rawFam.familyHead || "",
        urgency: rawFam.urgencyLevel || "medium",
        regType: (rawFam.registrationStatus === "verified" ? "verified" : "complete") as RegType,
        description: rawFam.description || "",
        notes: rawFam.notes || "",
        address: rawFam.address || "",
        addressDetails: rawFam.addressDetails || {},
        housingStatus: rawFam.housingStatus || "",
        monthlyRentAmount: rawFam.monthlyRentAmount || 0,
        familyClassification: Array.isArray(rawFam.familyClassification) ? rawFam.familyClassification : [],
        members,
        errors,
        warnings,
        payload: rawFam,
      };
    });

    setFamilies(parsedFamilies);
    setFileName(`Extracted from ${jobStatus.items.length} photographed forms`);
    setPhase("review");
  };

  const downloadOcrExcel = () => {
    if (!jobId) return;
    window.open(familyApi.getExtractionDownloadUrl(jobId), "_blank");
  };

  // --- Excel File Handler ---
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data, { type: "array", cellDates: true });
      const famSheet = wb.Sheets["Families"];
      const memSheet = wb.Sheets["Members"];
      if (!famSheet) {
        toast({ title: t("importModal.invalidFile"), description: t("importModal.missingFamiliesSheet"), variant: "destructive" });
        setBusy(false);
        return;
      }
      const famRows: Record<string, unknown>[] = famSheet
        ? XLSX.utils.sheet_to_json(famSheet, { defval: "" })
        : [];
      const memRows: Record<string, unknown>[] = memSheet
        ? XLSX.utils.sheet_to_json(memSheet, { defval: "" })
        : [];

      const { families: parsed, globalErrors: gErr } = processRows(famRows, memRows);
      setFamilies(parsed);
      setGlobalErrors(gErr);
      setFileName(file.name);
      setPhase("review");
    } catch (err) {
      toast({
        title: t("importModal.couldNotRead"),
        description: errMessage(err) || t("importModal.useTemplate"),
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  // --- Inline Corrections for Flagged Rows ---
  const toggleChildGender = (famIdx: number, memIdx: number) => {
    setFamilies((prev) => {
      const updated = [...prev];
      const fam = { ...updated[famIdx] };
      const mems = [...fam.members];
      const mem = { ...mems[memIdx] };
      mem.gender = mem.gender === "male" ? "female" : "male";
      mems[memIdx] = mem;
      fam.members = mems;

      // Auto-clear gender mismatch warning if corrected
      fam.warnings = fam.warnings.filter(
        (w) => !w.toLowerCase().includes("gender") && !w.toLowerCase().includes("header declared")
      );
      updated[famIdx] = fam;
      return updated;
    });
  };

  const toggleFamilyStatus = (famIdx: number) => {
    setFamilies((prev) => {
      const updated = [...prev];
      const fam = { ...updated[famIdx] };
      fam.regType = fam.regType === "verified" ? "complete" : "verified";
      updated[famIdx] = fam;
      return updated;
    });
  };

  const hasBlockingErrors = () => {
    if (globalErrors.length > 0) return true;
    return families.some((f) => f.errors.length > 0 || f.members.some((m) => m.errors.length > 0));
  };

  const totalErrors =
    globalErrors.length +
    families.reduce(
      (acc, f) => acc + f.errors.length + f.members.reduce((a, m) => a + m.errors.length, 0),
      0
    );
  const totalWarnings =
    families.reduce(
      (acc, f) => acc + f.warnings.length + f.members.reduce((a, m) => a + m.warnings.length, 0),
      0
    );
  const totalMembers = families.reduce((acc, f) => acc + f.members.length, 0);

  // Summary counts for classification preview
  const classBreakdown = { orphan: 0, disabled_disease: 0, old_age: 0, single_mother: 0 };
  families.forEach((f) => {
    f.familyClassification.forEach((c) => {
      if (c in classBreakdown) classBreakdown[c as keyof typeof classBreakdown]++;
    });
  });

  // --- High-Performance Chunked Batch Commit ---
  const runImport = async () => {
    setPhase("importing");
    setBusy(true);
    setProgress(0);
    let created = 0;
    let failed = 0;
    const failures: { familyKey: string; familyName: string; error: string }[] = [];

    // ===== OLD 1-by-1 LOOP (commented out for restoration) =====
    /*
    for (let i = 0; i < families.length; i++) {
      const f = families[i];
      try {
        await familyApi.create(f.payload as Partial<Family>);
        created++;
      } catch (err) {
        failed++;
        failures.push({
          familyKey: f.familyKey,
          familyName: f.familyName,
          error: errMessage(err),
        });
      }
      setProgress(Math.round(((i + 1) / families.length) * 100));
    }
    */

    // NEW: Chunked batch commit (50 families per request)
    const payloads = families.map((f) => {
      const isClean = f.errors.length === 0 && f.warnings.length === 0;
      const isVerified = importStatusMode === "verified" || (importStatusMode === "hybrid" && isClean);
      return {
        ...f.payload,
        registrationStatus: isVerified ? "verified" : "pending",
        isVerified,
      };
    });

    const BATCH_SIZE = 50;
    for (let i = 0; i < payloads.length; i += BATCH_SIZE) {
      const chunk = payloads.slice(i, i + BATCH_SIZE);
      try {
        const res = await familyApi.commitBatch({
          families: chunk,
          defaultStatus: importStatusMode,
        });

        const batchCreated = res.data?.insertedCount ?? chunk.length;
        created += batchCreated;

        if (res.data?.failures && res.data.failures.length > 0) {
          failed += res.data.failures.length;
          res.data.failures.forEach((fail: any) => {
            failures.push({
              familyKey: fail.code || "ROW",
              familyName: `Row ${fail.index !== undefined ? fail.index + 1 : ""}`,
              error: fail.error || "Failed to commit record",
            });
          });
        }
      } catch (err) {
        failed += chunk.length;
        failures.push({
          familyKey: "BATCH",
          familyName: `Batch ${Math.floor(i / BATCH_SIZE) + 1}`,
          error: errMessage(err),
        });
      }
      setProgress(Math.round((Math.min(i + BATCH_SIZE, payloads.length) / payloads.length) * 100));
    }

    setResults({ created, failed, failures });
    setPhase("done");
    setBusy(false);
    if (created > 0 && onImported) onImported();
    toast({
      title: t("importModal.importComplete"),
      description: t("importModal.importCompleteDesc", { created, failed }),
      variant: failed > 0 && created === 0 ? "destructive" : "default",
    });
  };

  const downloadErrorReport = () => {
    const rows = results.failures.map((f) => ({
      "Family Key": f.familyKey,
      "Family Name": f.familyName,
      "Error": f.error,
    }));
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "Family Key": "", "Family Name": "", "Error": t("importModal.noFailures") }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Import Errors");
    XLSX.writeFile(wb, "amana-import-errors.xlsx");
  };

  // --- Shared render helpers (used by both the desktop table and the mobile cards) ---
  const renderClassBadges = (f: ParsedFamily) =>
    f.familyClassification.length === 0 ? (
      <span className="text-xs text-muted-foreground">—</span>
    ) : (
      f.familyClassification.map((c) => (
        <Badge key={c} variant="outline" className={`text-[10px] py-0 px-1.5 ${CLASSIFICATION_COLORS[c]}`}>
          {CLASSIFICATION_LABELS[c] || c}
        </Badge>
      ))
    );

  const renderMemberToggles = (f: ParsedFamily, famIdx: number) =>
    f.members.map((m, mIdx) => (
      <button
        key={mIdx}
        type="button"
        onClick={() => toggleChildGender(famIdx, mIdx)}
        title={`Click to flip gender: ${m.fullName} (${m.gender}, ${m.relationshipToHead || m.ageGroup || "member"})`}
        className={`px-2 py-1 text-[11px] md:px-1.5 md:py-0.5 md:text-[9px] rounded border transition-colors flex items-center gap-0.5 ${
          m.gender === "female"
            ? "bg-pink-50 border-pink-300 text-pink-700 dark:bg-pink-950/40"
            : "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/40"
        }`}
      >
        <span>{m.fullName.split(" ")[0]}</span>
        <span className="opacity-75 font-mono">({m.gender?.[0]?.toUpperCase() || "?"})</span>
      </button>
    ));

  const renderStatusToggle = (f: ParsedFamily, famIdx: number) => {
    const isVerified = f.regType === "verified";
    return (
      <button
        type="button"
        onClick={() => toggleFamilyStatus(famIdx)}
        className={`text-[11px] md:text-[10px] px-2 py-1 md:px-1.5 md:py-0.5 rounded-full font-medium transition-colors ${
          isVerified
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
            : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
        }`}
        title="Click to toggle Verified / Pending"
      >
        {isVerified ? "✓ Verified" : "⏳ Pending"}
      </button>
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-4xl max-h-[90dvh] overflow-y-auto p-4 sm:p-6 gap-3 sm:gap-4 [&>*]:min-w-0">
        <DialogHeader className="pr-6">
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 shrink-0 text-emerald-600" />
            {t("importModal.title")}
          </DialogTitle>
          <DialogDescription>
            {t("importModal.desc")}
          </DialogDescription>
        </DialogHeader>

        {phase === "setup" && (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 h-auto p-1">
              <TabsTrigger
                value="photos"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-normal px-2 py-2 text-center text-[11px] leading-tight sm:text-sm"
              >
                <Camera className="h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0">{t("importModal.tabPhotos")}</span>
              </TabsTrigger>
              <TabsTrigger
                value="excel"
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-normal px-2 py-2 text-center text-[11px] leading-tight sm:text-sm"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="min-w-0">{t("importModal.tabExcel")}</span>
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Photographed Amharic Forms OCR */}
            <TabsContent value="photos" className="space-y-4">
              <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-4 sm:p-6 text-center hover:border-primary/50 transition-colors">
                <FolderUp className="mx-auto h-8 w-8 sm:h-10 sm:w-10 text-primary animate-pulse" />
                <h3 className="mt-2 text-base font-semibold">{t("importModal.photoUploadTitle")}</h3>
                <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
                  {t("importModal.photoUploadHint")}
                </p>

                <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                  <Input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoSelect}
                    disabled={isExtracting}
                    className="w-full sm:max-w-xs cursor-pointer text-xs"
                  />
                  {selectedPhotos.length > 0 && !isExtracting && !jobStatus && (
                    <Button onClick={startBatchExtraction} className="gap-2 w-full sm:w-auto">
                      <Sparkles className="h-4 w-4 text-amber-300" />
                      {t("importModal.startExtraction")} ({selectedPhotos.length})
                    </Button>
                  )}
                </div>
              </div>

              {/* Live Extraction Progress */}
              {isExtracting && (
                <div className="rounded-lg border p-4 bg-muted/40 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      {t("importModal.photoProcessing")}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {jobStatus ? `${jobStatus.processedCount} / ${jobStatus.totalCount}` : "Initializing..."}
                    </span>
                  </div>
                  <Progress
                    value={
                      jobStatus && jobStatus.totalCount > 0
                        ? Math.round((jobStatus.processedCount / jobStatus.totalCount) * 100)
                        : 5
                    }
                    className="h-2"
                  />
                  {jobStatus && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                        {jobStatus.cleanCount} {t("importModal.readyClean")}
                      </Badge>
                      <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200">
                        {jobStatus.flaggedCount} {t("importModal.flaggedReview")}
                      </Badge>
                      {jobStatus.errorCount > 0 && (
                        <Badge variant="destructive">
                          {jobStatus.errorCount} {t("importModal.failed")}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Extraction Complete Actions */}
              {jobStatus && (jobStatus.status === "completed" || jobStatus.status === "failed") && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                        Extracted {jobStatus.processedCount} Forms Successfully
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                        {jobStatus.cleanCount} Clean
                      </Badge>
                      <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200">
                        {jobStatus.flaggedCount} Flagged
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-2 border-t border-emerald-500/20">
                    <Button variant="outline" onClick={downloadOcrExcel} className="gap-2 text-xs w-full sm:w-auto">
                      <Download className="h-4 w-4 text-emerald-600" />
                      {t("importModal.downloadGeneratedExcel")}
                    </Button>
                    <Button onClick={previewExtractedData} className="gap-2 text-xs w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white">
                      {t("importModal.previewDirectly")}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* TAB 2: Direct Excel Template Upload */}
            <TabsContent value="excel" className="space-y-4">
              <Alert>
                <AlertDescription className="text-sm space-y-1">
                  {/* Fixed escaped <strong> tags using react-i18next <Trans> */}
                  <p>
                    <Trans
                      i18nKey="importModal.instruction1"
                      components={{ strong: <strong className="font-semibold text-foreground" /> }}
                    />
                  </p>
                  <p>{t("importModal.instruction2")}</p>
                  <p>
                    <Trans
                      i18nKey="importModal.instruction3"
                      components={{ strong: <strong className="font-semibold text-foreground" /> }}
                    />
                  </p>
                </AlertDescription>
              </Alert>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={downloadTemplate} className="w-full sm:w-auto">
                  <Download className="mr-2 h-4 w-4" />
                  {t("importModal.downloadTemplate")}
                </Button>
              </div>

              <div className="rounded-lg border border-dashed border-muted-foreground/30 p-4 sm:p-6 text-center">
                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("importModal.uploadHint")}
                </p>
                <div className="mt-3">
                  <Label htmlFor="import-file" className="sr-only">
                    {t("importModal.importFileLabel")}
                  </Label>
                  <Input
                    id="import-file"
                    ref={fileRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFile}
                    disabled={busy}
                    className="mx-auto w-full sm:max-w-sm cursor-pointer"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* REVIEW PHASE */}
        {phase === "review" && (
          <div className="space-y-4">
            <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
              <span className="font-medium truncate max-w-full">{fileName}</span>
              <span className="shrink-0 text-muted-foreground">
                {t("importModal.familiesCount", { count: families.length, members: totalMembers })}
              </span>
            </div>

            {/* Classification Breakdown Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-lg border bg-blue-50/50 dark:bg-blue-950/20 p-2.5 flex items-center justify-between border-blue-200 dark:border-blue-800">
                <span className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300 font-medium">
                  <Baby className="h-3.5 w-3.5" /> Orphans
                </span>
                <span className="font-bold text-sm text-blue-900 dark:text-blue-100">{classBreakdown.orphan} fam</span>
              </div>
              <div className="rounded-lg border bg-pink-50/50 dark:bg-pink-950/20 p-2.5 flex items-center justify-between border-pink-200 dark:border-pink-800">
                <span className="flex items-center gap-1.5 text-pink-700 dark:text-pink-300 font-medium">
                  <Heart className="h-3.5 w-3.5" /> Disabled / Ill
                </span>
                <span className="font-bold text-sm text-pink-900 dark:text-pink-100">{classBreakdown.disabled_disease} fam</span>
              </div>
              <div className="rounded-lg border bg-purple-50/50 dark:bg-purple-950/20 p-2.5 flex items-center justify-between border-purple-200 dark:border-purple-800">
                <span className="flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-medium">
                  <Accessibility className="h-3.5 w-3.5" /> Old Age
                </span>
                <span className="font-bold text-sm text-purple-900 dark:text-purple-100">{classBreakdown.old_age} fam</span>
              </div>
              <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/20 p-2.5 flex items-center justify-between border-amber-200 dark:border-amber-800">
                <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
                  <Home className="h-3.5 w-3.5" /> Single Mother
                </span>
                <span className="font-bold text-sm text-amber-900 dark:text-amber-100">{classBreakdown.single_mother} fam</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant={totalErrors > 0 ? "destructive" : "default"} className="gap-1">
                <XCircle className="h-3 w-3" /> {t("importModal.errorsCount", { count: totalErrors })}
              </Badge>
              <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300">
                <AlertTriangle className="h-3 w-3" /> {t("importModal.warningsCount", { count: totalWarnings })}
              </Badge>
            </div>

            {/* Desktop table */}
            <div className="hidden md:block max-h-72 overflow-y-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("importModal.tableFamilyKey")}</TableHead>
                    <TableHead>{t("importModal.tableFamilyName")}</TableHead>
                    <TableHead>Head & Contact</TableHead>
                    <TableHead>{t("importModal.tableClassifications")}</TableHead>
                    <TableHead>{t("importModal.tableMembers")}</TableHead>
                    <TableHead>{t("importModal.tableStatus")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {families.map((f, famIdx) => {
                    const errs = f.errors.length + f.members.reduce((a, m) => a + m.errors.length, 0);
                    const warns = f.warnings.length + f.members.reduce((a, m) => a + m.warnings.length, 0);

                    return (
                      <TableRow key={f.familyKey || famIdx} className="hover:bg-muted/30">
                        <TableCell className="font-mono text-xs">{f.familyKey}</TableCell>
                        <TableCell className="max-w-[140px] truncate">
                          <div className="font-medium text-xs truncate">{f.familyName}</div>
                          {f.address && <div className="text-[10px] text-muted-foreground truncate">{f.address}</div>}
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{f.familyHead || "—"}</div>
                          <div className="text-[10px] text-muted-foreground">{f.phone || "No phone"}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">{renderClassBadges(f)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium">{f.members.length} members</span>
                            {/* Interactive Quick Gender Toggles for all members */}
                            <div className="flex flex-wrap gap-1 max-w-[240px]">{renderMemberToggles(f, famIdx)}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1 items-start">
                            {renderStatusToggle(f, famIdx)}
                            {warns > 0 && (
                              <span className="text-[10px] text-amber-600 font-medium">{warns} flag(s)</span>
                            )}
                            {errs > 0 && (
                              <span className="text-[10px] text-red-600 font-medium">{errs} error(s)</span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden max-h-[45dvh] overflow-y-auto space-y-2 pr-0.5">
              {families.map((f, famIdx) => {
                const errs = f.errors.length + f.members.reduce((a, m) => a + m.errors.length, 0);
                const warns = f.warnings.length + f.members.reduce((a, m) => a + m.warnings.length, 0);

                return (
                  <div key={f.familyKey || famIdx} className="rounded-lg border p-3 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] text-muted-foreground">{f.familyKey}</div>
                        <div className="font-medium text-sm truncate">{f.familyName}</div>
                        {f.address && <div className="text-[11px] text-muted-foreground truncate">{f.address}</div>}
                      </div>
                      <div className="shrink-0">{renderStatusToggle(f, famIdx)}</div>
                    </div>

                    <div className="text-xs">
                      <span>{f.familyHead || "—"}</span>
                      <span className="text-muted-foreground"> · {f.phone || "No phone"}</span>
                    </div>

                    {f.familyClassification.length > 0 && (
                      <div className="flex flex-wrap gap-1">{renderClassBadges(f)}</div>
                    )}

                    <div className="space-y-1">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {f.members.length} members · tap to flip gender
                      </span>
                      <div className="flex flex-wrap gap-1.5">{renderMemberToggles(f, famIdx)}</div>
                    </div>

                    {(warns > 0 || errs > 0) && (
                      <div className="flex gap-3 text-[11px] font-medium">
                        {warns > 0 && <span className="text-amber-600">{warns} flag(s)</span>}
                        {errs > 0 && <span className="text-red-600">{errs} error(s)</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {globalErrors.length > 0 && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1">
                {globalErrors.slice(0, 10).map((g, i) => (
                  <div key={i}>• {g}</div>
                ))}
              </div>
            )}

            <DialogFooter className="flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t">
              <Button variant="outline" onClick={reset} disabled={busy} className="w-full sm:w-auto">
                {t("importModal.startOver")}
              </Button>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => {
                    setImportStatusMode("verified");
                    runImport();
                  }}
                  disabled={hasBlockingErrors() || busy}
                  className="text-xs w-full sm:w-auto"
                >
                  {t("importModal.importAllVerified")}
                </Button>
                <Button
                  onClick={() => {
                    setImportStatusMode("hybrid");
                    runImport();
                  }}
                  disabled={hasBlockingErrors() || busy}
                  className="text-xs w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white gap-2"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                  {t("importModal.importHybrid")} ({families.length})
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}

        {/* IMPORTING PROGRESS PHASE */}
        {phase === "importing" && (
          <div className="space-y-4 py-8">
            <p className="text-sm text-center text-muted-foreground">{t("importModal.importingFamilies")}</p>
            <Progress value={progress} className="w-full h-3" />
            <p className="text-center text-sm font-medium">{progress}%</p>
          </div>
        )}

        {/* DONE PHASE */}
        {phase === "done" && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 p-4 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">{results.created}</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">{t("importModal.created")}</p>
              </div>
              <div className="flex-1 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 p-4 text-center">
                <XCircle className="mx-auto h-6 w-6 text-red-600" />
                <p className="mt-1 text-2xl font-bold text-red-700 dark:text-red-400">{results.failed}</p>
                <p className="text-xs text-red-700 dark:text-red-400">{t("importModal.failed")}</p>
              </div>
            </div>

            {results.failures.length > 0 && (
              <div className="max-h-48 overflow-y-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("importModal.tableFamilyName")}</TableHead>
                      <TableHead>{t("importModal.tableError")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.failures.map((f, i) => (
                      <TableRow key={i}>
                        <TableCell className="max-w-[140px] truncate">
                          <span className="font-mono text-xs">{f.familyKey}</span>
                          <div className="text-xs text-muted-foreground truncate">{f.familyName}</div>
                        </TableCell>
                        <TableCell className="text-xs text-red-600">{f.error}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <DialogFooter className="gap-2 [&>button]:w-full sm:[&>button]:w-auto">
              {results.failures.length > 0 && (
                <Button variant="outline" onClick={downloadErrorReport}>
                  <FileDown className="mr-2 h-4 w-4" />
                  {t("importModal.downloadErrorReport")}
                </Button>
              )}
              <Button onClick={handleClose}>{t("importModal.done")}</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ImportFamiliesModal;
